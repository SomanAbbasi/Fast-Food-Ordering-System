import { Link } from 'react-router-dom'
import Button from '@components/ui/Button'

const ServerError = () => {
  return (
    <div className="min-h-screen flex items-center justify-center py-12 px-4">
      <div className="max-w-md w-full text-center">
        <div className="mb-8">
          <h1 className="text-6xl font-bold text-red-500 mb-4">500</h1>
          <h2 className="text-2xl font-bold mb-2">Server Error</h2>
          <p className="text-gray-600 dark:text-gray-400">
            Something went wrong on our end. Please try again later.
          </p>
        </div>

        <div className="space-y-4">
          <Link to="/">
            <Button className="w-full">Go to Home</Button>
          </Link>
          <button 
            onClick={() => window.location.reload()} 
            className="w-full btn-outline"
          >
            Try Again
          </button>
        </div>

        <div className="mt-8 text-6xl">🔧</div>
      </div>
    </div>
  )
}

export default ServerError