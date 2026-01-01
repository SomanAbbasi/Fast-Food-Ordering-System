import { Link } from 'react-router-dom'
import Button from '@components/ui/Button'

const NotFound = () => {
  return (
    <div className="min-h-screen flex items-center justify-center py-12 px-4">
      <div className="max-w-md w-full text-center">
        <div className="mb-8">
          <h1 className="text-6xl font-bold text-primary-500 mb-4">404</h1>
          <h2 className="text-2xl font-bold mb-2">Page Not Found</h2>
          <p className="text-gray-600 dark:text-gray-400">
            The page you're looking for doesn't exist or has been moved.
          </p>
        </div>

        <div className="space-y-4">
          <Link to="/">
            <Button className="w-full">Go to Home</Button>
          </Link>
          <Link to="/menu">
            <Button variant="outline" className="w-full">Browse Menu</Button>
          </Link>
        </div>

        <div className="mt-8 text-6xl">🍔</div>
      </div>
    </div>
  )
}

export default NotFound