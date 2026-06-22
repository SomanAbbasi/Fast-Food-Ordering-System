import { Routes, Route } from 'react-router-dom'
import { useAuth } from '@hooks/useAuth'
import Layout from '@components/common/Layout'
import ProtectedRoute from '@components/common/ProtectedRoute'
import AdminRoute from '@components/common/AdminRoute'
import AdminLayout from '@components/common/AdminLayout'

// Public pages
import Home from '@pages/Home'
import Menu from '@pages/Menu'
import About from '@pages/About'
import Faq from '@pages/Faq'
import Privacy from '@pages/Privacy'
import Terms from '@pages/Terms'

// Auth pages
import Login from '@pages/auth/Login'
import Register from '@pages/auth/Register'
import ForgotPassword from '@pages/auth/ForgotPassword'
import ResetPassword from '@pages/auth/ResetPassword'
import VerifyEmail from '@pages/auth/VerifyEmail'

// User dashboard pages
import UserDashboard from '@pages/user/Dashboard'
import UserProfile from '@pages/user/Profile'
import UserOrders from '@pages/user/Orders'
import OrderTracking from '@pages/user/OrderTracking'
import UserSettings from '@pages/user/Settings'
import UserFavorites from '@pages/user/Favorites' // New import

// Admin pages
import AdminDashboard from '@pages/admin/Dashboard'
import AdminUsers from '@pages/admin/Users'
import AdminUserDetails from '@pages/admin/UserDetails'
import AdminOrders from '@pages/admin/Orders'
import AdminOrderDetails from '@pages/admin/OrderDetails'
import AdminMenu from '@pages/admin/Menu'
import AdminCategories from '@pages/admin/Categories'
import AdminOrdersTrash from '@pages/admin/OrdersTrash'
import AdminDeals from '@pages/admin/Deals'
import AdminReviews from '@pages/admin/Reviews'
import AdminAnalytics from '@pages/admin/Analytics'
import AdminSettings from '@pages/admin/Settings'
import AdminFeaturedItems from '@pages/admin/FeaturedItems'
import AdminNotFound from '@pages/admin/NotFound'

// Cart and checkout
import Cart from '@pages/Cart'
import Checkout from '@pages/Checkout'
import OrderConfirmation from '@pages/OrderConfirmation'

// Error pages
import NotFound from '@pages/NotFound'
import ServerError from '@pages/ServerError'

function App() {
  // Auth check is now handled in AuthProvider - no need to call it here
  // This prevents duplicate API calls on mount

  return (
    <Routes>
      {/* Public + user layout */}
      <Route path="/" element={<Layout />}>
        {/* Public routes */}
        <Route index element={<Home />} />
        <Route path="menu" element={<Menu />} />
        <Route path="menu/:category" element={<Menu />} />
        <Route path="about" element={<About />} />
        <Route path="faq" element={<Faq />} />
        <Route path="privacy" element={<Privacy />} />
        <Route path="terms" element={<Terms />} />

        {/* Auth routes */}
        <Route path="login" element={<Login />} />
        <Route path="register" element={<Register />} />
        <Route path="forgot-password" element={<ForgotPassword />} />
        <Route path="reset-password/:token" element={<ResetPassword />} />
        <Route path="verify-email/:token" element={<VerifyEmail />} />

        {/* Cart and checkout */}
        <Route path="cart" element={<Cart />} />
        <Route path="checkout" element={<ProtectedRoute><Checkout /></ProtectedRoute>} />
        <Route path="order-confirmation/:orderId" element={<ProtectedRoute><OrderConfirmation /></ProtectedRoute>} />

        {/* User dashboard */}
        <Route path="dashboard" element={<ProtectedRoute><UserDashboard /></ProtectedRoute>}>
          <Route index element={<UserProfile />} />
          <Route path="profile" element={<UserProfile />} />
          <Route path="orders" element={<UserOrders />} />
          <Route path="orders/:orderId" element={<OrderTracking />} />
          <Route path="favorites" element={<UserFavorites />} /> {/* New route */}
          <Route path="settings" element={<UserSettings />} />
        </Route>

        {/* Error pages */}
        <Route path="/500" element={<ServerError />} />
        <Route path="*" element={<NotFound />} />
      </Route>

      {/* Admin layout - fully separated from public site */}
      <Route
        path="/admin"
        element={
          <AdminRoute>
            <AdminLayout />
          </AdminRoute>
        }
      >
        <Route index element={<AdminDashboard />} />
        <Route path="orders" element={<AdminOrders />} />
        <Route path="orders/trash" element={<AdminOrdersTrash />} />
        <Route path="orders/:orderId" element={<AdminOrderDetails />} />
        <Route path="menu" element={<AdminMenu />} />
        <Route path="categories" element={<AdminCategories />} />
        <Route path="deals" element={<AdminDeals />} />
        <Route path="featured" element={<AdminFeaturedItems />} />
        <Route path="users" element={<AdminUsers />} />
        <Route path="users/:userId" element={<AdminUserDetails />} />
        <Route path="reviews" element={<AdminReviews />} />
        <Route path="analytics" element={<AdminAnalytics />} />
        <Route path="settings" element={<AdminSettings />} />
        {/* WHY: /admin/* needs its own 404. Without this, unknown admin URLs render an empty Outlet (looks like a blank page). */}
        <Route path="*" element={<AdminNotFound />} />
      </Route>
    </Routes>
  )
}

export default App
