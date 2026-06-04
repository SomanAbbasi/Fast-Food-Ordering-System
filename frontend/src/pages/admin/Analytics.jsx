import React, { useMemo, useState, useEffect } from 'react'
import { BarChart3 } from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import { adminService } from '@services/adminService'
import { reviewService } from '@services/reviewService'
import { formatPrice, getImageUrl, handleImageError } from '@utils/helpers'
import {
  ResponsiveContainer,
  LineChart,
  Line,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  AreaChart,
  Area,
  BarChart,
  Bar,
} from 'recharts'
import { Skeleton } from '@components/ui/Skeleton'

const toISODateOnly = (d) => {
  const yyyy = d.getFullYear()
  const mm = String(d.getMonth() + 1).padStart(2, '0')
  const dd = String(d.getDate()).padStart(2, '0')
  return `${yyyy}-${mm}-${dd}`
}

const startOfDay = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate())
const endOfDay = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate(), 23, 59, 59, 999)

const buildPresetRange = (preset) => {
  const now = new Date()
  if (preset === 'today') {
    return {
      from: toISODateOnly(startOfDay(now)),
      to: toISODateOnly(endOfDay(now)),
    }
  }

  const days = preset === 'last7' ? 7 : 30
  const end = endOfDay(now)
  const start = startOfDay(new Date(end.getTime() - (days - 1) * 24 * 60 * 60 * 1000))
  return {
    from: toISODateOnly(start),
    to: toISODateOnly(end),
  }
}

const parseLabelAsDate = (label) => {
  if (!label) return null
  if (label.length === 7) return new Date(`${label}-01T00:00:00.000Z`)
  return new Date(`${label}T00:00:00.000Z`)
}

const formatXAxisLabel = (label, bucket) => {
  const d = parseLabelAsDate(label)
  if (!d || Number.isNaN(d.getTime())) return label
  if (bucket === 'month') return d.toLocaleDateString(undefined, { month: 'short', year: '2-digit' })
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
}

const CryptoSafeTooltip = ({ active, payload, label, bucket, valueKey, valueFormatter }) => {
  if (!active || !payload || !payload.length) return null
  const val = payload?.[0]?.value
  return (
    <div className="rounded-xl border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-2 shadow-lg">
      <div className="text-xs font-medium text-gray-500 dark:text-slate-400">{formatXAxisLabel(label, bucket)}</div>
      <div className="text-sm font-semibold text-gray-900 dark:text-slate-100">
        {valueKey}: {valueFormatter ? valueFormatter(val) : val}
      </div>
    </div>
  )
}

const AdminAnalytics = () => {
  const [preset, setPreset] = useState('last30')
  const presetRange = useMemo(() => buildPresetRange(preset === 'today' ? 'today' : preset), [preset])
  const [customFrom, setCustomFrom] = useState(presetRange.from)
  const [customTo, setCustomTo] = useState(presetRange.to)

  // Detect dark mode
  const [isDarkMode, setIsDarkMode] = useState(false)
  useEffect(() => {
    const checkDarkMode = () => {
      setIsDarkMode(document.documentElement.classList.contains('dark'))
    }
    checkDarkMode()
    const observer = new MutationObserver(checkDarkMode)
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })
    return () => observer.disconnect()
  }, [])

  const effectiveRange = useMemo(() => {
    if (preset !== 'custom') return presetRange
    return { from: customFrom, to: customTo }
  }, [preset, presetRange, customFrom, customTo])

  const { data, isLoading, isFetching, error } = useQuery({
    queryKey: ['admin-sales-analytics', effectiveRange.from, effectiveRange.to],
    queryFn: () =>
      adminService.getSalesAnalytics({
        dateFrom: effectiveRange.from,
        dateTo: effectiveRange.to,
      }),
    staleTime: 60_000,
    refetchOnWindowFocus: false,
    retry: (failureCount, err) => {
      if (err?.response?.status === 429) return false
      return failureCount < 2
    },
  })

  const { data: reviewsAnalyticsData, isLoading: loadingReviewsAnalytics } = useQuery({
    queryKey: ['admin-review-analytics', effectiveRange.from, effectiveRange.to],
    queryFn: () =>
      reviewService.getReviewAnalytics({
        dateFrom: effectiveRange.from,
        dateTo: effectiveRange.to,
      }),
    staleTime: 60_000,
    refetchOnWindowFocus: false,
    retry: (failureCount, err) => {
      if (err?.response?.status === 429) return false
      return failureCount < 2
    },
  })

  const analytics = data?.data
  const bucket = analytics?.meta?.bucket || 'day'
  const revenueSeries = analytics?.revenueSeries || []
  const orderGrowthSeries = analytics?.orderGrowthSeries || []

  const reviewAnalytics = reviewsAnalyticsData?.data
  const reviewBucket = reviewAnalytics?.meta?.bucket || 'day'
  const reviewSummary = reviewAnalytics?.summary || { totalReviews: 0, avgRating: 0 }
  const ratingBreakdown = reviewAnalytics?.breakdown || []
  const mostReviewedItems = reviewAnalytics?.mostReviewedItems || []
  const reviewsSeries = reviewAnalytics?.reviewsSeries || []

  const totals = useMemo(() => {
    const revenue = revenueSeries.reduce((sum, p) => sum + (Number(p.revenue) || 0), 0)
    const deliveredOrders = revenueSeries.reduce((sum, p) => sum + (Number(p.deliveredOrders) || 0), 0)
    const totalOrders = orderGrowthSeries.reduce((sum, p) => sum + (Number(p.orders) || 0), 0)
    return { revenue, deliveredOrders, totalOrders }
  }, [revenueSeries, orderGrowthSeries])

  const AnalyticsSkeleton = () => (
    <div className="space-y-6 animate-pulse">
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
        <div className="space-y-2">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-4 w-64" />
        </div>
        <div className="flex gap-2">
          <Skeleton className="h-9 w-64 rounded-xl" />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[...Array(3)].map((_, i) => (
          <Skeleton key={i} className="h-32 rounded-2xl" />
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Skeleton className="h-80 rounded-2xl" />
        <Skeleton className="h-80 rounded-2xl" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[...Array(3)].map((_, i) => (
          <Skeleton key={i} className="h-28 rounded-2xl" />
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Skeleton className="h-80 rounded-2xl" />
        <Skeleton className="h-80 rounded-2xl" />
      </div>
    </div>
  )

  if (isLoading || loadingReviewsAnalytics) return <AnalyticsSkeleton />

  return (
    <div className="space-y-8">
      {/* ...existing header + selector + sales cards + charts... */}

      {/* Sales section (existing) */}
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Sales Analytics</h2>
            <p className="text-sm text-gray-500 dark:text-slate-400 mt-1">
              Revenue and order growth for a selected date range.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-2 sm:items-center">
            <div className="inline-flex rounded-xl border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900/40 p-1 shadow-sm">
              {[{ k: 'today', t: 'Today' }, { k: 'last7', t: 'Last 7 Days' }, { k: 'last30', t: 'Last 30 Days' }, { k: 'custom', t: 'Custom Date' }].map(
                (opt) => (
                  <button
                    key={opt.k}
                    type="button"
                    onClick={() => {
                      setPreset(opt.k)
                      if (opt.k !== 'custom') {
                        const r = buildPresetRange(opt.k === 'today' ? 'today' : opt.k)
                        setCustomFrom(r.from)
                        setCustomTo(r.to)
                      }
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                      preset === opt.k
                        ? 'bg-primary-600 text-white'
                        : 'text-gray-600 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-800/60'
                    }`}
                  >
                    {opt.t}
                  </button>
                )
              )}
            </div>

            {preset === 'custom' && (
              <div className="flex gap-2">
                <div>
                  <label className="block text-[11px] font-medium text-gray-500 dark:text-slate-400 mb-1">From</label>
                  <input
                    type="date"
                    value={customFrom}
                    onChange={(e) => setCustomFrom(e.target.value)}
                    className="h-10 px-3 rounded-xl border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900/40 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-gray-500 dark:text-slate-400 mb-1">To</label>
                  <input
                    type="date"
                    value={customTo}
                    onChange={(e) => setCustomTo(e.target.value)}
                    className="h-10 px-3 rounded-xl border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900/40 text-sm"
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="rounded-2xl border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900/40 p-5 shadow-sm">
            <div className="text-xs font-semibold text-gray-500 dark:text-slate-400">Revenue (Delivered)</div>
            <div className="mt-2 text-2xl font-extrabold tracking-tight text-gray-900 dark:text-white">{formatPrice(totals.revenue)}</div>
            <div className="mt-1 text-xs text-gray-500 dark:text-slate-400">Range: {effectiveRange.from} → {effectiveRange.to}</div>
          </div>

          <div className="rounded-2xl border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900/40 p-5 shadow-sm">
            <div className="text-xs font-semibold text-gray-500 dark:text-slate-400">Delivered Orders</div>
            <div className="mt-2 text-2xl font-extrabold tracking-tight text-gray-900 dark:text-white">{totals.deliveredOrders}</div>
            <div className="mt-1 text-xs text-gray-500 dark:text-slate-400">Counts deliveries only</div>
          </div>

          <div className="rounded-2xl border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900/40 p-5 shadow-sm">
            <div className="text-xs font-semibold text-gray-500 dark:text-slate-400">Total Orders</div>
            <div className="mt-2 text-2xl font-extrabold tracking-tight text-gray-900 dark:text-white">{totals.totalOrders}</div>
            <div className="mt-1 text-xs text-gray-500 dark:text-slate-400">All statuses</div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="rounded-2xl border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900/40 p-5 shadow-sm">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400 flex items-center justify-center">
                  <BarChart3 className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-sm font-semibold text-gray-900 dark:text-slate-100">
                    {bucket === 'month' ? 'Monthly Revenue' : 'Revenue'}
                  </div>
                  <div className="text-xs text-gray-500 dark:text-slate-400">Delivered revenue grouped by {bucket}</div>
                </div>
              </div>
              {(isLoading || isFetching) && <div className="text-xs text-gray-500">Updating…</div>}
            </div>

            {error ? (
              <div className="mt-6 text-sm text-red-600 dark:text-red-400">Failed to load analytics.</div>
            ) : (
              <div className="mt-6 h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={revenueSeries} margin={{ top: 10, right: 10, bottom: 0, left: 0 }}>
                    <defs>
                      <linearGradient id="revFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#F97316" stopOpacity={0.35} />
                        <stop offset="100%" stopColor="#F97316" stopOpacity={0.02} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis dataKey="label" tickFormatter={(v) => formatXAxisLabel(v, bucket)} minTickGap={18} />
                    <YAxis tickFormatter={(v) => `Rs ${Number(v).toLocaleString()}`} width={70} />
                    <Tooltip content={<CryptoSafeTooltip bucket={bucket} valueKey="Revenue" valueFormatter={(v) => formatPrice(v)} />} />
                    <Area type="monotone" dataKey="revenue" stroke="#F97316" strokeWidth={2} fill="url(#revFill)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900/40 p-5 shadow-sm">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-300 flex items-center justify-center">
                  <BarChart3 className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-sm font-semibold text-gray-900 dark:text-slate-100">Order Growth</div>
                  <div className="text-xs text-gray-500 dark:text-slate-400">Total orders grouped by {bucket}</div>
                </div>
              </div>
              {(isLoading || isFetching) && <div className="text-xs text-gray-500">Updating…</div>}
            </div>

            {error ? (
              <div className="mt-6 text-sm text-red-600 dark:text-red-400">Failed to load analytics.</div>
            ) : (
              <div className="mt-6 h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={orderGrowthSeries} margin={{ top: 10, right: 10, bottom: 0, left: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis dataKey="label" tickFormatter={(v) => formatXAxisLabel(v, bucket)} minTickGap={18} />
                    <YAxis allowDecimals={false} width={40} />
                    <Tooltip content={<CryptoSafeTooltip bucket={bucket} valueKey="Orders" valueFormatter={(v) => Number(v).toLocaleString()} />} />
                    <Line type="monotone" dataKey="orders" stroke="#4F46E5" strokeWidth={2} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Review Analytics */}
      <div className="space-y-4">
        <div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Review Analytics</h3>
          <p className="text-sm text-gray-500 dark:text-slate-400">Approved reviews only.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="rounded-2xl border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900/40 p-5 shadow-sm">
            <div className="text-xs font-semibold text-gray-500 dark:text-slate-400">Average Rating</div>
            <div className="mt-2 text-2xl font-extrabold tracking-tight text-gray-900 dark:text-white">{Number(reviewSummary.avgRating || 0).toFixed(1)}</div>
            <div className="mt-1 text-xs text-gray-500 dark:text-slate-400">Range: {effectiveRange.from} → {effectiveRange.to}</div>
          </div>
          <div className="rounded-2xl border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900/40 p-5 shadow-sm">
            <div className="text-xs font-semibold text-gray-500 dark:text-slate-400">Total Reviews</div>
            <div className="mt-2 text-2xl font-extrabold tracking-tight text-gray-900 dark:text-white">{Number(reviewSummary.totalReviews || 0).toLocaleString()}</div>
            <div className="mt-1 text-xs text-gray-500 dark:text-slate-400">Approved only</div>
          </div>
          <div className="rounded-2xl border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900/40 p-5 shadow-sm">
            <div className="text-xs font-semibold text-gray-500 dark:text-slate-400">Most Reviewed Items</div>
            <div className="mt-2 text-2xl font-extrabold tracking-tight text-gray-900 dark:text-white">{mostReviewedItems.length}</div>
            <div className="mt-1 text-xs text-gray-500 dark:text-slate-400">Top list size</div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="rounded-2xl border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900/40 p-5 shadow-sm">
            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="text-sm font-semibold text-gray-900 dark:text-slate-100">Rating Breakdown</div>
                <div className="text-xs text-gray-500 dark:text-slate-400">5 stars to 1 star</div>
              </div>
            </div>
            <div className="mt-6 h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={ratingBreakdown} margin={{ top: 10, right: 10, bottom: 0, left: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={isDarkMode ? '#334155' : '#e5e7eb'} />
                  <XAxis dataKey="rating" stroke={isDarkMode ? '#94a3b8' : '#4b5563'} />
                  <YAxis allowDecimals={false} stroke={isDarkMode ? '#94a3b8' : '#4b5563'} />
                  <Tooltip 
                    content={<CryptoSafeTooltip bucket="day" valueKey="count" valueFormatter={(v) => Number(v).toLocaleString()} />} 
                    cursor={{ fill: isDarkMode ? 'rgba(51, 65, 85, 0.3)' : 'rgba(0, 0, 0, 0.05)' }}
                  />
                  <Bar dataKey="count" fill="#F59E0B" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="rounded-2xl border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900/40 p-5 shadow-sm">
            <div>
              <div className="text-sm font-semibold text-gray-900 dark:text-slate-100">Reviews Over Time</div>
              <div className="text-xs text-gray-500 dark:text-slate-400">Grouped by {reviewBucket}</div>
            </div>
            <div className="mt-6 h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={reviewsSeries} margin={{ top: 10, right: 10, bottom: 0, left: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={isDarkMode ? '#334155' : '#e5e7eb'} />
                  <XAxis dataKey="label" tickFormatter={(v) => formatXAxisLabel(v, reviewBucket)} minTickGap={18} stroke={isDarkMode ? '#94a3b8' : '#4b5563'} />
                  <YAxis allowDecimals={false} stroke={isDarkMode ? '#94a3b8' : '#4b5563'} />
                  <Tooltip 
                    content={<CryptoSafeTooltip bucket={reviewBucket} valueKey="count" valueFormatter={(v) => Number(v).toLocaleString()} />} 
                    cursor={{ stroke: isDarkMode ? '#64748b' : '#d1d5db', strokeWidth: 2 }}
                  />
                  <Line type="monotone" dataKey="count" stroke="#0EA5E9" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900/40 p-5 shadow-sm">
          <div className="text-sm font-semibold text-gray-900 dark:text-slate-100">Most Reviewed Items</div>
          <div className="text-xs text-gray-500 dark:text-slate-400 mt-1">Top items by approved review count.</div>

          {mostReviewedItems.length === 0 ? (
            <div className="mt-6 text-sm text-gray-500 dark:text-slate-400">No approved reviews in this range.</div>
          ) : (
            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {mostReviewedItems.map((it) => (
                <div key={it.foodItemId} className="rounded-xl border border-gray-200 dark:border-slate-800 bg-white/60 dark:bg-slate-950/40 overflow-hidden">
                  <div className="h-28 bg-gray-100 dark:bg-slate-800 overflow-hidden">
                    <img
                      src={getImageUrl(it.images?.[0] || it.image, { width: 320, quality: 'auto:good' })}
                      alt={it.name}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover"
                      onError={handleImageError}
                    />
                  </div>
                  <div className="p-3">
                    <div className="text-sm font-semibold text-gray-900 dark:text-white line-clamp-1">{it.name}</div>
                    <div className="mt-1 text-xs text-gray-500 dark:text-slate-400">
                      {Number(it.reviewCount || 0)} reviews • Avg {Number(it.avgRating || 0).toFixed(1)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default AdminAnalytics
