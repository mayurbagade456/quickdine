# QuickDine - Restaurant Menu & Ordering System

A modern, full-stack restaurant ordering application with MongoDB integration and Stripe payment processing.

## Features

- 🍔 **Interactive Menu** - Beautiful menu display with add/remove item controls
- 🛒 **Shopping Cart** - Real-time cart management with quantity controls
- 💳 **Stripe Checkout** - Secure card payments via Stripe
- 🔐 **Crypto Payments** - Support for cryptocurrency payments (coming soon)
- 📦 **MongoDB Integration** - Store menu items and orders in MongoDB
- 🎨 **Premium UI** - Dark theme with glassmorphism and smooth animations
- 📱 **Responsive Design** - Works on all devices

## Tech Stack

### Frontend
- React 19
- React Router DOM
- Tailwind CSS
- Stripe.js
- Vite

### Backend
- Node.js
- Express
- MongoDB with Mongoose
- Stripe API
- CORS

## Setup Instructions

### 1. Environment Variables

Create a `.env` file in the root directory with the following variables:

```env
MONGODB_URI=your_mongodb_connection_string
STRIPE_SECRET_KEY=your_stripe_secret_key
CLIENT_URL=http://localhost:5173
PORT=5000
```

**MongoDB Setup:**
1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create a free cluster
3. Get your connection string
4. Replace `your_mongodb_connection_string` with your actual MongoDB URI

**Stripe Setup:**
1. Go to [Stripe Dashboard](https://dashboard.stripe.com/)
2. Get your API keys from the Developers section
3. Use the **test mode** keys for development
4. Replace `your_stripe_secret_key` with your Stripe secret key
5. In `src/pages/Checkout.jsx`, replace `pk_test_YOUR_PUBLISHABLE_KEY` with your Stripe publishable key

### 2. Install Dependencies

```bash
npm install
```

### 3. Run the Application

You need to run both the frontend and backend:

**Terminal 1 - Frontend:**
```bash
npm run dev
```

**Terminal 2 - Backend:**
```bash
npm run server
```

The frontend will run on `http://localhost:5173`
The backend will run on `http://localhost:5000`

## Project Structure

```
quickdine/
├── backend/
│   ├── config/
│   │   └── db.js              # MongoDB connection
│   ├── models/
│   │   ├── MenuItem.js        # Menu item schema
│   │   └── Order.js           # Order schema
│   └── server.js              # Express server
├── src/
│   ├── assets/
│   │   └── images/            # Food images
│   ├── context/
│   │   └── CartContext.jsx    # Cart state management
│   ├── pages/
│   │   ├── Menu.jsx           # Main menu page
│   │   ├── Checkout.jsx       # Checkout page
│   │   ├── Success.jsx        # Payment success page
│   │   └── Cancel.jsx         # Payment cancelled page
│   ├── App.jsx                # Router setup
│   ├── main.jsx               # App entry point
│   └── index.css              # Tailwind styles
├── .env                       # Environment variables
└── package.json
```

## API Endpoints

### Menu Items
- `GET /api/menu` - Get all menu items
- `POST /api/menu` - Add new menu item (admin)

### Orders
- `GET /api/orders` - Get all orders
- `POST /api/orders` - Create new order

### Payments
- `POST /api/create-checkout-session` - Create Stripe checkout session
- `GET /api/verify-payment/:sessionId` - Verify payment status

## Adding Menu Items

You can add menu items via the API:

```bash
POST http://localhost:5000/api/menu
Content-Type: application/json

{
  "name": "Margherita Pizza",
  "description": "Classic pizza with tomato and mozzarella",
  "price": 13.99,
  "image": "https://example.com/image.jpg",
  "category": "Pizza"
}
```

## Payment Flow

1. User adds items to cart
2. User clicks "Checkout"
3. User enters email and selects payment method
4. For card payments:
   - Redirects to Stripe Checkout
   - User completes payment
   - Redirects to success page
   - Order is saved to MongoDB

## Development Notes

- The app uses Tailwind CSS v3 (not v4)
- Images are stored locally in `src/assets/images/`
- Cart state is managed globally using React Context
- All payments are processed securely through Stripe

## Future Enhancements

- [ ] Crypto payment integration
- [ ] Admin dashboard for managing menu items
- [ ] Order tracking system
- [ ] User authentication
- [ ] Email notifications
- [ ] Order history

## License

MIT
