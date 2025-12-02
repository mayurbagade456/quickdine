// API Configuration
// This file centralizes API URLs for easy switching between development and production

const isDevelopment = import.meta.env.DEV;

export const API_URL = isDevelopment
    ? 'http://localhost:5000/api'  // Development
    : 'https://yourdomain.com/api'; // Production - UPDATE THIS when deploying!

// Alternative: Use environment variable
// export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export const config = {
    apiUrl: API_URL,
    stripePublishableKey: isDevelopment
        ? 'pk_test_YOUR_PUBLISHABLE_KEY_HERE'  // ⚠️ REPLACE with your Stripe PUBLISHABLE key (starts with pk_test_)
        : 'pk_live_YOUR_LIVE_KEY',             // Live key for production
};
