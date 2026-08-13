# Fast Food Restaurant Website

A complete, production-ready full-stack web application for a fast food restaurant with user ordering system, admin panel, and modern responsive design.
# For Live Preview
https://quickbites-flame.vercel.app

## Screenshots

<img width="1919" height="1006" alt="image_original" src="https://github.com/user-attachments/assets/4ea9cded-c148-4a90-aace-f76f65d71005" />
<img width="1915" height="1006" alt="image_oiginal" src="https://github.com/user-attachments/assets/bf40d1f0-f752-4d0c-bf24-cbd2c88173d4" />
<img width="1920" height="1200" alt="image_original3" src="https://github.com/user-attachments/assets/56018172-5771-4b54-b35f-e890bf02d637" />



## 🚀 Features

### User Features
- 🏠 Modern, responsive homepage with hero section and featured items
- 📋 Complete menu browsing with search and filtering
- 🛒 Shopping cart with persistent storage
- 🔐 User authentication (register/login/password reset)
- 👤 User dashboard with profile management and order history
- 📱 Mobile-first responsive design
- 🌓 Dark/light mode support

### Admin Features
- 📊 Comprehensive dashboard with statistics
- 👥 User management (view/block users)
- 📦 Order management with status updates
- 🍔 Full menu management (CRUD operations)
- 📂 Category management
- 🖼️ File upload for food item images

### Technical Features
- 🔒 JWT-based authentication with bcrypt password hashing
- 🛡️ Role-based access control (User/Admin)
- 📧 Input validation and sanitization
- 🚫 Rate limiting and security headers
- 🔄 RESTful API design
- 📱 Progressive Web App (PWA) ready
- 🚀 Optimized for production deployment

## 🛠 Technology Stack

### Frontend
- **React 18** with Vite
- **Tailwind CSS** for styling
- **React Router DOM** for routing
- **React Query** for state management and caching
- **React Hook Form** for form validation
- **React Hot Toast** for notifications
- **Lucide React** for icons

### Backend
- **Node.js** with Express.js
- **MongoDB** with Mongoose ODM
- **JWT** for authentication
- **Bcrypt** for password hashing
- **Multer** for file uploads
- **Express Validator** for input validation
- **Helmet** for security headers
- **Winston** for logging

### Database
- **MongoDB Atlas** (cloud database)
- **MongoDB Compass** (local development)

## 📁 Project Structure

```
fast-food-website/
├── frontend/                 # React application
│   ├── public/
│   ├── src/
│   │   ├── components/       # Reusable components
│   │   ├── pages/           # Page components
│   │   ├── hooks/           # Custom React hooks
│   │   ├── services/        # API services
│   │   ├── utils/           # Utility functions
│   │   ├── contexts/        # React contexts
│   │   └── styles/          # Global styles
│   ├── package.json
│   └── vite.config.js
│
├── backend/                 # Node.js API
│   ├── src/
│   │   ├── controllers/     # Route controllers
│   │   ├── models/          # Database models
│   │   ├── routes/          # API routes
│   │   ├── middleware/      # Custom middleware
│   │   ├── services/        # Business logic
│   │   ├── utils/           # Utility functions
│   │   └── config/          # Configuration files
│   ├── uploads/             # File uploads
│   ├── package.json
│   └── server.js            # Server entry point
│
├── shared/                  # Shared utilities
├── .env.example            # Environment variables template
├── .gitignore
├── README.md
└── package.json             # Root package.json for scripts
```

## 🚀 Quick Start

### Prerequisites
- Node.js 16+ 
- MongoDB (local or Atlas)
- npm or yarn

### Installation

1. **Clone the repository**
```bash
git clone <repository-url>
cd fast-food-website
```

2. **Install dependencies**
```bash
# Install frontend dependencies
cd frontend
npm install

# Install backend dependencies
cd ../backend
npm install
```

3. **Set up environment variables**
```bash
# Copy environment template
cd backend
cp .env.example .env

# Edit .env file with your configuration
# MONGODB_URI=your_mongodb_connection_string
# JWT_SECRET=your_jwt_secret_key
# PORT=5000
```

4. **Start the development servers**
```bash
# From project root
npm run dev

# Or start individually:
# Frontend: cd frontend && npm run dev
# Backend: cd backend && npm run dev
```

5. **Access the application**
- Frontend: http://localhost:5173
- Backend API: http://localhost:5000
- API Documentation: http://localhost:5000/api/health

## 🗄 Database Schema

The application uses MongoDB with the following main collections:

### Users
```javascript
{
  name: String,
  email: String (unique),
  password: String (hashed),
  phone: String,
  address: {
    street: String,
    city: String,
    state: String,
    zipCode: String
  },
  role: String ('user' | 'admin'),
  isVerified: Boolean,
  isBlocked: Boolean
}
```

### Food Items
```javascript
{
  name: String,
  description: String,
  price: Number,
  category: ObjectId (ref: Category),
  images: [String],
  isAvailable: Boolean,
  isVegetarian: Boolean,
  isSpicy: Boolean,
  preparationTime: Number,
  rating: Number,
  reviewCount: Number
}
```

### Orders
```javascript
{
  orderNumber: String (unique),
  user: ObjectId (ref: User),
  items: [{
    foodItem: ObjectId (ref: FoodItem),
    quantity: Number,
    price: Number,
    subtotal: Number
  }],
  totalAmount: Number,
  status: String ('pending' | 'confirmed' | 'preparing' | 'out-for-delivery' | 'delivered' | 'cancelled'),
  paymentMethod: String ('cod' | 'card' | 'online'),
  deliveryAddress: {
    street: String,
    city: String,
    state: String,
    zipCode: String
  }
}
```

## 🔐 Authentication Flow

1. **Registration**: Users register with name, email, password, and optional phone
2. **Login**: Email/password authentication with JWT token generation
3. **Token Storage**: Tokens stored in localStorage and httpOnly cookies
4. **Protected Routes**: Middleware validates JWT tokens on protected routes
5. **Role-based Access**: Different permissions for users and admins

## 🛡 Security Features

- **Password Hashing**: Bcrypt with 12 salt rounds
- **JWT Tokens**: Secure token-based authentication
- **Input Validation**: Server-side validation with express-validator
- **Rate Limiting**: Protection against brute force attacks
- **Security Headers**: Helmet.js for secure HTTP headers
- **CORS Configuration**: Properly configured for production
- **File Upload Security**: Type and size validation
- **XSS Protection**: Input sanitization and output encoding

## 🚀 Deployment

### Build for Production
```bash
# Build frontend
cd frontend
npm run build

# Copy build to backend public folder
cp -r dist ../backend/public

# Start production server
cd ../backend
NODE_ENV=production npm start
```

### Environment Variables
```env
# Server
NODE_ENV=production
PORT=5000

# Database
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/fastfood

# JWT
JWT_SECRET=your-super-secret-jwt-key
JWT_REFRESH_SECRET=your-refresh-secret-key

# CORS
CORS_ORIGIN=https://yourdomain.com

# File Upload
UPLOAD_DIR=uploads
MAX_FILE_SIZE=5242880
```

### Recommended Hosting (Vercel)
- **Frontend**: [Vercel](https://vercel.com) — root directory `frontend`
- **Backend API**: [Vercel](https://vercel.com) — root directory `backend` (serverless Express)
- **Database**: MongoDB Atlas
- **Media**: Cloudinary (recommended; Vercel serverless has no persistent disk)

#### Deploy backend (Vercel project #1)
1. Import the repo → set **Root Directory** to `backend`
2. Add environment variables from `backend/.env.example` (MongoDB, JWT, CORS, Cloudinary, etc.)
3. Set `CORS_ORIGIN_PRODUCTION` = `https://quickbites-flame.vercel.app`
4. Set `FRONTEND_URL` = `https://quickbites-flame.vercel.app`
5. Set `LOCAL_DEV` = `false` (or remove it) on Vercel — keep `true` only in local `.env`

#### Deploy frontend (Vercel project #2)
1. Import the repo → set **Root Directory** to `frontend`
2. Set **Environment Variables**:
   - `API_PROXY_TARGET` = `https://quick-bites-pink.vercel.app` (used at build to proxy `/api`)
   - `VITE_SITE_URL` = `https://quickbites-flame.vercel.app`
   - `VITE_API_BASE` = **`proxy`** — or **delete this variable** entirely (both work)
   - `VITE_GOOGLE_CLIENT_ID` = your Google client ID
   - Do **not** set `VITE_API_URL_PRODUCTION` on the frontend project
3. Deploy

#### Google OAuth redirect URIs (Google Cloud Console)
- `https://quickbites-flame.vercel.app/api/auth/google/callback`
- `http://localhost:5173/api/auth/google/callback` (local dev)

#### Local development
```bash
# Terminal 1 — backend
cd backend && npm run dev

# Terminal 2 — frontend
cd frontend && npm run dev
```
Set `LOCAL_DEV=true` in `backend/.env` for localhost cookies and CORS.

## 📱 PWA Features

The application is configured as a Progressive Web App with:
- Service Worker for offline functionality
- Web App Manifest
- Responsive design for all devices
- Fast loading times
- App-like experience

## 🧪 Testing

Run the test suite:
```bash
# Backend tests
cd backend
npm test

# Frontend tests  
cd frontend
npm test
```



## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 👥 Support

For support, email us on mssabbasi306@gmail.com .

## 🙏 Acknowledgments

- Built with modern web technologies
- Designed for performance and user experience
- Security-first approach
- Mobile-first responsive design
- Production-ready architecture

---

**Built with  by Senior Full-Stack Engineer**
