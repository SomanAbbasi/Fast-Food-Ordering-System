import { useState, useEffect } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useNavigate, useOutletContext } from 'react-router-dom'
import { adminService } from '@services/adminService'
import { Search, User, Mail, Shield, ShieldOff, Phone, MapPin, Eye } from 'lucide-react'
import { formatDate, getImageUrl, handleImageError } from '@utils/helpers'
import LoadingSpinner from '@components/ui/LoadingSpinner'
import Button from '@components/ui/Button'
import Input from '@components/ui/Input'
import toast from 'react-hot-toast'

const AdminUsers = () => {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [searchQuery, setSearchQuery] = useState('')
  const { globalSearch } = useOutletContext() || {}
  const [isBlockedFilter, setIsBlockedFilter] = useState('')
  const [page, setPage] = useState(1)

  // Sync local search with global search if available
  useEffect(() => {
    if (globalSearch !== undefined) {
      setSearchQuery(globalSearch)
      setPage(1)
    }
  }, [globalSearch])

  const { data: usersData, isLoading, error, refetch } = useQuery({
    queryKey: ['admin-users', searchQuery, isBlockedFilter, page],
    queryFn: () => adminService.getUsers({
      search: searchQuery,
      isBlocked: isBlockedFilter,
      page
    }),
  })

  // Helper to safely extract users array
  const getUsers = (data) => {
    const raw = data?.data || data || {};
    return Array.isArray(raw) ? raw : raw.users || [];
  };

  const handleToggleBlock = async (userId, currentStatus) => {
    try {
      await adminService.toggleUserBlock(userId)
      toast.success(`User ${currentStatus ? 'unblocked' : 'blocked'} successfully`)
      refetch()
      // Invalidate dashboard stats as user count might change (active users)
      queryClient.invalidateQueries(['admin-dashboard'])
    } catch (error) {
      toast.error('Failed to update user status')
    }
  }

  if (isLoading) {
    return <LoadingSpinner />
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <h3 className="text-xl font-semibold mb-2 text-gray-900 dark:text-[var(--text)]">Error Loading Users</h3>
        <p className="text-gray-500 dark:text-[var(--muted)]">
          {error.response?.data?.message || 'Failed to load users'}
        </p>
      </div>
    )
  }

  const users = getUsers(usersData);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-[var(--text)]">Manage Users</h2>
        <span className="text-gray-500 dark:text-[var(--muted)] text-sm">
          {usersData?.data?.pagination?.totalUsers || 0} total users
        </span>
      </div>

      {/* Filters */}
      <div className="bg-white dark:bg-[var(--card)] border border-gray-200 dark:border-[color:var(--border)] rounded-xl p-4 backdrop-blur-sm">
        <div className="grid md:grid-cols-3 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 dark:text-[var(--muted)] w-4 h-4" />
            <input
              type="text"
              placeholder="Search users..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 px-4 py-2.5 rounded-lg border border-gray-200 dark:border-[color:var(--border)] bg-gray-50 dark:bg-[var(--bg)] text-gray-900 dark:text-[var(--text)] placeholder:text-gray-500 dark:placeholder:text-[var(--muted)] focus:outline-none focus:ring-2 focus:ring-primary-500/50 focus:border-primary-500/50 text-sm"
            />
          </div>
          <select
            value={isBlockedFilter}
            onChange={(e) => { setIsBlockedFilter(e.target.value); setPage(1); }}
            className="px-4 py-2.5 rounded-lg border border-gray-200 dark:border-[color:var(--border)] bg-gray-50 dark:bg-[var(--bg)] text-gray-900 dark:text-[var(--text)] focus:outline-none focus:ring-2 focus:ring-primary-500/50 focus:border-primary-500/50 text-sm"
          >
            <option value="">All Users</option>
            <option value="false">Active Users</option>
            <option value="true">Blocked Users</option>
          </select>
          <Button onClick={() => refetch()} className="bg-primary-600 hover:bg-primary-500 text-white">
            Refresh List
          </Button>
        </div>
      </div>

      {/* Users Table */}
      <div className="bg-white dark:bg-[var(--card)] border border-gray-200 dark:border-[color:var(--border)] rounded-xl overflow-hidden backdrop-blur-sm shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-gray-200 dark:border-[color:var(--border)] bg-gray-50/80 dark:bg-[var(--surface)] text-xs uppercase tracking-wider text-gray-500 dark:text-[var(--muted)] font-medium">
                <th className="px-6 py-4 sticky top-0 bg-gray-50/80 dark:bg-[var(--surface)] backdrop-blur-md z-10">User</th>
                <th className="px-6 py-4 sticky top-0 bg-gray-50/80 dark:bg-[var(--surface)] backdrop-blur-md z-10">Contact</th>
                <th className="px-6 py-4 sticky top-0 bg-gray-50/80 dark:bg-[var(--surface)] backdrop-blur-md z-10">Status</th>
                <th className="px-6 py-4 sticky top-0 bg-gray-50/80 dark:bg-[var(--surface)] backdrop-blur-md z-10">Joined</th>
                <th className="px-6 py-4 sticky top-0 bg-gray-50/80 dark:bg-[var(--surface)] backdrop-blur-md z-10">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-[color:var(--border)]">
              {users.map((user) => (
                <tr 
                  key={user._id} 
                  className="group hover:bg-gray-50 dark:hover:bg-[var(--bg)] transition-colors duration-150"
                >
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center space-x-4">
                      <div className="w-10 h-10 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center overflow-hidden">
                        {user.avatar && user.avatar !== 'default-avatar.png' ? (
                          <img 
                            src={getImageUrl(user.avatar, { width: 80, quality: 'auto:eco' })} 
                            alt={user.name}
                            loading="lazy"
                            decoding="async"
                            className="w-full h-full object-cover"
                            onError={handleImageError}
                          />
                        ) : (
                          <User className="w-5 h-5 text-primary-600 dark:text-primary-400" />
                        )}
                      </div>
                      <div>
                        <h3 className="font-medium text-gray-900 dark:text-[var(--text)]">{user.name}</h3>
                        <div className="flex items-center text-sm text-gray-500 dark:text-[var(--muted)]">
                          <Mail className="w-3 h-3 mr-1" />
                          {user.email}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-600 dark:text-[var(--text)]">
                      {user.email}
                    </div>
                    {user.phone && (
                      <div className="text-xs text-gray-500 dark:text-[var(--muted)]">{user.phone}</div>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex px-2.5 py-1 text-xs font-medium rounded-full border ${
                      user.isBlocked
                        ? 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20'
                        : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20'
                    }`}>
                      {user.isBlocked ? 'Blocked' : 'Active'}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-[var(--muted)]">
                    {formatDate(user.createdAt)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => navigate(`/admin/users/${user._id}`)}
                        className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors bg-blue-500/10 text-blue-600 dark:text-blue-400 hover:bg-blue-500/20 border border-blue-500/20"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>View</span>
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          handleToggleBlock(user._id, user.isBlocked)
                        }}
                        className={`inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                          user.isBlocked
                            ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/20 border border-emerald-500/20'
                            : 'bg-rose-500/10 text-rose-600 dark:text-rose-400 hover:bg-rose-500/20 border border-rose-500/20'
                        }`}
                      >
                        {user.isBlocked ? (
                          <>
                            <Shield className="w-3.5 h-3.5" />
                            <span>Unblock</span>
                          </>
                        ) : (
                          <>
                            <ShieldOff className="w-3.5 h-3.5" />
                            <span>Block</span>
                          </>
                        )}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {users.length === 0 && (
          <div className="text-center py-12 bg-gray-50 dark:bg-gray-800">
            <User className="w-12 h-12 text-gray-400 dark:text-gray-500 mx-auto mb-3" />
            <h3 className="text-lg font-medium text-gray-900 dark:text-white">No Users Found</h3>
            <p className="text-gray-500 dark:text-gray-400 text-sm">
              Try adjusting your search or filter criteria.
            </p>
          </div>
        )}
      </div>

      {/* Pagination */}
      {usersData?.data?.pagination && (
        <div className="flex items-center justify-between mt-6 px-2">
          <div className="text-sm text-gray-500 dark:text-[var(--muted)]">
            Showing {usersData.data.pagination.currentPage} of {usersData.data.pagination.totalPages} pages
          </div>
          <div className="flex space-x-2">
            <Button 
              variant="outline" 
              size="sm"
              disabled={!usersData.data.pagination.hasPrevPage}
              onClick={() => setPage(p => Math.max(1, p - 1))}
              className="border-gray-200 dark:border-[color:var(--border)] text-gray-700 dark:text-[var(--text)] hover:bg-gray-100 dark:hover:bg-[var(--surface)] disabled:opacity-50"
            >
              Previous
            </Button>
            <Button 
              variant="outline" 
              size="sm"
              disabled={!usersData.data.pagination.hasNextPage}
              onClick={() => setPage(p => p + 1)}
              className="border-gray-200 dark:border-[color:var(--border)] text-gray-700 dark:text-[var(--text)] hover:bg-gray-100 dark:hover:bg-[var(--surface)] disabled:opacity-50"
            >
              Next
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}

export default AdminUsers