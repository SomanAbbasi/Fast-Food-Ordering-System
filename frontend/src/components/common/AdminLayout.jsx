import React, { useState, useEffect } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '@hooks/useAuth'
import {
  LayoutDashboard,
  ShoppingBag,
  UtensilsCrossed,
  FolderTree,
  Users,
  Menu,
  X,
  Search,
  Bell,
  ChevronDown,
  Moon,
  Sun,
  MessageSquare,
  BarChart3,
  Settings,
  PanelLeftClose,
  PanelLeftOpen,
  Banknote,
  Sparkles,
  Clock,
} from 'lucide-react'
import { useTheme } from '@contexts/ThemeContext'
import { useQuery } from '@tanstack/react-query'
import { adminService } from '@services/adminService'
import { formatDistanceToNow } from 'date-fns'
import { formatPrice } from '@utils/helpers'
import Logo from '@components/common/Logo'
import UserAvatar from '@components/common/UserAvatar'

const VisuallyHidden = ({ children }) => (
  <span className="sr-only">{children}</span>
)

const SidebarTooltip = ({ enabled, label, children }) => {
  if (!enabled) return children

  return (
    <div className="relative group">
      {children}
      <div
        className={
          'pointer-events-none absolute left-full top-1/2 -translate-y-1/2 ml-3 z-50 ' +
          'opacity-0 translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 ' +
          'transition-all duration-150'
        }
        role="tooltip"
      >
        <div className="px-2.5 py-1.5 rounded-lg text-xs font-medium shadow-lg border border-gray-200 dark:border-[color:var(--border)] bg-white dark:bg-[var(--card)] text-gray-800 dark:text-[var(--text)] whitespace-nowrap">
          {label}
        </div>
      </div>
    </div>
  )
}

const AdminLayout = () => {
  const { user } = useAuth()
  const { isDarkMode, toggleTheme } = useTheme()
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false)
  const [globalSearch, setGlobalSearch] = useState('')
  const [showNotifications, setShowNotifications] = useState(false)
  
  // Load last seen count from localStorage
  const [lastSeenCount, setLastSeenCount] = useState(() => {
    const saved = localStorage.getItem('admin-last-seen-notification-count')
    return saved ? parseInt(saved, 10) : 0
  })
  
  const location = useLocation()

  // Poll notification count every 60 seconds (optimized for heavy load)
  const { data: notificationData, refetch: refetchNotificationCount } = useQuery({
    queryKey: ['admin-notification-count'],
    queryFn: () => adminService.getNotificationCount(),
    refetchInterval: 60000, // Poll every 60 seconds (reduced API calls)
    refetchIntervalInBackground: true,
    refetchOnWindowFocus: false, // Disable to prevent duplicate calls
    staleTime: 30000, // Consider data fresh for 30 seconds
    cacheTime: 5 * 60 * 1000, // Cache for 5 minutes
    retry: (failureCount, error) => {
      if (error?.response?.status === 429) return false
      return failureCount < 2
    },
  })

  const unreadCount = (notificationData?.data?.count || 0) - lastSeenCount
  const displayCount = Math.max(0, unreadCount)

  // If we're already on Orders screens, avoid additional polling for notifications detail
  const isOrdersRoute =
    location.pathname === '/admin/orders' ||
    location.pathname.startsWith('/admin/orders/')

  // Fetch recent orders for notifications dropdown (only when opened)
  const { data: ordersData, refetch: refetchNotifications } = useQuery({
    queryKey: ['admin-notifications'],
    queryFn: () => adminService.getAllOrders({ page: 1, limit: 10 }),
    enabled: false, // Only fetch when needed
    retry: (failureCount, error) => {
      if (error?.response?.status === 429) return false
      return failureCount < 2
    },
  })

  const recentOrders = ordersData?.data?.orders || []

  // Treat 'pending' orders as notifications
  const notifications = recentOrders.filter((order) => order.status === 'pending')

  // Clear search when changing pages
  useEffect(() => {
    setGlobalSearch('')
  }, [location.pathname])

  const toggleSidebar = () => setIsSidebarOpen(!isSidebarOpen)

  const navItems = [
    { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
    { to: '/admin/orders', label: 'Orders', icon: ShoppingBag },
    { to: '/admin/menu', label: 'Menu Items', icon: UtensilsCrossed },
    { to: '/admin/categories', label: 'Categories', icon: FolderTree },
    { to: '/admin/deals', label: 'Exclusive Deals', icon: Banknote },
    { to: '/admin/featured', label: 'Featured Slider', icon: Sparkles },
    { to: '/admin/users', label: 'Users', icon: Users },
    { to: '/admin/reviews', label: 'Reviews', icon: MessageSquare },
    // Shell pages
    { to: '/admin/analytics', label: 'Analytics', icon: BarChart3 },
    { to: '/admin/settings', label: 'Settings', icon: Settings },
  ]

  const sidebarWidth = isSidebarCollapsed ? 'w-[88px]' : 'w-64'

  const renderNavItem = (item) => {
    const Icon = item.icon
    const isDisabled = Boolean(item.comingSoon)

    if (isDisabled) {
      return (
        <div
          key={item.label}
          className={
            'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm select-none ' +
            'text-gray-400 dark:text-[var(--muted)] bg-transparent cursor-not-allowed opacity-90'
          }
          title="Coming soon"
        >
          <div className="shrink-0 p-2 rounded-lg bg-gray-100 dark:bg-[var(--surface)]/60">
            <Icon className="w-4 h-4" />
          </div>
          {!isSidebarCollapsed && (
            <div className="flex items-center justify-between flex-1 gap-2">
              <span className="font-medium">{item.label}</span>
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full border border-gray-200 dark:border-[color:var(--border)] bg-white dark:bg-[var(--card)]/40">
                Coming Soon
              </span>
            </div>
          )}
        </div>
      )
    }

    return (
      <div key={item.to}>
        <SidebarTooltip enabled={isSidebarCollapsed} label={item.label}>
          <NavLink
            to={item.to}
            end={item.end}
            onClick={() => setIsSidebarOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-xl px-3 py-2.5 transition-all duration-200 text-sm group ${
                isActive
                  ? 'bg-[var(--accent)] text-white shadow-md' // Solid highlight without neon glow
                  : 'text-gray-600 dark:text-[var(--muted)] hover:bg-gray-100 dark:hover:bg-[var(--bg)] hover:text-gray-900 dark:hover:text-[var(--text)]'
              }`
            }
            aria-label={item.label}
          >
            {({ isActive }) => (
              <>
                <div
                  className={`shrink-0 p-2 rounded-lg transition-colors ${
                    isActive
                      ? 'bg-white/20' // Subtle contrast for icon container
                      : 'bg-gray-100 dark:bg-[var(--bg)] group-hover:bg-gray-200 dark:group-hover:bg-[var(--bg)]'
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 transition-colors ${
                      isActive
                        ? 'text-white'
                        : 'text-gray-500 dark:text-[var(--muted)] group-hover:text-gray-800 dark:group-hover:text-[var(--text)]'
                    }`}
                  />
                </div>
                {!isSidebarCollapsed ? <span className="font-medium">{item.label}</span> : <VisuallyHidden>{item.label}</VisuallyHidden>}
              </>
            )}
          </NavLink>
        </SidebarTooltip>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-[var(--bg)] text-gray-900 dark:text-[var(--text)] flex transition-colors duration-300">
      {/* Mobile Sidebar Overlay */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-black/80 backdrop-blur-sm z-40 md:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
        fixed md:static inset-y-0 left-0 z-50 ${sidebarWidth} bg-white dark:bg-[var(--card)] border-r border-gray-200 dark:border-[color:var(--border)] backdrop-blur-sm transform transition-all duration-300 ease-in-out
        ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}
        md:translate-x-0 md:flex md:flex-col shadow-xl dark:shadow-none
      `}
      >
        {/* Logo & Branding Section - Fixed at top */}
        <div className="px-5 py-6 border-b border-gray-100 dark:border-[color:var(--border)] flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0 flex-1">
            {/* Logo Component - Theme-aware, responsive */}
            <Logo 
              iconOnly={isSidebarCollapsed}
              size="text-xl"
              iconSize="w-10 h-10"
            />
            
            {/* Admin Dashboard Label - Show when expanded */}
            {!isSidebarCollapsed && (
              <div className="min-w-0 flex-1">
                <div className="text-xs font-medium text-gray-500 dark:text-[var(--muted)] truncate">
                  Admin Dashboard
                </div>
              </div>
            )}
          </div>

          {/* Sidebar Controls */}
          <div className="flex items-center gap-1 flex-shrink-0">
            {/* Desktop collapse toggle */}
            <button
              type="button"
              onClick={() => setIsSidebarCollapsed((v) => !v)}
              className="hidden md:inline-flex p-2 rounded-lg text-gray-500 hover:bg-gray-100 dark:text-[var(--muted)] dark:hover:bg-[var(--bg)] transition-colors"
              title={isSidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              aria-label={isSidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              {isSidebarCollapsed ? <PanelLeftOpen className="w-5 h-5" /> : <PanelLeftClose className="w-5 h-5" />}
            </button>

            {/* Mobile close button */}
            <button
              onClick={() => setIsSidebarOpen(false)}
              className="md:hidden p-2 rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-600 dark:text-[var(--muted)] dark:hover:bg-[var(--bg)] dark:hover:text-white transition-colors"
              aria-label="Close sidebar"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* User Info Section - Below branding */}
        {!isSidebarCollapsed && (
          <div className="px-5 py-3 border-b border-gray-100 dark:border-[color:var(--border)]">
            <div className="flex items-center gap-3">
              <div className="rounded-full overflow-hidden shrink-0 ring-2 ring-[var(--accent)]/20">
                <UserAvatar user={user} size={36} />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-medium text-gray-700 dark:text-[var(--text)] truncate">
                  {user?.name || 'Admin'}
                </p>
                <p className="text-[10px] text-gray-400 dark:text-[var(--muted)] uppercase tracking-wider">
                  {user?.role || 'admin'}
                </p>
              </div>
            </div>
          </div>
        )}

        <nav className="flex-1 px-3 py-4 space-y-1 text-sm overflow-y-auto">
          {navItems.map(renderNavItem)}
        </nav>

        <div className="px-4 py-4 border-t border-gray-100 dark:border-[color:var(--border)] bg-gray-50 dark:bg-[var(--bg)]">
          <div className="flex items-center gap-3 px-2 py-2 rounded-xl bg-white dark:bg-[var(--bg)] border border-gray-200 dark:border-[color:var(--border)] shadow-sm dark:shadow-none">
            <div className="relative h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </div>
            {!isSidebarCollapsed && (
              <div className="flex-1">
                <p className="text-[10px] font-medium text-gray-500 dark:text-[var(--muted)] uppercase tracking-wider">System Status</p>
                <p className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">All Systems Operational</p>
              </div>
            )}
          </div>
        </div>
      </aside>

      {/* Main admin content */}
      <main className="flex-1 flex flex-col min-w-0">
        {/* Topbar header */}
        <header className="sticky top-0 z-20 px-4 md:px-6 pt-4 pb-3 bg-white dark:bg-[var(--card)] border-b border-gray-200 dark:border-[color:var(--border)] transition-colors duration-300">
          <div className="max-w-7xl mx-auto flex items-center gap-3">
            {/* Mobile Toggle */}
            <button
              onClick={toggleSidebar}
              className="md:hidden p-2 -ml-2 text-gray-500 dark:text-[var(--muted)] hover:text-gray-900 dark:hover:text-white"
            >
              <Menu className="w-6 h-6" />
            </button>

            <div className="flex-1 flex items-center gap-3 md:gap-4">
              <div className="flex flex-col">
                <span className="md:hidden text-[10px] font-semibold uppercase tracking-[0.18em] text-primary-600 dark:text-primary-400">
                  FF Admin
                </span>
                <h1 className="text-base md:text-xl font-semibold tracking-tight text-gray-900 dark:text-white hidden md:block">
                  Admin Control Panel
                </h1>
                <h1 className="text-base font-semibold tracking-tight text-gray-900 dark:text-white md:hidden">
                  Dashboard
                </h1>
              </div>

              {/* Search */}
              <div className="hidden md:flex flex-1 max-w-md ml-6">
                <div className="w-full flex items-center gap-2 px-3 py-2 rounded-xl bg-gray-100 dark:bg-[var(--bg)] border border-gray-200 dark:border-[color:var(--border)] transition-colors duration-200 hover:border-gray-300 dark:hover:border-[color:var(--border)] focus-within:border-[var(--accent)] dark:focus-within:border-[var(--accent)]">
                  <Search className="w-4 h-4 text-gray-400 dark:text-[var(--muted)]" />
                  <input
                    type="text"
                    value={globalSearch}
                    onChange={(e) => setGlobalSearch(e.target.value)}
                    className="bg-transparent border-none text-sm w-full focus:outline-none text-gray-900 dark:text-[var(--text)] placeholder-gray-500 dark:placeholder-[var(--muted)]"
                    placeholder="Search..."
                  />
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 md:gap-3">
              {/* Theme Toggle */}
              <button
                onClick={toggleTheme}
                className="p-2 rounded-lg text-gray-500 dark:text-[var(--muted)] hover:bg-gray-100 dark:hover:bg-[var(--bg)] hover:text-gray-900 dark:hover:text-white transition-colors"
                title={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              >
                {isDarkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
              </button>

              {/* Notifications */}
              <div className="relative">
                <button
                  onClick={() => {
                    if (!showNotifications) {
                      // Mark as seen when opening and save to localStorage
                      const currentCount = notificationData?.data?.count || 0
                      setLastSeenCount(currentCount)
                      localStorage.setItem('admin-last-seen-notification-count', currentCount.toString())
                      // Fetch notification details
                      refetchNotifications()
                    }
                    setShowNotifications(!showNotifications)
                  }}
                  className="p-2 rounded-lg text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 hover:text-gray-900 dark:hover:text-white transition-colors relative"
                >
                  <Bell className="w-5 h-5" />
                  {displayCount > 0 && (
                    <span className="absolute -top-1 -right-1 min-w-[20px] h-5 px-1.5 bg-red-500 text-white text-xs font-bold rounded-full flex items-center justify-center shadow-lg">
                      {displayCount > 99 ? '99+' : displayCount}
                    </span>
                  )}
                </button>

                {/* Notifications Dropdown */}
                {showNotifications && (
                  <>
                    <div className="fixed inset-0 z-30" onClick={() => setShowNotifications(false)} />
                    <div className="absolute right-0 mt-2 w-96 bg-white dark:bg-gray-800 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-700 z-40 overflow-hidden">
                      <div className="px-5 py-4 border-b border-gray-100 dark:border-gray-700 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-gray-800 dark:to-gray-800">
                        <div className="flex items-center justify-between">
                          <h3 className="font-bold text-base text-gray-900 dark:text-white">Notifications</h3>
                          {notifications.length > 0 && (
                            <span className="text-xs font-bold text-blue-600 dark:text-blue-400 bg-blue-100 dark:bg-blue-900/30 px-3 py-1 rounded-full">
                              {notifications.length} New
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="max-h-[420px] overflow-y-auto">
                        {notifications.length === 0 ? (
                          <div className="px-5 py-12 text-center">
                            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gray-100 dark:bg-gray-700 flex items-center justify-center">
                              <Bell className="w-8 h-8 text-gray-400 dark:text-gray-500" />
                            </div>
                            <p className="text-sm font-medium text-gray-900 dark:text-white mb-1">All caught up!</p>
                            <p className="text-xs text-gray-500 dark:text-gray-400">No new notifications</p>
                          </div>
                        ) : (
                          <div className="divide-y divide-gray-100 dark:divide-gray-700">
                            {notifications.map((order) => (
                              <NavLink
                                key={order._id}
                                to="/admin/orders"
                                onClick={() => setShowNotifications(false)}
                                className="block px-5 py-4 hover:bg-blue-50 dark:hover:bg-gray-700/50 transition-colors group"
                              >
                                <div className="flex items-start gap-3">
                                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center flex-shrink-0 shadow-md">
                                    <ShoppingBag className="w-5 h-5 text-white" />
                                  </div>
                                  <div className="flex-1 min-w-0">
                                    <div className="flex items-start justify-between gap-2 mb-1">
                                      <span className="text-sm font-semibold text-gray-900 dark:text-white">
                                        New Order #{order.orderNumber || order._id.slice(-6)}
                                      </span>
                                      <span className="text-xs text-gray-500 dark:text-gray-400 flex-shrink-0">
                                        {formatDistanceToNow(new Date(order.createdAt), { addSuffix: true })}
                                      </span>
                                    </div>
                                    <p className="text-xs text-gray-600 dark:text-gray-300 line-clamp-1 mb-2">
                                      {Array.isArray(order.items)
                                        ? order.items.map((i) => `${i.quantity}x ${i.foodItem?.name || 'Item'}`).join(', ')
                                        : ''}
                                    </p>
                                    <div className="flex items-center gap-2">
                                      <span className="inline-flex items-center text-xs font-medium px-2.5 py-1 rounded-full bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400">
                                        <Clock className="w-3 h-3 mr-1" />
                                        Pending
                                      </span>
                                      <span className="text-xs font-bold text-gray-900 dark:text-white">
                                        {formatPrice(order.totalAmount || 0)}
                                      </span>
                                    </div>
                                  </div>
                                </div>
                              </NavLink>
                            ))}
                          </div>
                        )}
                      </div>
                      <div className="px-5 py-3 bg-gray-50 dark:bg-gray-800 border-t border-gray-100 dark:border-gray-700">
                        <NavLink
                          to="/admin/orders"
                          onClick={() => setShowNotifications(false)}
                          className="block text-center text-sm font-semibold text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 transition-colors py-1"
                        >
                          View All Orders →
                        </NavLink>
                      </div>
                    </div>
                  </>
                )}
              </div>

              {/* User Menu */}
              <div className="flex items-center gap-3 pl-3 border-l border-gray-200 dark:border-[color:var(--border)]">
                <NavLink
                  to="/admin/settings"
                  className="group flex items-center gap-2 rounded-xl border border-gray-200 dark:border-[color:var(--border)] bg-white dark:bg-[var(--bg)] pl-2 pr-3 py-1.5 hover:border-gray-300 dark:hover:border-[color:var(--border)] hover:bg-gray-50 dark:hover:bg-[var(--surface)]/70 transition-all duration-200 shadow-sm dark:shadow-none"
                >
                  <div className="rounded-full overflow-hidden shrink-0">
                    <UserAvatar user={user} size={24} />
                  </div>
                  <div className="hidden sm:flex flex-col items-start min-w-0">
                    <span className="text-xs font-medium text-gray-700 dark:text-white truncate max-w-[120px]">
                      {user?.name || 'Admin'}
                    </span>
                    {user?.email && (
                      <span className="text-[10px] text-[var(--muted)] truncate max-w-[120px]">
                        {user.email}
                      </span>
                    )}
                  </div>
                  <ChevronDown className="w-3 h-3 text-gray-400 dark:text-[var(--muted)] group-hover:text-gray-600 dark:group-hover:text-white transition-colors shrink-0" />
                </NavLink>
              </div>
            </div>
          </div>
        </header>

        {/* Content area */}
        <div className="flex-1 overflow-y-auto bg-gray-50 dark:bg-[var(--bg)] px-3 md:px-6 py-4 md:py-6">
          <div className="max-w-7xl mx-auto space-y-4 md:space-y-6 pb-10">
            <Outlet context={{ globalSearch, setGlobalSearch }} />
          </div>
        </div>
      </main>
    </div>
  )
}

export default AdminLayout
