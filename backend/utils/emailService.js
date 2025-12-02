const nodemailer = require('nodemailer');
const QRCode = require('qrcode');

const sendOrderEmail = async (order, userEmail) => {
    try {
        // Generate QR Code
        const qrCodeData = JSON.stringify({
            orderId: order._id,
            total: order.totalAmount,
            date: order.createdAt
        });
        const qrCodeImage = await QRCode.toDataURL(qrCodeData);

        // Create transporter
        // NOTE: For production, use a real service like SendGrid or AWS SES
        // For dev, we can use Ethereal or just log it if no creds provided
        const transporter = nodemailer.createTransport({
            service: 'gmail', // Or your SMTP provider
            auth: {
                user: process.env.EMAIL_USER, // Add to .env
                pass: process.env.EMAIL_PASS, // Add to .env
            },
        });

        const mailOptions = {
            from: process.env.EMAIL_USER,
            to: userEmail,
            subject: `Order Confirmation - ${order._id}`,
            html: `
                <h1>Thank you for your order!</h1>
                <p>Order ID: ${order._id}</p>
                <p>Total: $${order.totalAmount}</p>
                <p>Scan the QR code below to view your order details:</p>
                <img src="${qrCodeImage}" alt="Order QR Code" />
            `,
            attachments: [
                {
                    filename: 'qrcode.png',
                    content: qrCodeImage.split("base64,")[1],
                    encoding: 'base64'
                }
            ]
        };

        if (process.env.EMAIL_USER && process.env.EMAIL_PASS) {
            await transporter.sendMail(mailOptions);
            console.log('Order email sent to:', userEmail);
        } else {
            console.log('Skipping email sending - EMAIL_USER/PASS not set');
            console.log('QR Code generated for order:', order._id);
        }

        return qrCodeImage; // Return to save/send to frontend if needed

    } catch (error) {
        console.error('Error sending email:', error);
    }
};

module.exports = { sendOrderEmail };
