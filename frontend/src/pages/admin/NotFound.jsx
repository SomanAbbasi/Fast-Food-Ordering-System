import { Link, useLocation } from 'react-router-dom'
import Button from '@components/ui/Button'

const AdminNotFound = () => {
  const location = useLocation()

  return (
    <div className="min-h-[calc(100vh-140px)] flex items-center justify-center px-4 py-10">
      <div className="max-w-lg w-full text-center">
        <div className="mb-6">
          <div className="text-xs font-semibold tracking-wider uppercase text-gray-500 dark:text-[var(--muted)]">
            Admin
          </div>
          <h1 className="text-5xl font-extrabold text-gray-900 dark:text-[var(--text)] mt-2">
            404
          </h1>
          <h2 className="text-xl font-bold mt-2 text-gray-900 dark:text-[var(--text)]">
            Page Not Found
          </h2>
          <p className="mt-3 text-sm text-gray-600 dark:text-[var(--muted)]">
            No admin page matches <span className="font-mono">{location.pathname}</span>.
          </p>
        </div>

        <div className="grid gap-3">
          <Link to="/admin">
            <Button className="w-full">Go to Admin Dashboard</Button>
          </Link>
          <Link to="/">
            <Button variant="outline" className="w-full">Back to Website</Button>
          </Link>
        </div>
      </div>
    </div>
  )
}

export default AdminNotFound
