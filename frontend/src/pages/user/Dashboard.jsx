import { Outlet, NavLink } from 'react-router-dom'
import { User, Settings, History, Heart } from 'lucide-react'

const UserDashboard = () => {
  const navigation = [
    { name: 'Profile', href: '/dashboard/profile', icon: User },
    { name: 'Orders', href: '/dashboard/orders', icon: History },
    { name: 'Favorites', href: '/dashboard/favorites', icon: Heart },
    { name: 'Settings', href: '/dashboard/settings', icon: Settings },
  ]

  const navLinkClass = ({ isActive }) =>
    `flex items-center justify-center sm:justify-start gap-2 sm:gap-3 px-3 sm:px-4 py-2.5 sm:py-3 rounded-xl whitespace-nowrap text-sm sm:text-base transition-all duration-200 shrink-0 ${
      isActive
        ? 'bg-[var(--accent)] text-white shadow-md shadow-[var(--accent-glow)]'
        : 'hover:bg-[var(--surface)] text-[var(--muted)] hover:text-[var(--text)] border border-transparent hover:border-[color:var(--border)]'
    }`

  return (
    <div className="min-h-screen page-y bg-[var(--bg)]">
      <div className="container w-full max-w-6xl">
        {/* Mobile / tablet: horizontal scroll nav */}
        <div className="lg:hidden mb-6 -mx-1 px-1">
          <p className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)] mb-3 text-center sm:text-left">
            My Account
          </p>
          <nav className="flex gap-2 overflow-x-auto scrollbar-hide pb-1 justify-start sm:justify-center">
            {navigation.map((item) => (
              <NavLink key={item.name} to={item.href} className={navLinkClass}>
                <item.icon size={18} className="shrink-0" />
                <span className="font-medium">{item.name}</span>
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="grid lg:grid-cols-4 gap-6 lg:gap-8">
          {/* Desktop sidebar */}
          <div className="hidden lg:block lg:col-span-1">
            <div className="bg-[var(--card)] p-6 sticky top-24 shadow-lg border border-[color:var(--border)] rounded-2xl">
              <h2 className="font-semibold text-lg mb-4 font-display text-[var(--text)]">My Account</h2>
              <nav className="space-y-2">
                {navigation.map((item) => (
                  <NavLink key={item.name} to={item.href} className={navLinkClass}>
                    <item.icon size={20} />
                    <span className="font-medium">{item.name}</span>
                  </NavLink>
                ))}
              </nav>
            </div>
          </div>

          <div className="lg:col-span-3 min-w-0">
            <Outlet />
          </div>
        </div>
      </div>
    </div>
  )
}

export default UserDashboard
