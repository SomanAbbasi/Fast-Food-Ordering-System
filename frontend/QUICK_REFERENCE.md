# 🚀 Quick Reference Card

## Environment Configuration

### Development
```bash
npm run dev
# Uses: http://localhost:5000
# Port: 5173
```

### Production
```bash
npm run build
# Uses: https://fast-food-ordering-system-1.onrender.com
# Output: dist/
```

---

## File Paths

| Purpose | File Path |
|---------|-----------|
| Central Config | `src/config/api.js` |
| Axios Instance | `src/services/api.js` |
| Image Helper | `src/utils/helpers.js` |
| Vite Config | `vite.config.js` |
| Environment Vars | `.env` |

---

## Import Statements

```javascript
// API instance
import api from '@/services/api'

// Base URL (if needed)
import { API_BASE_URL } from '@/config/api'

// Endpoint constants
import { API_ENDPOINTS } from '@/config/api'

// Image helper
import { getImageUrl } from '@/utils/helpers'
```

---

## Common Patterns

### GET Request
```javascript
const data = await api.get('/endpoint')
```

### POST Request
```javascript
const data = await api.post('/endpoint', { key: 'value' })
```

### PUT Request
```javascript
const data = await api.put('/endpoint/123', { key: 'value' })
```

### DELETE Request
```javascript
const data = await api.delete('/endpoint/123')
```

### With Query Params
```javascript
const data = await api.get('/endpoint', {
  params: { search: 'query', page: 1 }
})
```

### Image URL
```javascript
<img src={getImageUrl(item.image)} alt="Item" />
```

---

## Environment Variables

```env
# .env file
VITE_API_URL_LOCAL=http://localhost:5000
VITE_API_URL_PRODUCTION=https://fast-food-ordering-system-1.onrender.com
```

---

## Path Aliases

| Alias | Resolves To |
|-------|-------------|
| `@/` | `src/` |
| `@/config` | `src/config/` |
| `@/services` | `src/services/` |
| `@/utils` | `src/utils/` |
| `@/components` | `src/components/` |
| `@/pages` | `src/pages/` |

---

## API Endpoints (Predefined)

```javascript
import { API_ENDPOINTS } from '@/config/api'

API_ENDPOINTS.AUTH.LOGIN           // '/api/auth/login'
API_ENDPOINTS.AUTH.REGISTER        // '/api/auth/register'
API_ENDPOINTS.MENU.BASE            // '/api/menu'
API_ENDPOINTS.MENU.BY_ID(123)      // '/api/menu/123'
API_ENDPOINTS.ORDERS.BASE          // '/api/orders'
API_ENDPOINTS.ADMIN.DASHBOARD      // '/api/admin/dashboard'
```

---

## Error Handling

```javascript
try {
  const data = await api.get('/endpoint')
  // Success
} catch (error) {
  if (error.response) {
    // Server error (4xx, 5xx)
    console.error(error.response.status)
  } else if (error.request) {
    // Network error
    console.error('Network error')
  } else {
    // Other error
    console.error(error.message)
  }
}
```

---

## Automatic Features

✅ **Auth Token Injection**
- Automatically adds `Authorization: Bearer {token}` header

✅ **Rate Limit Retry**
- Retries 429 errors with exponential backoff
- Max 3 retries: 1s, 2s, 4s

✅ **Auth Redirects**
- 401 → Clears auth + redirects to `/login`
- 403 → Redirects to `/`

✅ **Request Cancellation**
- Handles cancelled requests gracefully

---

## Debugging

### Check Current Mode
```javascript
console.log('Mode:', import.meta.env.MODE)
console.log('Dev:', import.meta.env.DEV)
console.log('Prod:', import.meta.env.PROD)
```

### Check API Base URL
```javascript
import { API_BASE_URL } from '@/config/api'
console.log('API URL:', API_BASE_URL)
```

### Check Full Endpoint
```javascript
import api from '@/services/api'
console.log('Base URL:', api.defaults.baseURL)
```

---

## DO's ✅

- ✅ Use `api` instance for all requests
- ✅ Use `getImageUrl()` for images
- ✅ Use environment variables
- ✅ Use predefined `API_ENDPOINTS`
- ✅ Handle errors properly

## DON'Ts ❌

- ❌ Don't use `fetch()` directly
- ❌ Don't hardcode URLs
- ❌ Don't create new axios instances
- ❌ Don't bypass the api instance
- ❌ Don't forget error handling

---

## Service Template

```javascript
import api from './api'

class MyService {
  async getAll() {
    const response = await api.get('/resource')
    return response.data
  }

  async getById(id) {
    const response = await api.get(`/resource/${id}`)
    return response.data
  }

  async create(data) {
    const response = await api.post('/resource', data)
    return response.data
  }

  async update(id, data) {
    const response = await api.put(`/resource/${id}`, data)
    return response.data
  }

  async delete(id) {
    const response = await api.delete(`/resource/${id}`)
    return response.data
  }
}

export default new MyService()
```

---

## Deployment Checklist

- [ ] `.env` file has correct URLs
- [ ] Build succeeds: `npm run build`
- [ ] No hardcoded URLs in code
- [ ] All services use `api` instance
- [ ] Images use `getImageUrl()`
- [ ] Backend is deployed and running
- [ ] CORS configured on backend

---

## Quick Links

- 📖 [Full Guide](./API_CONFIGURATION_GUIDE.md)
- 💡 [Examples](./src/config/api.examples.js)
- 🏗️ [Architecture](./ARCHITECTURE_FLOW.md)
- ✅ [Implementation](./IMPLEMENTATION_SUMMARY.md)

---

**Print this card and keep it handy!** 📌
