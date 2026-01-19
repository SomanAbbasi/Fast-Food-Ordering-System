# 🚀 Render Deployment Guide

## Quick Summary

Your app is configured to work **automatically** in both environments:

| Environment | Frontend URL | Backend URL |
|-------------|--------------|-------------|
| **Local** | http://localhost:5173 | http://localhost:5000 |
| **Production** | https://quickbites-ymjz.onrender.com | https://fast-food-ordering-system-1.onrender.com |

---

## 📋 Deployment Checklist

### ✅ Backend Deployment (Render)

#### 1. Environment Variables
In your Render backend service dashboard, set these environment variables:

```env
NODE_ENV=production
PORT=5000

# MongoDB Production
MONGODB_URI_PRODUCTION=mongodb+srv://somanabbasi305_db_user:Password%40123@cluster0.uijjlzr.mongodb.net/fastfood

# CORS - Allow both frontend URLs (comma-separated)
CORS_ORIGIN_PRODUCTION=https://quickbites-ymjz.onrender.com,https://fast-food-ordering-system-1.onrender.com

# JWT
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_REFRESH_SECRET=your-refresh-secret-key-change-this-in-production
JWT_EXPIRE=7d

# File Upload
UPLOAD_DIR=uploads
MAX_FILE_SIZE=5242880
```

#### 2. Deploy Command
```bash
npm start
```

#### 3. Build Command (if needed)
```bash
npm install
```

---

### ✅ Frontend Deployment (Render)

#### 1. Environment Variables
In your Render frontend service dashboard, set:

```env
VITE_API_URL_PRODUCTION=https://fast-food-ordering-system-1.onrender.com
```

#### 2. Build Command
```bash
npm run build
```

#### 3. Publish Directory
```
dist
```

#### 4. SPA Reload Fix (Important)
If you refresh a client route like `/login` or `/admin`, a static host can return **Not Found** unless it rewrites all paths to `index.html`.

In your Render **Frontend (Static Site)** dashboard:

- Go to **Redirects/Rewrites**
- Add a **Rewrite** rule:
   - **Source:** `/*`
   - **Destination:** `/index.html`
   - **Status:** `200`

This ensures deep links always load the React app.

Note: The repo also includes a `public/404.html` SPA fallback (copied into `dist/404.html`) to reduce the chance of blank/Not Found pages if rewrites are missing.

---

## 🔄 How It Works

### Local Development
```
Frontend (.env)
   VITE_API_URL_LOCAL=http://localhost:5000
   ↓
   Vite detects: MODE=development
   ↓
   Uses: http://localhost:5000

Backend (.env)
   NODE_ENV=development
   CORS_ORIGIN_LOCAL=http://localhost:5173
   MONGODB_URI_LOCAL=mongodb://localhost:27017/fastfood
   ↓
   Accepts requests from: http://localhost:5173
   Connects to: Local MongoDB
```

### Production
```
Frontend (Render Env Vars)
   VITE_API_URL_PRODUCTION=https://fast-food-ordering-system-1.onrender.com
   ↓
   Vite build: MODE=production
   ↓
   Uses: https://fast-food-ordering-system-1.onrender.com

Backend (Render Env Vars)
   NODE_ENV=production
   CORS_ORIGIN_PRODUCTION=https://quickbites-ymjz.onrender.com,...
   MONGODB_URI_PRODUCTION=mongodb+srv://...
   ↓
   Accepts requests from: https://quickbites-ymjz.onrender.com
   Connects to: MongoDB Atlas
```

---

## 🎯 URL Mapping

Based on your current setup:

| Service | URL |
|---------|-----|
| **Frontend Live** | https://quickbites-ymjz.onrender.com |
| **Backend API** | https://fast-food-ordering-system-1.onrender.com |
| **Frontend Dev** | http://localhost:5173 |
| **Backend Dev** | http://localhost:5000 |

---

## 🔧 Testing Production

### 1. Test Backend API
```bash
curl https://fast-food-ordering-system-1.onrender.com/api/health
```

Should return:
```json
{"status":"ok","environment":"production"}
```

### 2. Test Frontend
Visit: https://quickbites-ymjz.onrender.com

Check browser console:
```javascript
console.log('Mode:', import.meta.env.MODE) // "production"
console.log('Prod:', import.meta.env.PROD) // true
```

### 3. Test API Calls
Open Network tab in DevTools:
- API calls should go to: `https://fast-food-ordering-system-1.onrender.com/api/...`
- No CORS errors
- Data loads correctly

---

## 🐛 Troubleshooting

### CORS Errors on Production

**Problem**: `Blocked by CORS` error

**Solution**:
1. Check backend logs for: `Blocked by CORS: https://...`
2. Add that URL to `CORS_ORIGIN_PRODUCTION` in Render dashboard
3. Redeploy backend

Example:
```env
CORS_ORIGIN_PRODUCTION=https://quickbites-ymjz.onrender.com,https://another-url.com
```

### API Calls Go to Wrong URL

**Problem**: Frontend calling wrong backend URL

**Solution**:
1. Check Render environment variables
2. Ensure `VITE_API_URL_PRODUCTION` is set correctly
3. Rebuild and redeploy frontend
4. Clear browser cache

### Database Connection Fails

**Problem**: Backend can't connect to MongoDB

**Solution**:
1. Check `MONGODB_URI_PRODUCTION` is set in Render
2. Verify MongoDB Atlas allows connections from Render IPs
3. Check MongoDB Atlas credentials are correct
4. Check backend logs for connection errors

### Images Not Loading

**Problem**: Images show 404 or wrong URL

**Solution**:
1. Check backend `/api/uploads/` endpoint works
2. Verify image paths in database
3. Ensure images are uploaded to production server
4. Check `getImageUrl()` helper is used

---

## 📝 Common Commands

### Local Development
```bash
# Start backend
cd backend
npm start

# Start frontend
cd frontend
npm run dev
```

### Production Build Test
```bash
# Build frontend
cd frontend
npm run build

# Preview production build
npm run preview
```

### Deploy to Render
```bash
# Push to GitHub (Render auto-deploys)
git add .
git commit -m "Update configuration"
git push origin main
```

---

## 🔐 Security Notes

1. **Never commit `.env` files** to GitHub
2. **Use strong JWT secrets** in production
3. **Keep MongoDB credentials secure**
4. **Rotate secrets regularly**
5. **Use HTTPS only in production**

---

## ✅ Deployment Verification

Before considering deployment complete:

- [ ] Backend is accessible at production URL
- [ ] Frontend loads without errors
- [ ] API calls work (check Network tab)
- [ ] Images load correctly
- [ ] Authentication works (login/register)
- [ ] Database operations work (CRUD)
- [ ] No CORS errors
- [ ] No console errors
- [ ] Environment variables are set correctly

---

## 📞 Support

If issues persist:
1. Check Render logs (both frontend and backend)
2. Verify environment variables are set correctly
3. Test backend API directly with curl/Postman
4. Check MongoDB Atlas network access
5. Review CORS configuration

---

**Last Updated**: January 19, 2026  
**Status**: Ready for Production 🚀
