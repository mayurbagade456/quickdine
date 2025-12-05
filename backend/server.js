const express = require('express');
const dotenv = require('dotenv');
dotenv.config();
const cors = require('cors');
const connectDB = require('./config/db');
const MenuItem = require('./models/MenuItem');
const Order = require('./models/Order');
const userRoutes = require('./routes/userRoutes');
const { sendOrderEmail } = require('./utils/emailService');
const { protect, admin } = require('./middleware/authMiddleware');
const jwt = require('jsonwebtoken');
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

// dotenv.config() moved above Stripe initialization

const app = express();

// Middleware - CORS Configuration
const allowedOrigins = [
    'http://localhost:5173',           // Development frontend
    'https://beta-quickdine.netlify.app', // Production frontend
    process.env.CLIENT_URL              // From environment variable
].filter(Boolean); // Remove undefined values

app.use(cors({
    origin: function (origin, callback) {
        // Allow requests with no origin (like mobile apps or curl)
        if (!origin) return callback(null, true);

        if (allowedOrigins.indexOf(origin) !== -1 || process.env.NODE_ENV === 'development') {
            callback(null, true);
        } else {
            console.warn('⚠️ CORS blocked origin:', origin);
            callback(new Error('Not allowed by CORS'));
        }
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json({ limit: '10mb' })); // Support base64 images
app.use(express.urlencoded({ limit: '10mb', extended: true }));
app.use((req, res, next) => {
    console.log('Incoming', req.method, req.originalUrl, 'from', req.headers.origin || 'unknown origin');
    next();
});

// Connect to MongoDB
connectDB();

// Routes
app.use('/api/users', userRoutes);

// Get all menu items
app.get('/api/menu', async (req, res) => {
    try {
        console.log('📋 Fetching all menu items...');
        const menuItems = await MenuItem.find({});
        console.log(`✅ Found ${menuItems.length} menu items`);
        res.json(menuItems);
    } catch (error) {
        console.error('❌ Error fetching menu items:', error);
        res.status(500).json({ message: error.message });
    }
});

// Add new menu item (for admin)
app.post('/api/menu', async (req, res) => {
    try {
        const { name, description, price, image, category } = req.body;
        const menuItem = new MenuItem({
            name,
            description,
            price,
            image,
            category,
        });
        const createdItem = await menuItem.save();
        res.status(201).json(createdItem);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// Create Stripe Checkout Session
app.post('/api/create-checkout-session', async (req, res) => {
    try {
        const { items, customerEmail } = req.body;

        const lineItems = items.map(item => ({
            price_data: {
                currency: 'usd',
                product_data: {
                    name: item.name,
                    description: item.description,
                },
                unit_amount: Math.round(item.price * 100), // Convert to cents
            },
            quantity: item.quantity,
        }));

        const session = await stripe.checkout.sessions.create({
            payment_method_types: ['card'],
            line_items: lineItems,
            mode: 'payment',
            success_url: `${process.env.CLIENT_URL.replace(/\/$/, '')}/success?session_id={CHECKOUT_SESSION_ID}`,
            cancel_url: `${process.env.CLIENT_URL.replace(/\/$/, '')}/cancel`,
            customer_email: customerEmail,
        });

        res.json({ sessionId: session.id, url: session.url });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Create order after successful payment
app.post('/api/orders', async (req, res) => {
    try {
        const { items, totalAmount, paymentMethod, customerDetails } = req.body;

        console.log('📦 Creating order with data:', JSON.stringify({ items, totalAmount, paymentMethod, customerDetails }, null, 2));

        // If Authorization header exists, try to decode token and attach user id
        let userId = null;
        try {
            const authHeader = req.headers.authorization;
            if (authHeader && authHeader.startsWith('Bearer ')) {
                const token = authHeader.split(' ')[1];
                const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret');
                userId = decoded.id;
                console.log('✅ User ID from token:', userId);
            }
        } catch (err) {
            console.warn('Invalid token while creating order, proceeding without user association');
        }

        const orderData = {
            items,
            totalAmount,
            paymentMethod,
            customerDetails,
            status: 'Paid',
        };

        if (userId) orderData.user = userId;

        console.log('💾 Order data to save:', JSON.stringify(orderData, null, 2));

        const order = new Order(orderData);

        const createdOrder = await order.save();

        console.log('✅ Order saved successfully:', createdOrder._id);

        // Send email with QR code
        if (customerDetails && customerDetails.email) {
            await sendOrderEmail(createdOrder, customerDetails.email);
        }

        res.status(201).json(createdOrder);
    } catch (error) {
        console.error('❌ Error creating order:', error.message);
        res.status(400).json({ message: error.message });
    }
});

// Get user orders
app.get('/api/orders/myorders', protect, async (req, res) => {
    try {
        console.log('📋 Fetching orders for user:', req.user._id, req.user.email);

        // Prefer orders attached to the user id. Fall back to customerDetails.email for older orders.
        let orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 }).populate('items.product');

        console.log(`✅ Found ${orders.length} orders by user ID`);

        if (!orders || orders.length === 0) {
            // fallback to match by email
            console.log('🔄 Falling back to email search:', req.user.email);
            orders = await Order.find({ 'customerDetails.email': req.user.email }).sort({ createdAt: -1 }).populate('items.product');
            console.log(`✅ Found ${orders.length} orders by email`);
        }

        res.json(orders);
    } catch (error) {
        console.error('❌ Error fetching user orders:', error);
        res.status(500).json({ message: error.message });
    }
});

// Get all orders (Admin)
app.get('/api/orders', protect, admin, async (req, res) => {
    try {
        const orders = await Order.find({}).populate('items.product');
        res.json(orders);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Get single order (owner or admin)
app.get('/api/orders/:id', protect, async (req, res) => {
    try {
        const order = await Order.findById(req.params.id).populate('items.product');
        if (!order) return res.status(404).json({ message: 'Order not found' });

        // allow if admin
        if (req.user && req.user.isAdmin) return res.json(order);

        // allow if order.user matches
        if (order.user && req.user && order.user.toString() === req.user._id.toString()) return res.json(order);

        // fallback: allow if customer email matches
        if (order.customerDetails && order.customerDetails.email === req.user.email) return res.json(order);

        res.status(403).json({ message: 'Not authorized to view this order' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Update order status (admin)
app.put('/api/orders/:id/status', protect, admin, async (req, res) => {
    try {
        const { status } = req.body;
        const order = await Order.findById(req.params.id);
        if (!order) return res.status(404).json({ message: 'Order not found' });
        order.status = status;
        const updated = await order.save();
        res.json(updated);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Verify Stripe payment
app.get('/api/verify-payment/:sessionId', async (req, res) => {
    try {
        const session = await stripe.checkout.sessions.retrieve(req.params.sessionId);
        res.json({
            status: session.payment_status,
            customerEmail: session.customer_email,
            amountTotal: session.amount_total / 100,
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// 404 handler (must be before error handler)
app.use((req, res) => {
    res.status(404).json({ message: `Cannot ${req.method} ${req.path}` });
});

// Error handler middleware (must be last)
app.use((err, req, res, next) => {
    console.error('Error:', err.message);
    res.status(err.status || 500).json({ message: err.message });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
