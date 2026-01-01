import { Outlet, NavLink } from 'react-router-dom'
import { User, ShoppingCart, Settings, History } from 'lucide-react'

const UserDashboard = () => {
  const navigation = [
    {
      name: 'Profile',
      href: '/dashboard/profile',
      icon: User,
    },
    {
      name: 'Orders',
      href: '/dashboard/orders',
      icon: History,
    },
    {
      name: 'Settings',
      href: '/dashboard/settings',
      icon: Settings,
    },
  ]

  return (
    <div className="min-h-screen py-12 bg-warm-50 dark:bg-gray-900">
      <div className="container">
        <div className="grid lg:grid-cols-4 gap-8">
          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="card p-6 sticky top-24 shadow-lg border-0">
              <h2 className="font-semibold text-lg mb-4 font-display">My Account</h2>
              <nav className="space-y-2">
                {navigation.map((item) => (
                  <NavLink
                    key={item.name}
                    to={item.href}
                    className={({ isActive }) =>
                      `flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                        isActive
                          ? 'bg-primary-500 text-white shadow-md shadow-primary-500/30'
                          : 'hover:bg-warm-100 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-300'
                      }`
                    }
                  >
                    <item.icon size={20} />
                    <span className="font-medium">{item.name}</span>
                  </NavLink>
                ))}
              </nav>
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3">
            <Outlet />
          </div>
        </div>
      </div>
    </div>
  )
}

export default UserDashboard