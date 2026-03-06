import { useMemo } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { adminService } from '@services/adminService'
import {
  Users,
  ShoppingCart,
  Banknote,
  UtensilsCrossed,
  ArrowUpRight,
  Clock,
} from 'lucide-react'
import { Skeleton } from '@components/ui/Skeleton'
import { getImageUrl, formatPrice } from '@utils/helpers'
import { Link } from 'react-router-dom'

const Wave = ({ className }) => (
  <svg
    viewBox="0 0 1200 120"
    preserveAspectRatio="none"
    className={className}
    aria-hidden="true"
  >
    <path
      d="M0,0V46.29c47.79,22.2,103.59,32.17,158,28,70.36-5.37,136.33-33.31,206.8-37.5C438.64,32.43,512.34,53.67,583,72.05c69.27,18,138.3,24.88,209.4,13.08,36.15-6,69.85-17.84,104.45-29.34C989.49,25,1113,28,1200,56.48V0Z"
      opacity=".25"
      className="fill-current"
    />
    <path
      d="M0,0V15.81C13,36.92,27.64,56.86,47.69,72.05,99.41,111.27,165,111,224.58,91.58c31.15-10.15,60.09-26.07,89.67-39.8,40.92-19,84.73-46,130.83-49.67,36.26-2.85,70.9,12.84,98.6,35.42,28.7,23.36,54.47,52.76,91.06,63.06,46.68,13.14,100.46-7.9,143.16-30.74,31.56-16.9,60.09-37.12,92.23-52.59,40.62-19.57,87.32-29.62,132.82-28.54,56.2,1.34,111.64,18.74,157.2,44.86V0Z"
      opacity=".35"
      className="fill-current"
    />
    <path
      d="M0,0V5.63C149.93,59,314.09,71.32,475.83,42.57c43-7.64,84.23-20.12,127.61-26.46,59-8.63,112.48,12.24,165.56,35.4C827.93,77.22,886,95.24,951.2,90c86.53-7,172.46-45.71,248.8-84.81V0Z"
      className="fill-current"
    />
  </svg>
)

const AdminDashboard = () => {
  const queryClient = useQueryClient()

  const { data: stats, isLoading, error, refetch } = useQuery({
    queryKey: ['admin-dashboard'],
    queryFn: () => adminService.getDashboardStats(),
    staleTime: 2 * 60 * 1000,
    cacheTime: 5 * 60 * 1000,
    refetchInterval: false,
    refetchOnWindowFocus: false,
    placeholderData: () => queryClient.getQueryData(['admin-dashboard']) || undefined,
    retry: (failureCount, error) => {
      if (error?.response?.status === 429) return false
      return failureCount < 2
    },
  })

  // Helper to safely extract data
  const getSafeData = (data, path, defaultValue) => {
    if (!data) return defaultValue;
    const result = path.split('.').reduce((acc, part) => acc && acc[part], data);
    return result !== undefined ? result : defaultValue;
  };

  // New: fetch recent orders (limit 5)
  const { data: ordersData, isLoading: loadingOrders } = useQuery({
    queryKey: ['admin-recent-orders'],
    queryFn: () => adminService.getAllOrders({ page: 1, limit: 5 }),
    staleTime: 60 * 1000,
    cacheTime: 3 * 60 * 1000,
    refetchInterval: false,
    refetchOnWindowFocus: false,
    placeholderData: () => queryClient.getQueryData(['admin-recent-orders']) || undefined,
    retry: (failureCount, error) => {
      if (error?.response?.status === 429) return false
      return failureCount < 2
    },
  })

  // Extract data BEFORE any early returns so useMemo hooks are always called
  // (React Rules of Hooks: hooks must not be called conditionally)
  const overview = getSafeData(stats, 'data.overview', {});
  const popularItems = getSafeData(stats, 'data.popularItems', []);
  const recentOrders = getSafeData(ordersData, 'data.orders', []);

  const normalizedPopularItems = useMemo(() => {
    if (!Array.isArray(popularItems)) return []
    return popularItems.map((item) => {
      const imageCandidate =
        item?.images?.[0] ||
        item?.image ||
        item?.foodItem?.images?.[0] ||
        item?.foodItem?.image ||
        item?.foodItemImage ||
        null

      const resolvedPrice =
        item?.price ??
        item?.basePrice ??
        item?.foodItem?.basePrice ??
        item?.foodItem?.price ??
        0

      return {
        id: item.foodItemId || item._id || item.name,
        name: item.name || item?.foodItem?.name || 'Menu Item',
        image: imageCandidate,
        price: resolvedPrice,
        orders: item?.orderCount ?? 0,
        rating: typeof item?.rating === 'number' ? item.rating : null,
        reviews: item?.reviewCount ?? 0,
      }
    })
  }, [popularItems])

  const cards = useMemo(() => ([
    {
      title: 'Total Revenue',
      value: formatPrice(overview.totalRevenue || 0),
      icon: Banknote,
      tint: 'text-emerald-600 dark:text-emerald-400',
      bg: 'from-emerald-500/15 to-teal-500/10',
      ring: 'ring-emerald-500/15',
    },
    {
      title: 'Total Orders',
      value: (overview.totalOrders || 0).toLocaleString(),
      icon: ShoppingCart,
      tint: 'text-blue-600 dark:text-blue-400',
      bg: 'from-blue-500/15 to-indigo-500/10',
      ring: 'ring-blue-500/15',
    },
    {
      title: 'Total Customers',
      value: (overview.totalUsers || 0).toLocaleString(),
      icon: Users,
      tint: 'text-violet-600 dark:text-violet-400',
      bg: 'from-violet-500/15 to-fuchsia-500/10',
      ring: 'ring-violet-500/15',
    },
    {
      title: 'Total Menu Items',
      value: (overview.totalMenuItems || 0).toLocaleString(),
      icon: UtensilsCrossed,
      tint: 'text-amber-600 dark:text-amber-400',
      bg: 'from-amber-500/15 to-orange-500/10',
      ring: 'ring-amber-500/15',
    },
  ]), [overview.totalRevenue, overview.totalOrders, overview.totalUsers, overview.totalMenuItems])

  // Now safe to early-return — all hooks above have been called unconditionally
  if (isLoading) {
    return (
      <div className="space-y-8 animate-pulse">
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <Skeleton className="h-8 w-48" />
            <Skeleton className="h-4 w-64" />
          </div>
          <Skeleton className="h-4 w-32" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-40 rounded-2xl" />
          ))}
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <Skeleton className="h-96 rounded-xl" />
          <Skeleton className="h-96 rounded-xl" />
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-96 space-y-4">
        <p className="text-red-500 dark:text-red-400">Failed to load dashboard data</p>
        <button 
          onClick={() => refetch()}
          className="px-4 py-2 text-sm font-medium text-white bg-primary-600 rounded-lg hover:bg-primary-700"
        >
          Retry
        </button>
      </div>
    )
  }

  const handlePrefetchOrders = () => {
    queryClient.prefetchQuery({
      queryKey: ['admin-orders', { page: 1, limit: 10 }],
      queryFn: () => adminService.getAllOrders({ page: 1, limit: 10 }),
      staleTime: 60 * 1000,
    })
  }

  const handlePrefetchMenu = () => {
    queryClient.prefetchQuery({
      queryKey: ['admin-food-items', { page: 1, limit: 20 }],
      queryFn: () => adminService.getAllFoodItems({ page: 1, limit: 20 }),
      staleTime: 60 * 1000,
    })
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-slate-100">Dashboard</h2>
          <p className="text-sm text-gray-500 dark:text-slate-400">Analytics overview & quick insights</p>
        </div>
        <div className="text-xs text-gray-500 dark:text-slate-500">
          Updated {new Date().toLocaleTimeString()}
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
        {cards.map((c) => (
          <div
            key={c.title}
            className={`relative overflow-hidden rounded-2xl bg-white dark:bg-slate-900/50 border border-gray-200 dark:border-slate-800/60 p-6 shadow-sm dark:shadow-none ring-1 ${c.ring} backdrop-blur-sm`}
          >
            <div className={`absolute inset-0 bg-gradient-to-br ${c.bg}`} />
            <div className="absolute -bottom-6 -left-6 opacity-60">
              <Wave className={`h-20 w-[260px] ${c.tint}`} />
            </div>
            <div className="relative flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500 dark:text-slate-400">{c.title}</p>
                <p className="mt-2 text-3xl font-extrabold tracking-tight text-gray-900 dark:text-slate-50">
                  {c.value}
                </p>
              </div>
              <div className={`p-3 rounded-2xl bg-white/70 dark:bg-slate-950/40 border border-white/60 dark:border-slate-800/60 ${c.tint}`}>
                <c.icon className="w-6 h-6" />
              </div>
            </div>

            <div className="relative mt-6 flex items-center gap-2 text-xs text-gray-500 dark:text-slate-400">
              <span className="inline-flex items-center gap-1 rounded-full px-2 py-1 bg-white/70 dark:bg-slate-950/40 border border-white/60 dark:border-slate-800/60">
                <ArrowUpRight className="w-3.5 h-3.5" />
                Live
              </span>
              <span>Calculated from delivered orders</span>
            </div>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Recent Orders */}
        <div className="card p-6 bg-white dark:bg-slate-900/50 border border-gray-200 dark:border-slate-800/60 backdrop-blur-sm rounded-xl shadow-sm dark:shadow-none">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-slate-100">Recent Orders</h3>
            <Link
              to="/admin/orders"
              onMouseEnter={handlePrefetchOrders}
              className="text-sm text-primary-600 dark:text-primary-400 hover:text-primary-500 dark:hover:text-primary-300 transition-colors"
            >
              View All
            </Link>
          </div>
          <div className="space-y-4">
            {loadingOrders && <p className="text-sm text-gray-500 dark:text-slate-500">Loading recent orders...</p>}
            {!loadingOrders && recentOrders.length === 0 && (
              <p className="text-sm text-gray-500 dark:text-slate-500">No orders yet.</p>
            )}
            {!loadingOrders && recentOrders.map((order) => {
              const itemCount = order.items?.reduce((sum, item) => sum + (item.quantity || 0), 0) || 0
              const total = order.totalAmount || 0
              const createdAt = order.createdAt ? new Date(order.createdAt) : null

              return (
                <div
                  key={order._id}
                  className="flex items-center justify-between p-3 bg-gray-50 dark:bg-slate-800/50 rounded-lg border border-gray-100 dark:border-slate-700/50 hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors"
                >
                  <div>
                    <p className="font-medium text-gray-900 dark:text-slate-200">Order #{order.orderNumber || order._id.slice(-6)}</p>
                    <p className="text-sm text-gray-500 dark:text-slate-400">
                      {itemCount} {itemCount === 1 ? 'item' : 'items'} · {formatPrice(total)}
                    </p>
                    {createdAt && (
                      <p className="text-xs text-gray-400 dark:text-slate-500 mt-1 flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {createdAt.toLocaleString()}
                      </p>
                    )}
                  </div>
                  <div
                    className={`text-xs font-medium px-2.5 py-1 rounded-full capitalize ${
                      order.status === 'delivered'
                        ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20'
                        : order.status === 'cancelled'
                          ? 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20'
                          : order.status === 'out-for-delivery'
                            ? 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20'
                            : order.status === 'preparing'
                              ? 'bg-violet-500/10 text-violet-600 dark:text-violet-400 border border-violet-500/20'
                              : 'bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-500/20'
                    }`}
                  >
                    {order.status || 'pending'}
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Popular Items */}
        <div className="card p-6 bg-white dark:bg-slate-900/50 border border-gray-200 dark:border-slate-800/60 backdrop-blur-sm rounded-xl shadow-sm dark:shadow-none">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-slate-100">Popular Items</h3>
            <Link
              to="/admin/menu"
              onMouseEnter={handlePrefetchMenu}
              className="text-sm text-primary-600 dark:text-primary-400 hover:text-primary-500 dark:hover:text-primary-300 transition-colors"
            >
              Manage Menu
            </Link>
          </div>
          {normalizedPopularItems.length === 0 ? (
            <div className="text-sm text-gray-500 dark:text-slate-500">No popular items yet.</div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {normalizedPopularItems.map((item) => {
                const imageUrl = item.image
                  ? getImageUrl(item.image, {
                      width: 480,
                      height: 260,
                      crop: 'fill',
                      gravity: 'auto',
                      quality: 'auto:good',
                      flags: ['progressive'],
                    })
                  : null

                return (
                  <div
                    key={item.id}
                    className="group overflow-hidden rounded-2xl border border-gray-200 dark:border-slate-800/60 bg-white dark:bg-slate-900/40 shadow-sm dark:shadow-none hover:shadow-md transition-shadow"
                  >
                    <div className="relative h-36 bg-gray-100 dark:bg-slate-800/50">
                      {imageUrl ? (
                        <img
                          src={imageUrl}
                          alt={item.name}
                          loading="lazy"
                          decoding="async"
                          fetchPriority="low"
                          sizes="(min-width: 1024px) 240px, 90vw"
                          className="h-36 w-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                          onError={(e) => {
                            e.currentTarget.style.display = 'none'
                          }}
                        />
                      ) : null}
                      {!imageUrl && (
                        <div className="h-36 w-full flex items-center justify-center text-sm text-gray-400 dark:text-slate-500">
                          No image
                        </div>
                      )}

                      <div className="absolute top-3 left-3 inline-flex items-center gap-1 rounded-full px-2 py-1 text-[11px] font-semibold bg-white/90 dark:bg-slate-950/60 border border-gray-200/70 dark:border-slate-800/70 text-gray-700 dark:text-slate-200">
                        {formatPrice(item.price)}
                      </div>
                    </div>

                    <div className="p-4">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <div className="text-sm font-bold text-gray-900 dark:text-slate-100 truncate">{item.name}</div>
                          <div className="mt-1 flex items-center gap-2 text-xs text-gray-500 dark:text-slate-400">
                            <span className="inline-flex items-center rounded-full px-2 py-0.5 bg-gray-100 dark:bg-slate-800/60 border border-gray-200 dark:border-slate-800">
                              {item.orders.toLocaleString()} orders
                            </span>
                            <span className="inline-flex items-center rounded-full px-2 py-0.5 bg-amber-50 dark:bg-amber-900/20 border border-amber-200/70 dark:border-amber-800/40 text-amber-700 dark:text-amber-300">
                              ★ {item.rating !== null ? item.rating.toFixed(1) : 'N/A'}
                            </span>
                          </div>
                        </div>
                        <div className="text-[11px] text-gray-400 dark:text-slate-500 whitespace-nowrap">
                          ({Number(item.reviews).toLocaleString()})
                        </div>
                      </div>

                      <div className="mt-4 grid grid-cols-2 gap-3">
                        <div className="rounded-xl bg-gray-50 dark:bg-slate-800/40 border border-gray-200/70 dark:border-slate-800/60 p-3">
                          <div className="text-[11px] font-semibold text-gray-500 dark:text-slate-400">Price</div>
                          <div className="mt-1 text-sm font-bold text-gray-900 dark:text-slate-100">{formatPrice(item.price)}</div>
                        </div>
                        <div className="rounded-xl bg-gray-50 dark:bg-slate-800/40 border border-gray-200/70 dark:border-slate-800/60 p-3">
                          <div className="text-[11px] font-semibold text-gray-500 dark:text-slate-400">Total Orders</div>
                          <div className="mt-1 text-sm font-bold text-gray-900 dark:text-slate-100">{item.orders.toLocaleString()}</div>
                        </div>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>

      {/* System Status */}
      <div className="card p-6 bg-white dark:bg-slate-900/50 border border-gray-200 dark:border-slate-800/60 backdrop-blur-sm rounded-xl shadow-sm dark:shadow-none">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-slate-100 mb-6">System Status</h3>
        <div className="grid md:grid-cols-3 gap-4">
          <div className="flex items-center justify-between p-4 bg-emerald-500/5 border border-emerald-500/20 rounded-xl">
            <div className="flex items-center space-x-3">
              <div className="relative flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
              </div>
              <span className="font-medium text-gray-900 dark:text-slate-200">Website</span>
            </div>
            <span className="text-sm font-medium text-emerald-600 dark:text-emerald-400">Online</span>
          </div>
          <div className="flex items-center justify-between p-4 bg-emerald-500/5 border border-emerald-500/20 rounded-xl">
            <div className="flex items-center space-x-3">
              <div className="w-3 h-3 bg-emerald-500 rounded-full"></div>
              <span className="font-medium text-gray-900 dark:text-slate-200">Database</span>
            </div>
            <span className="text-sm font-medium text-emerald-600 dark:text-emerald-400">Connected</span>
          </div>
          <div className="flex items-center justify-between p-4 bg-emerald-500/5 border border-emerald-500/20 rounded-xl">
            <div className="flex items-center space-x-3">
              <div className="w-3 h-3 bg-emerald-500 rounded-full"></div>
              <span className="font-medium text-gray-900 dark:text-slate-200">Payment</span>
            </div>
            <span className="text-sm font-medium text-emerald-600 dark:text-emerald-400">Active</span>
          </div>
        </div>
      </div>
    </div>
  )
}

export default AdminDashboard