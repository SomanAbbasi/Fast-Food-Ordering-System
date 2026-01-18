# API Architecture Flow

## 🏗️ System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         ENVIRONMENT                              │
│  ┌──────────────────┐              ┌──────────────────┐         │
│  │  Development     │              │   Production     │         │
│  │  npm run dev     │              │   npm run build  │         │
│  └────────┬─────────┘              └────────┬─────────┘         │
│           │                                  │                   │
│           │  MODE = 'development'            │  MODE = 'production'
│           │                                  │                   │
└───────────┼──────────────────────────────────┼───────────────────┘
            │                                  │
            ▼                                  ▼
┌─────────────────────────────────────────────────────────────────┐
│                    .env (Environment Variables)                  │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  VITE_API_URL_LOCAL=http://localhost:5000                │  │
│  │  VITE_API_URL_PRODUCTION=https://fast-food-system.com    │  │
│  └──────────────────────────────────────────────────────────┘  │
└─────────────────────────────────┬───────────────────────────────┘
                                  │
                                  ▼
┌─────────────────────────────────────────────────────────────────┐
│              src/config/api.js (Central Configuration)           │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  const getApiBaseUrl = () => {                            │  │
│  │    const isProduction = import.meta.env.MODE === 'production'│
│  │    return isProduction                                    │  │
│  │      ? VITE_API_URL_PRODUCTION                            │  │
│  │      : VITE_API_URL_LOCAL                                 │  │
│  │  }                                                        │  │
│  │                                                           │  │
│  │  export const API_BASE_URL = getApiBaseUrl()             │  │
│  └──────────────────────────────────────────────────────────┘  │
│                                                                  │
│  Exports:                                                        │
│  • API_BASE_URL     → Base URL for all requests                 │
│  • API_ENDPOINTS    → Predefined endpoint paths                 │
└─────────────────────────────────┬───────────────────────────────┘
                                  │
                                  ▼
┌─────────────────────────────────────────────────────────────────┐
│          src/services/api.js (Axios Instance)                    │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  import { API_BASE_URL } from '@/config/api'             │  │
│  │                                                           │  │
│  │  const api = axios.create({                              │  │
│  │    baseURL: `${API_BASE_URL}/api`,                       │  │
│  │    headers: { 'Content-Type': 'application/json' },      │  │
│  │    timeout: 30000                                        │  │
│  │  })                                                       │  │
│  └──────────────────────────────────────────────────────────┘  │
│                                                                  │
│  Features:                                                       │
│  • Request Interceptor  → Adds auth tokens                      │
│  • Response Interceptor → Handles errors & retries              │
│  • Rate Limiting        → Exponential backoff for 429           │
│  • Auth Redirects       → Auto redirect on 401/403              │
└─────────────────────────────────┬───────────────────────────────┘
                                  │
                                  ▼
┌─────────────────────────────────────────────────────────────────┐
│                    Service Layer (All Services)                  │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  import api from './api'                                  │  │
│  │                                                           │  │
│  │  export const menuService = {                            │  │
│  │    getAll: () => api.get('/menu'),                       │  │
│  │    getById: (id) => api.get(`/menu/${id}`),              │  │
│  │    create: (data) => api.post('/menu', data)             │  │
│  │  }                                                        │  │
│  └──────────────────────────────────────────────────────────┘  │
│                                                                  │
│  Services:                                                       │
│  • authService.js    → Login, Register, Profile                 │
│  • menuService.js    → Menu items, Categories                   │
│  • orderService.js   → Create orders, Get orders                │
│  • adminService.js   → Dashboard, Users, Orders                 │
│  • dealService.js    → Deals and offers                         │
│  • reviewService.js  → Reviews and ratings                      │
└─────────────────────────────────┬───────────────────────────────┘
                                  │
                                  ▼
┌─────────────────────────────────────────────────────────────────┐
│                    React Components (UI)                         │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  import { menuService } from '@/services/menuService'    │  │
│  │  import { getImageUrl } from '@/utils/helpers'           │  │
│  │                                                           │  │
│  │  const MenuPage = () => {                                │  │
│  │    const [items, setItems] = useState([])                │  │
│  │                                                           │  │
│  │    useEffect(() => {                                     │  │
│  │      const fetchMenu = async () => {                     │  │
│  │        const data = await menuService.getAll()           │  │
│  │        setItems(data)                                    │  │
│  │      }                                                    │  │
│  │      fetchMenu()                                         │  │
│  │    }, [])                                                │  │
│  │                                                           │  │
│  │    return items.map(item => (                            │  │
│  │      <img src={getImageUrl(item.image)} />               │  │
│  │    ))                                                     │  │
│  │  }                                                        │  │
│  └──────────────────────────────────────────────────────────┘  │
└─────────────────────────────────┬───────────────────────────────┘
                                  │
                                  ▼
┌─────────────────────────────────────────────────────────────────┐
│                          Backend API                             │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  Development:  http://localhost:5000/api                 │  │
│  │  Production:   https://fast-food-system.com/api          │  │
│  └──────────────────────────────────────────────────────────┘  │
│                                                                  │
│  Endpoints:                                                      │
│  • POST   /api/auth/login                                       │
│  • GET    /api/menu                                             │
│  • POST   /api/orders                                           │
│  • GET    /api/admin/dashboard                                  │
│  • GET    /api/uploads/:filename                                │
└─────────────────────────────────────────────────────────────────┘
```

---

## 🔄 Request Flow Example

### Development Mode Flow

```
1. User clicks "View Menu"
   ↓
2. Component calls: menuService.getAll()
   ↓
3. Service calls: api.get('/menu')
   ↓
4. Axios instance intercepts:
   - Adds baseURL: http://localhost:5000/api
   - Adds auth token from localStorage
   - Full URL: http://localhost:5000/api/menu
   ↓
5. Request sent to backend
   ↓
6. Backend responds with data
   ↓
7. Response interceptor checks for errors
   ↓
8. Data returned to component
   ↓
9. UI updates with menu items
```

### Production Mode Flow

```
1. User clicks "View Menu"
   ↓
2. Component calls: menuService.getAll()
   ↓
3. Service calls: api.get('/menu')
   ↓
4. Axios instance intercepts:
   - Adds baseURL: https://fast-food-system.com/api
   - Adds auth token from localStorage
   - Full URL: https://fast-food-system.com/api/menu
   ↓
5. Request sent to production backend
   ↓
6. Backend responds with data
   ↓
7. Response interceptor checks for errors
   ↓
8. Data returned to component
   ↓
9. UI updates with menu items
```

---

## 🖼️ Image URL Flow

```
Component needs image URL
   ↓
Calls: getImageUrl('burger.jpg')
   ↓
Helper function checks:
   ├─ Is it empty? → Return placeholder
   ├─ Is it full URL (http)? → Return as-is
   └─ Is it relative path? → Build full URL
      ↓
      Determines environment:
      ├─ Development → http://localhost:5000
      └─ Production → https://fast-food-system.com
      ↓
      Returns: {BASE_URL}/api/uploads/burger.jpg
      ↓
<img src="http://localhost:5000/api/uploads/burger.jpg" />
```

---

## 🔐 Authentication Flow

```
1. User logs in
   ↓
2. POST /api/auth/login (credentials)
   ↓
3. Backend returns JWT token
   ↓
4. Token saved to localStorage
   ↓
5. On next request:
   ↓
6. Request interceptor runs
   ↓
7. Token retrieved from localStorage
   ↓
8. Added to headers: Authorization: Bearer {token}
   ↓
9. Request sent with token
   ↓
10. If token invalid (401):
    ↓
    Response interceptor catches it
    ↓
    Clears localStorage
    ↓
    Redirects to /login
```

---

## 🚨 Error Handling Flow

```
API Request
   ↓
Response received
   ↓
Status code?
   ├─ 200-299: Success → Return data
   ├─ 401: Unauthorized
   │   ↓
   │   Clear auth data
   │   ↓
   │   Redirect to /login
   │
   ├─ 403: Forbidden
   │   ↓
   │   Redirect to home
   │
   ├─ 429: Rate Limited
   │   ↓
   │   Retry with exponential backoff
   │   ↓
   │   Attempt 1: Wait 1s
   │   Attempt 2: Wait 2s
   │   Attempt 3: Wait 4s
   │   ↓
   │   Max retries exceeded?
   │   ↓
   │   Show error to user
   │
   └─ Other errors
       ↓
       Return error to caller
       ↓
       Component handles error
```

---

## 📊 Data Flow Diagram

```
┌──────────────┐
│   .env File  │ Environment Variables
└──────┬───────┘
       │
       ▼
┌──────────────┐
│  config/api  │ Determines Base URL
└──────┬───────┘
       │
       ▼
┌──────────────┐
│ services/api │ Creates Axios Instance
└──────┬───────┘
       │
       ├─────────────┬─────────────┬──────────────┐
       ▼             ▼             ▼              ▼
┌────────────┐ ┌────────────┐ ┌──────────┐ ┌──────────┐
│   Menu     │ │   Orders   │ │   Auth   │ │  Admin   │
│  Service   │ │  Service   │ │ Service  │ │ Service  │
└─────┬──────┘ └─────┬──────┘ └────┬─────┘ └────┬─────┘
      │              │               │            │
      └──────────────┴───────────────┴────────────┘
                     │
                     ▼
              ┌────────────┐
              │ Components │
              │  (React)   │
              └────────────┘
                     │
                     ▼
              ┌────────────┐
              │    User    │
              └────────────┘
```

---

## 🎯 Key Takeaways

1. **Single Source of Truth**: `src/config/api.js`
2. **Automatic Switching**: Based on `import.meta.env.MODE`
3. **No Manual Changes**: Environment variables handle everything
4. **Centralized Instance**: All services use same Axios instance
5. **Built-in Features**: Auth, retries, error handling included

---

**This architecture ensures clean, maintainable, and production-ready code! 🚀**
