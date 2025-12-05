// API Configuration
// This file centralizes API URLs for easy switching between development and production

const isDevelopment = import.meta.env.DEV;

export const API_URL = isDevelopment
    ? 'http://localhost:5000/api'  // Development
    : 'https://quickdine-efb8.onrender.com/api'; // Production - UPDATE THIS when deploying!

// Alternative: Use environment variable
// export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export const config = {
    apiUrl: API_URL,
    stripePublishableKey: isDevelopment
        ? 'pk_test_51PFVKESDWqEkbw6MfZeVnyWDTx7HWQ6QroOiaUitkAC9BKELfqy6tsd5M88vMqE7MjBNRcmi1JF8aM0s6IpaiSRJ00Pg6qFBsz'  // ⚠️ REPLACE with your Stripe PUBLISHABLE key (starts with pk_test_)
        : 'pk_test_51PFVKESDWqEkbw6MfZeVnyWDTx7HWQ6QroOiaUitkAC9BKELfqy6tsd5M88vMqE7MjBNRcmi1JF8aM0s6IpaiSRJ00Pg6qFBsz',             // Live key for production
};
