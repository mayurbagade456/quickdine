# Environment Variables Explained - QuickDine

## 📋 Quick Reference

Your `.env` file contains 4 key variables:

```env
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/quickdine?retryWrites=true&w=majority
STRIPE_SECRET_KEY=sk_test_placeholder
CLIENT_URL=http://localhost:5173
PORT=5000
```

---

## 1️⃣ MONGODB_URI

**What it is**: Connection string to your MongoDB database

**Format Breakdown**:
```
mongodb+srv://          ← Secure connection protocol
username:password       ← Your MongoDB Atlas credentials
@cluster.mongodb.net    ← Your cluster address
/quickdine             ← Database name
?retryWrites=true      ← Auto-retry failed writes
&w=majority            ← Write to majority of servers
```

### **`retryWrites=true`** 
- ✅ **What**: Automatically retries write operations if they fail
- ✅ **Why**: Network hiccups happen! This prevents order loss
- ✅ **Example**: Customer places order → connection drops → MongoDB retries → order saved ✓
- ✅ **Recommendation**: Always keep `true`

### **`w=majority`**
- ✅ **What**: Waits for data to be written to majority of replica servers
- ✅ **Why**: Prevents data loss if one server crashes
- ✅ **Example**: Order saved to 2 out of 3 servers → confirmed safe ✓
- ✅ **Recommendation**: Keep for production (data safety)

**Where to get it**:
1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create free cluster
3. Click "Connect" → "Connect your application"
4. Copy connection string
5. Replace `<password>` with your actual password

---

## 2️⃣ STRIPE_SECRET_KEY

**What it is**: Your Stripe API secret key for processing payments

**Format**: `sk_test_...` (test) or `sk_live_...` (production)

**Where to get it**:
1. Go to [Stripe Dashboard](https://dashboard.stripe.com/test/apikeys)
2. Toggle "Test mode" for development
3. Copy "Secret key" (starts with `sk_test_`)
4. For production: Toggle to "Live mode" and use `sk_live_...`

**⚠️ Security**: 
- NEVER commit this to Git (already in `.gitignore`)
- Use test keys for development
- Use live keys only in production

---

## 3️⃣ CLIENT_URL

**What it is**: The URL where your **frontend** React app runs

### Development:
```env
CLIENT_URL=http://localhost:5173
```
- This is where Vite runs your React app locally
- Port 5173 is Vite's default

### Production:
```env
CLIENT_URL=https://yourdomain.com
```
- Your actual domain after deployment
- Examples:
  - `https://quickdine.com`
  - `https://quickdine.vercel.app`
  - `https://app.quickdine.com`

**Why needed**:
- Backend uses this for CORS (allowing frontend to make API calls)
- Stripe redirects users back here after payment
- Success URL: `${CLIENT_URL}/success`
- Cancel URL: `${CLIENT_URL}/cancel`

---

## 4️⃣ PORT

**What it is**: The port where your **backend** Express server runs

```env
PORT=5000
```

### Development:
- Backend runs on `http://localhost:5000`
- You choose the port (5000 is common)

### Production:
- Some hosts (like Heroku) assign the port automatically
- Use: `process.env.PORT || 5000` (already handled in code)

---

## 🎯 Quick Setup Guide

### Step 1: Get MongoDB URI
```bash
1. Visit: https://www.mongodb.com/cloud/atlas
2. Sign up (free)
3. Create cluster
4. Click "Connect" → "Connect your application"
5. Copy URI → Paste in .env
```

### Step 2: Get Stripe Keys
```bash
1. Visit: https://dashboard.stripe.com/register
2. Sign up (free)
3. Go to "Developers" → "API keys"
4. Copy "Secret key" → Paste in .env
5. Copy "Publishable key" → Paste in src/config.js
```

### Step 3: Update URLs
```bash
# Development (default - already set)
CLIENT_URL=http://localhost:5173
PORT=5000

# Production (when deploying)
CLIENT_URL=https://yourdomain.com
PORT=5000
```

---

## 🌐 Deployment Scenarios

### Scenario 1: Same Domain
```env
CLIENT_URL=https://quickdine.com
```
- Frontend: `https://quickdine.com`
- Backend: `https://quickdine.com/api`

### Scenario 2: Subdomain
```env
CLIENT_URL=https://app.quickdine.com
```
- Frontend: `https://app.quickdine.com`
- Backend: `https://api.quickdine.com`

### Scenario 3: Different Services
```env
CLIENT_URL=https://quickdine.vercel.app
```
- Frontend: Vercel (`https://quickdine.vercel.app`)
- Backend: Render (`https://quickdine-api.onrender.com`)
- Update `src/config.js` with backend URL

---

## ✅ Checklist

- [ ] MongoDB URI added to `.env`
- [ ] Stripe secret key added to `.env`
- [ ] Stripe publishable key added to `src/config.js`
- [ ] CLIENT_URL set correctly
- [ ] PORT set (5000 is fine)
- [ ] `.env` is in `.gitignore` (already done)
- [ ] Never commit `.env` to Git

---

## 🆘 Common Issues

### "Cannot connect to MongoDB"
- ✅ Check username/password in URI
- ✅ Check IP whitelist in MongoDB Atlas (allow 0.0.0.0/0 for testing)
- ✅ Verify `retryWrites=true` is in URI

### "CORS error" 
- ✅ Check `CLIENT_URL` matches your frontend URL exactly
- ✅ Include protocol (`http://` or `https://`)
- ✅ No trailing slash

### "Stripe error"
- ✅ Check you're using `sk_test_` for development
- ✅ Verify key is correct (no spaces)
- ✅ Check publishable key in `src/config.js` matches

---

For deployment instructions, see [DEPLOYMENT.md](./DEPLOYMENT.md)
