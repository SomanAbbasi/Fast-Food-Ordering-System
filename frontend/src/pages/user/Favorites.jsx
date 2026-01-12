import { useQuery } from '@tanstack/react-query'
import { authService } from '@services/authService'
import { Link } from 'react-router-dom'
import { Heart, Loader2 } from 'lucide-react'
import FoodCard from '@components/menu/FoodCard'
import Button from '@components/ui/Button'

const Favorites = () => {
  const { data: favoritesData, isLoading } = useQuery({
    queryKey: ['user', 'favorites'],
    queryFn: () => authService.getFavorites(),
  })

  const favorites = Array.isArray(favoritesData) ? favoritesData : favoritesData?.data || []

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-96">
        <Loader2 className="w-8 h-8 animate-spin text-primary-500" />
      </div>
    )
  }

  if (!favorites || favorites.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 px-4 text-center">
        <div className="w-20 h-20 bg-red-50 dark:bg-red-900/10 rounded-full flex items-center justify-center mb-6">
          <Heart size={40} className="text-red-500" />
        </div>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
          No Favorites Yet
        </h2>
        <p className="text-gray-500 dark:text-gray-400 max-w-sm mb-8">
          Start building your collection of favorites by clicking the heart icon on your beloved dishes.
        </p>
        <Link to="/menu">
          <Button>Explore Menu</Button>
        </Link>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-3">
          <Heart className="text-red-500 fill-current" />
          My Favorites
        </h1>
        <p className="text-gray-500 dark:text-gray-400 mt-2">
          Your collection of most loved items
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {favorites.map((item) => (
          <FoodCard key={item._id} item={item} />
        ))}
      </div>
    </div>
  )
}

export default Favorites
