# 📝 Add This Section to Your Frontend README

Add the following section to your main README.md or create a new section:

---

## 🌐 API Configuration

This frontend automatically switches between development and production API URLs based on the environment.

### Quick Start

**Development:**
```bash
npm run dev
# Automatically uses: http://localhost:5000
```

**Production:**
```bash
npm run build
# Automatically uses: https://fast-food-ordering-system-1.onrender.com
```

### Environment Variables

Create a `.env` file in the frontend root:

```env
# Development backend URL
VITE_API_URL_LOCAL=http://localhost:5000

# Production backend URL
VITE_API_URL_PRODUCTION=https://fast-food-ordering-system-1.onrender.com
```

### Architecture

```
.env → config/api.js → services/api.js → All Services → Components
```

**No manual URL changes needed when deploying!** ✨

### Documentation

- 📖 **[API Configuration Guide](./API_CONFIGURATION_GUIDE.md)** - Complete documentation
- 💡 **[Code Examples](./src/config/api.examples.js)** - Usage patterns
- 🏗️ **[Architecture Flow](./ARCHITECTURE_FLOW.md)** - Visual diagrams
- 🚀 **[Quick Reference](./QUICK_REFERENCE.md)** - Cheat sheet
- ✅ **[Implementation Summary](./IMPLEMENTATION_SUMMARY.md)** - What was done

### Key Features

- ✅ Automatic environment detection
- ✅ Centralized API configuration
- ✅ Auth token management
- ✅ Rate limiting with retry logic
- ✅ Error handling and redirects
- ✅ Production-ready code

### Making API Calls

```javascript
// Import the centralized API instance
import api from '@/services/api'

// Make requests
const menuItems = await api.get('/menu')
const order = await api.post('/orders', orderData)
const user = await api.get('/auth/profile')
```

### Image URLs

```javascript
import { getImageUrl } from '@/utils/helpers'

// Automatically uses correct backend URL
<img src={getImageUrl('burger.jpg')} alt="Burger" />
```

### Troubleshooting

**API calls not working?**
1. Ensure backend is running on the configured port
2. Check `.env` file exists and has correct URLs
3. Restart dev server: `npm run dev`

For detailed troubleshooting, see [API Configuration Guide](./API_CONFIGURATION_GUIDE.md#troubleshooting).

---

## 📁 Project Structure

```
frontend/
├── .env                              # Environment variables ⚙️
├── vite.config.js                    # Vite configuration
├── API_CONFIGURATION_GUIDE.md        # Complete API documentation
├── QUICK_REFERENCE.md                # Quick reference card
│
├── src/
│   ├── config/
│   │   └── api.js                    # 🌟 Central API config
│   │
│   ├── services/
│   │   ├── api.js                    # 🌟 Axios instance
│   │   ├── authService.js            # Auth API calls
│   │   ├── menuService.js            # Menu API calls
│   │   ├── orderService.js           # Order API calls
│   │   └── ...
│   │
│   └── utils/
│       └── helpers.js                # 🌟 Helper functions (getImageUrl)
│
└── ...
```

---

# Alternative: Minimal Version

If you want a shorter version, use this instead:

---

## 🌐 API Configuration

The frontend automatically switches API URLs based on environment:
- **Development**: `http://localhost:5000`
- **Production**: `https://fast-food-ordering-system-1.onrender.com`

### Environment Setup

Create `.env` file:
```env
VITE_API_URL_LOCAL=http://localhost:5000
VITE_API_URL_PRODUCTION=https://fast-food-ordering-system-1.onrender.com
```

### Usage

```javascript
import api from '@/services/api'

// All API calls automatically use correct URL
const data = await api.get('/endpoint')
```

📖 **Full Documentation**: [API_CONFIGURATION_GUIDE.md](./API_CONFIGURATION_GUIDE.md)

---

# 🎯 What to Update

1. **Main README.md**: Add one of the sections above
2. **package.json**: Ensure scripts are documented
3. **.gitignore**: Ensure `.env` is ignored (don't commit secrets)
4. **Deployment Docs**: Update with new environment variable requirements

---

# 🚀 Deployment Notes

When deploying to Render (or any platform):

1. **Set Environment Variables** in your hosting dashboard:
   ```
   VITE_API_URL_PRODUCTION=https://your-backend-url.com
   ```

2. **Build Command**:
   ```bash
   npm run build
   ```

3. **Publish Directory**: `dist/`

4. **No Code Changes Needed** - Environment automatically detected!

---

That's it! Your README is now complete with API configuration documentation. 🎉
