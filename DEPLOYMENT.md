# Deployment Guide - QuickDine

This guide explains how to deploy QuickDine to production.

## 🌐 Understanding URLs

### Development (Local)
```env
CLIENT_URL=http://localhost:5173    # Frontend (Vite dev server)
PORT=5000                           # Backend (Express server)
```

### Production (Domain)
```env
CLIENT_URL=https://yourdomain.com   # Your actual domain
PORT=5000                           # Or port assigned by hosting provider
```

---

## 📝 Pre-Deployment Checklist

### 1. Update Configuration Files

#### **`src/config.js`** - Update production API URL
```javascript
export const API_URL = isDevelopment 
  ? 'http://localhost:5000/api'
  : 'https://yourdomain.com/api';  // ← Change this to your domain!

export const config = {
  apiUrl: API_URL,
  stripePublishableKey: isDevelopment
    ? 'pk_test_YOUR_TEST_KEY'
    : 'pk_live_YOUR_LIVE_KEY',     // ← Add your LIVE Stripe key
};
```

#### **`.env`** - Production environment variables
```env
# MongoDB (same for dev and prod)
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/quickdine?retryWrites=true&w=majority

# Stripe - Use LIVE keys for production!
STRIPE_SECRET_KEY=sk_live_your_live_key_here

# Your production domain
CLIENT_URL=https://yourdomain.com
PORT=5000

# Environment
NODE_ENV=production
```

### 2. Build Frontend
```bash
npm run build
```
This creates a `dist/` folder with optimized production files.

---

## 🚀 Deployment Options

### Option A: Deploy to Vercel (Frontend) + Render (Backend)

#### **Frontend (Vercel)**
1. Push code to GitHub
2. Go to [vercel.com](https://vercel.com)
3. Import your repository
4. Vercel auto-detects Vite
5. Deploy!
6. Your frontend will be at: `https://quickdine.vercel.app`

#### **Backend (Render)**
1. Go to [render.com](https://render.com)
2. Create new "Web Service"
3. Connect your GitHub repo
4. Settings:
   - **Build Command**: `npm install`
   - **Start Command**: `npm run server`
   - **Environment Variables**: Add all from `.env`
5. Deploy!
6. Your backend will be at: `https://quickdine-api.onrender.com`

#### **Update `src/config.js`**:
```javascript
export const API_URL = isDevelopment 
  ? 'http://localhost:5000/api'
  : 'https://quickdine-api.onrender.com/api';
```

---

### Option B: Deploy to Heroku (Full Stack)

```bash
# Install Heroku CLI
# Login
heroku login

# Create app
heroku create quickdine

# Add environment variables
heroku config:set MONGODB_URI="your_mongodb_uri"
heroku config:set STRIPE_SECRET_KEY="sk_live_..."
heroku config:set CLIENT_URL="https://quickdine.herokuapp.com"
heroku config:set NODE_ENV="production"

# Deploy
git push heroku main
```

---

### Option C: Deploy to DigitalOcean/AWS/Your VPS

1. **SSH into your server**
2. **Install Node.js and npm**
3. **Clone your repository**
4. **Install dependencies**: `npm install`
5. **Build frontend**: `npm run build`
6. **Set up environment variables** in `.env`
7. **Use PM2 to run backend**:
   ```bash
   npm install -g pm2
   pm2 start backend/server.js --name quickdine-api
   pm2 startup
   pm2 save
   ```
8. **Set up Nginx** to serve frontend and proxy API requests
9. **Get SSL certificate** with Let's Encrypt

---

## 🔐 Security Checklist

- [ ] Use **LIVE** Stripe keys (not test keys)
- [ ] Enable HTTPS (SSL certificate)
- [ ] Add `.env` to `.gitignore` (already done)
- [ ] Use strong MongoDB password
- [ ] Enable MongoDB IP whitelist
- [ ] Set `NODE_ENV=production`
- [ ] Add rate limiting to API
- [ ] Enable CORS only for your domain

---

## 🔄 MongoDB URI Parameters Explained

```
mongodb+srv://username:password@cluster.mongodb.net/quickdine?retryWrites=true&w=majority
```

| Parameter | Value | Meaning |
|-----------|-------|---------|
| `retryWrites` | `true` | Auto-retry failed write operations (recommended) |
| `w` | `majority` | Wait for write confirmation from majority of servers (data safety) |

**Why `retryWrites=true`?**
- Automatically retries if network hiccups occur
- Makes your app more resilient
- Prevents order loss due to temporary connection issues

**Why `w=majority`?**
- Ensures data is written to multiple servers before confirming
- Prevents data loss if a server crashes
- Critical for production (keeps your orders safe!)

---

## 📊 Post-Deployment Testing

1. **Test Menu Loading**: Visit your domain
2. **Test Add to Cart**: Add items and check cart
3. **Test Checkout Flow**: 
   - Use Stripe test card: `4242 4242 4242 4242`
   - Expiry: Any future date
   - CVC: Any 3 digits
4. **Verify Order in MongoDB**: Check if order was saved
5. **Test Success/Cancel Pages**: Ensure redirects work

---

## 🆘 Troubleshooting

### CORS Errors
Add to `backend/server.js`:
```javascript
app.use(cors({
  origin: process.env.CLIENT_URL,
  credentials: true
}));
```

### API Not Found (404)
- Check `src/config.js` has correct production URL
- Ensure backend is running
- Check backend logs for errors

### Stripe Webhook Issues
For production, set up Stripe webhooks:
1. Go to Stripe Dashboard → Webhooks
2. Add endpoint: `https://yourdomain.com/api/webhook`
3. Add webhook secret to `.env`

---

## 📱 Domain Examples

### Same Domain Setup
```
Frontend: https://quickdine.com
Backend:  https://quickdine.com/api
```

### Subdomain Setup
```
Frontend: https://app.quickdine.com
Backend:  https://api.quickdine.com
```

### Separate Services
```
Frontend: https://quickdine.vercel.app
Backend:  https://quickdine-api.onrender.com
```

---

## 🎯 Quick Start for Production

1. **Update `src/config.js`** with your production domain
2. **Update `.env`** with live Stripe keys
3. **Build**: `npm run build`
4. **Deploy frontend** to Vercel/Netlify
5. **Deploy backend** to Render/Heroku
6. **Test payment flow** with test card
7. **Switch to live mode** in Stripe dashboard
8. **Go live!** 🚀

---

Need help? Check the main [README.md](./README.md) for setup instructions.
