import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import {
  Menu,
  X,
  ShoppingCart,
  User,
  Sun,
  Moon,
  LogOut,
  Settings,
  History,
  Heart,
} from 'lucide-react'
import { useAuth } from '@hooks/useAuth'
import { useCart } from '@hooks/useCart'
import { useTheme } from '@hooks/useTheme'
import Logo from '@components/common/Logo'
import CartDrawer from '@components/common/CartDrawer'
import UserAvatar from '@components/common/UserAvatar'

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isProfileOpen, setIsProfileOpen] = useState(false)
  const [isCartOpen, setIsCartOpen] = useState(false)
  const { user, isAuthenticated, logout } = useAuth()
  const { cart } = useCart()
  const { isDarkMode, toggleTheme } = useTheme()
  const location = useLocation()

  const navigation = [
    { name: 'Home', href: '/' },
    { name: 'Menu', href: '/menu' },
    { name: 'About', href: '/about' },
  ]

  const isActive = (path) => location.pathname === path || location.pathname.startsWith(path + '/')

  const handleLogout = () => {
    setIsProfileOpen(false)
    logout()
  }

  return (
    <>
      <header className="navbar-glass w-full">
        <nav className="container relative w-full max-w-full">
          <div className="flex items-center justify-between gap-2 h-16 sm:h-20 min-w-0">
            {/* Logo */}
            <div className="shrink-0 min-w-0">
              <Logo iconSize="w-8 h-8" />
            </div>

            {/* Desktop Navigation — centered */}
            <div className="hidden md:flex absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 items-center gap-1 p-1.5 rounded-full bg-[var(--card)]/55 border border-[color:var(--border)] backdrop-blur-xl">
              {navigation.map((item) => (
                <Link
                  key={item.name}
                  to={item.href}
                  className={`nav-pill ${isActive(item.href) ? 'nav-pill-active' : ''}`}
                >
                  {item.name}
                </Link>
              ))}
            </div>

            {/* Right side actions */}
            <div className="flex items-center gap-1.5 sm:gap-2 md:gap-3 shrink-0">
              {/* Theme toggle */}
              <button
                onClick={toggleTheme}
                className="w-9 h-9 sm:w-10 sm:h-10 rounded-full inline-flex items-center justify-center border border-[color:var(--border)] bg-[var(--card)]/60 text-[var(--muted)] hover:text-[var(--text)] hover:bg-[var(--surface)]/70 transition-all duration-300"
                aria-label="Toggle theme"
              >
                {isDarkMode ? <Sun size={18} /> : <Moon size={18} />}
              </button>

              {/* Cart */}
              <button
                onClick={() => setIsCartOpen(true)}
                className="relative w-9 h-9 sm:w-10 sm:h-10 rounded-full inline-flex items-center justify-center border border-[color:var(--border)] bg-[var(--card)]/60 text-[var(--muted)] hover:text-[var(--text)] hover:bg-[var(--surface)]/70 transition-all duration-300"
                aria-label="Open cart"
              >
                <ShoppingCart size={18} />
                {cart.itemCount > 0 && (
                  <span className="absolute -top-1 -right-1 h-5 min-w-5 px-1 rounded-full bg-gradient-to-r from-[var(--accent)] to-[var(--accent2)] text-white text-[10px] font-bold flex items-center justify-center border border-[var(--bg)]">
                    {cart.itemCount}
                  </span>
                )}
              </button>

              {/* User menu */}
              {isAuthenticated ? (
                <div className="relative">
                  <button
                    onClick={() => setIsProfileOpen(!isProfileOpen)}
                    className="flex items-center gap-1.5 sm:gap-2 pl-1 pr-2 sm:pr-3 py-1 rounded-full border border-[color:var(--border)] bg-[var(--card)]/55 hover:bg-[var(--surface)]/70 transition-all duration-300 max-w-[140px] sm:max-w-none"
                  >
                    <div className="w-8 h-8 rounded-full overflow-hidden flex items-center justify-center border border-[color:var(--border)] bg-[var(--surface)]/50">
                      <UserAvatar user={user} size={32} />
                    </div>
                    <span className="hidden xs:block text-xs sm:text-sm font-medium text-[var(--text)]/90 max-w-[72px] sm:max-w-[120px] truncate">
                      {user?.name}
                    </span>
                  </button>

                  {/* Profile dropdown */}
                  {isProfileOpen && (
                    <div className="absolute right-0 mt-2 w-56 rounded-2xl overflow-hidden border border-[color:var(--border)] bg-[var(--card)]/90 backdrop-blur-xl shadow-[0_30px_80px_-50px_rgba(0,0,0,0.9)] z-50">
                      <div className="px-4 py-3 border-b border-[color:var(--border)] flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full overflow-hidden shrink-0 border border-[color:var(--border)]">
                          <UserAvatar user={user} size={40} />
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-[var(--text)] truncate">{user?.name}</p>
                          <p className="text-xs text-[var(--muted)] truncate">{user?.email}</p>
                        </div>
                      </div>
                      <div className="p-2">
                        {user?.role === 'admin' ? (
                          <Link
                            to="/admin"
                            className="flex items-center gap-3 px-3 py-2 rounded-xl text-sm text-[var(--muted)] hover:text-[var(--text)] hover:bg-[var(--surface)]/70 transition-all duration-300"
                            onClick={() => setIsProfileOpen(false)}
                          >
                            <Settings size={16} />
                            <span>Admin Dashboard</span>
                          </Link>
                        ) : (
                          <Link
                            to="/dashboard"
                            className="flex items-center gap-3 px-3 py-2 rounded-xl text-sm text-[var(--muted)] hover:text-[var(--text)] hover:bg-[var(--surface)]/70 transition-all duration-300"
                            onClick={() => setIsProfileOpen(false)}
                          >
                            <User size={16} />
                            <span>My Profile</span>
                          </Link>
                        )}

                        <Link
                          to="/dashboard/orders"
                          className="flex items-center gap-3 px-3 py-2 rounded-xl text-sm text-[var(--muted)] hover:text-[var(--text)] hover:bg-[var(--surface)]/70 transition-all duration-300"
                          onClick={() => setIsProfileOpen(false)}
                        >
                          <History size={16} />
                          <span>Order History</span>
                        </Link>

                        <Link
                          to="/menu?category=favourites"
                          className="flex items-center gap-3 px-3 py-2 rounded-xl text-sm text-[var(--muted)] hover:text-[var(--text)] hover:bg-[var(--surface)]/70 transition-all duration-300"
                          onClick={() => setIsProfileOpen(false)}
                        >
                          <Heart size={16} />
                          <span>Favourites</span>
                        </Link>

                        <button
                          onClick={handleLogout}
                          className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm text-[var(--muted)] hover:text-white hover:bg-gradient-to-r hover:from-[var(--accent)] hover:to-[var(--accent2)] transition-all duration-300"
                        >
                          <LogOut size={16} />
                          <span>Logout</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="hidden md:flex items-center gap-3">
                  <Link
                    to="/login"
                    className="text-sm font-medium text-[var(--muted)] hover:text-[var(--text)] transition-all duration-300"
                  >
                    Login
                  </Link>
                  <Link to="/register" className="btn-primary text-sm px-5 py-2">
                    Sign Up
                  </Link>
                </div>
              )}

              {/* Mobile menu button */}
              <button
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className="md:hidden w-9 h-9 sm:w-10 sm:h-10 rounded-full inline-flex items-center justify-center border border-[color:var(--border)] bg-[var(--card)]/60 text-[var(--muted)] hover:text-[var(--text)] hover:bg-[var(--surface)]/70 transition-all duration-300"
                aria-label="Toggle menu"
              >
                {isMenuOpen ? <X size={18} /> : <Menu size={18} />}
              </button>
            </div>
          </div>

          {/* Mobile Navigation */}
          {isMenuOpen && (
            <div className="md:hidden pb-4 safe-bottom">
              <div className="mt-2 rounded-2xl border border-[color:var(--border)] bg-[var(--card)]/70 backdrop-blur-xl p-3">
                <div className="flex flex-col gap-2">
                  {navigation.map((item) => (
                    <Link
                      key={item.name}
                      to={item.href}
                      className={`px-4 py-3 rounded-xl text-sm font-medium transition-all duration-300 ${
                        isActive(item.href)
                          ? 'bg-gradient-to-r from-[var(--accent)] to-[var(--accent2)] text-white'
                          : 'text-[var(--muted)] hover:text-[var(--text)] hover:bg-[var(--surface)]/70'
                      }`}
                      onClick={() => setIsMenuOpen(false)}
                    >
                      {item.name}
                    </Link>
                  ))}

                  {!isAuthenticated && (
                    <div className="grid grid-cols-2 gap-3 pt-2">
                      <Link
                        to="/login"
                        className="btn-outline text-sm px-4 py-2 text-center"
                        onClick={() => setIsMenuOpen(false)}
                      >
                        Login
                      </Link>
                      <Link
                        to="/register"
                        className="btn-primary text-sm px-4 py-2 text-center"
                        onClick={() => setIsMenuOpen(false)}
                      >
                        Sign Up
                      </Link>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </nav>
      </header>

      {/* Cart Drawer */}
      <CartDrawer isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />
    </>
  )
}

export default Header
