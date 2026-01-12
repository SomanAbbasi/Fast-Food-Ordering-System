import { Outlet, NavLink } from 'react-router-dom'
import { User, ShoppingCart, Settings, History, Heart } from 'lucide-react'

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
      name: 'Favorites',
      href: '/dashboard/favorites',
      icon: Heart,
    },
    {
      name: 'Settings',
      href: '/dashboard/settings',
      icon: Settings,
    },
  ]

  return (
    <div className="min-h-screen py-12 bg-[var(--bg)]">
      <div className="container">
        <div className="grid lg:grid-cols-4 gap-8">
          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-[var(--card)] p-6 sticky top-24 shadow-lg border border-[var(--border)] rounded-2xl">
              <h2 className="font-semibold text-lg mb-4 font-display text-[var(--text)]">My Account</h2>
              <nav className="space-y-2">
                {navigation.map((item) => (
                  <NavLink
                    key={item.name}
                    to={item.href}
                    className={({ isActive }) =>
                      `flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                        isActive
                          ? 'bg-[var(--accent)] text-white shadow-md shadow-[var(--accent-glow)]'
                          : 'hover:bg-[var(--surface)] text-[var(--muted)] hover:text-[var(--text)]'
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