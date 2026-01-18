# API Configuration Guide

## 📋 Overview

This Fast Food Ordering System frontend now uses **automatic environment-based API URL switching**. No manual changes needed when deploying to production or developing locally.

---

## 🎯 How It Works

### Environment Detection
The system automatically detects the environment using `import.meta.env.MODE`:
- **Development Mode**: Uses `http://localhost:5000`
- **Production Mode**: Uses `https://fast-food-ordering-system-1.onrender.com`

### Architecture
```
┌─────────────────────────────────────────────────┐
│  .env (Environment Variables)                   │
│  ├─ VITE_API_URL_LOCAL                         │
│  └─ VITE_API_URL_PRODUCTION                    │
└─────────────────┬───────────────────────────────┘
                  │
                  ▼
┌─────────────────────────────────────────────────┐
│  src/config/api.js                              │
│  Exports: API_BASE_URL                          │
│  Logic: Switches based on import.meta.env.MODE  │
└─────────────────┬───────────────────────────────┘
                  │
                  ▼
┌─────────────────────────────────────────────────┐
│  src/services/api.js                            │
│  Axios instance configured with API_BASE_URL    │
│  Features: Auth, Retry Logic, Error Handling    │
└─────────────────┬───────────────────────────────┘
                  │
                  ▼
┌─────────────────────────────────────────────────┐
│  All Service Files                              │
│  ├─ authService.js                              │
│  ├─ menuService.js                              │
│  ├─ orderService.js                             │
│  ├─ adminService.js                             │
│  └─ ... (all use centralized api instance)      │
└─────────────────────────────────────────────────┘
```

---

## 📁 File Structure

### 1. **Environment Variables** (`.env`)
```env
# Local development backend URL
VITE_API_URL_LOCAL=http://localhost:5000

# Production backend URL (Render deployment)
VITE_API_URL_PRODUCTION=https://fast-food-ordering-system-1.onrender.com
```

### 2. **Central Config** (`src/config/api.js`)
```javascript
import { API_BASE_URL } from '@/config/api'

// Automatically switches between:
// - Development: http://localhost:5000
// - Production: https://fast-food-ordering-system-1.onrender.com
```

### 3. **Axios Instance** (`src/services/api.js`)
```javascript
import api from '@/services/api'

// All API calls go through this instance
// Includes: Auth tokens, retry logic, error handling
```

### 4. **Service Files**
All service files already use the centralized `api` instance:
- `authService.js` - Authentication
- `menuService.js` - Menu items
- `orderService.js` - Orders
- `adminService.js` - Admin dashboard
- `dealService.js` - Deals/offers
- `reviewService.js` - Reviews

---

## 🚀 Usage Examples

### Making API Calls in Services
```javascript
// ✅ CORRECT - Use the centralized api instance
import api from './api'

export const getMenuItems = async () => {
  const response = await api.get('/menu')
  return response.data
}
```

```javascript
// ❌ WRONG - Don't use fetch or hardcode URLs
export const getMenuItems = async () => {
  const response = await fetch('http://localhost:5000/api/menu')
  return response.json()
}
```

### Using API Endpoints
```javascript
import api from '@/services/api'
import { API_ENDPOINTS } from '@/config/api'

// Get all menu items
const items = await api.get(API_ENDPOINTS.MENU.BASE)

// Get specific menu item
const item = await api.get(API_ENDPOINTS.MENU.BY_ID(123))

// Create order
const order = await api.post(API_ENDPOINTS.ORDERS.BASE, orderData)
```

### Image URLs
```javascript
import { getImageUrl } from '@/utils/helpers'

// Automatically uses correct backend URL
const imageUrl = getImageUrl('burger.jpg')
// Development: http://localhost:5000/api/uploads/burger.jpg
// Production: https://fast-food-ordering-system-1.onrender.com/api/uploads/burger.jpg
```

---

## 🔧 Development Workflow

### Running Locally
```bash
cd frontend
npm run dev
```
- Vite starts at `http://localhost:5173`
- Automatically uses `VITE_API_URL_LOCAL=http://localhost:5000`
- Proxy configured for `/api` requests

### Building for Production
```bash
npm run build
```
- Automatically uses `VITE_API_URL_PRODUCTION`
- Creates optimized build in `dist/` folder
- Ready for deployment to Render or any hosting platform

---

## 🌐 Deployment

### Render Deployment
When deployed to Render, the application automatically:
1. Detects `import.meta.env.MODE === 'production'`
2. Uses `VITE_API_URL_PRODUCTION` from `.env`
3. Makes all API calls to production backend

**No code changes needed!** 🎉

---

## ✅ Checklist

- [x] Central API configuration file created
- [x] Axios instance uses centralized config
- [x] Image helper uses centralized config
- [x] Vite proxy configured for development
- [x] All services use centralized API instance
- [x] Environment variables properly set
- [x] Works in both development and production

---

## 🐛 Troubleshooting

### Issue: API calls fail in development
**Solution**: 
- Ensure backend is running on `http://localhost:5000`
- Check `.env` file has correct `VITE_API_URL_LOCAL`
- Restart Vite dev server: `npm run dev`

### Issue: API calls fail in production
**Solution**:
- Verify `VITE_API_URL_PRODUCTION` is correct
- Check Render backend is deployed and running
- Inspect browser console for CORS errors

### Issue: Images not loading
**Solution**:
- Check backend `/api/uploads/` endpoint is accessible
- Verify image paths in database
- Use `getImageUrl()` helper for all image URLs

### Issue: Environment not switching
**Solution**:
- Rebuild the application: `npm run build`
- Clear browser cache
- Check `import.meta.env.MODE` in console:
  ```javascript
  console.log('Mode:', import.meta.env.MODE)
  ```

---

## 📚 Additional Resources

- [Vite Environment Variables](https://vitejs.dev/guide/env-and-mode.html)
- [Axios Documentation](https://axios-http.com/docs/intro)
- [Fast Food Website README](../README.md)

---

## 🎯 Best Practices

1. **Never hardcode API URLs** in components or services
2. **Always use the centralized `api` instance** from `src/services/api.js`
3. **Use `getImageUrl()` helper** for all image paths
4. **Keep `.env` file** updated with correct URLs
5. **Test locally** before deploying to production

---

**Last Updated**: January 19, 2026  
**Status**: ✅ Production Ready
