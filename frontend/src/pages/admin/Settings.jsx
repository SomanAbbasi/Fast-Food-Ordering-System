import React, { useState, useEffect } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { adminService } from '@services/adminService'
import { authService } from '@services/authService'
import { Settings, Shield, Save, DollarSign, User, Lock, Upload, Trash2, Database } from 'lucide-react'
import Button from '@components/ui/Button'
import Input from '@components/ui/Input'
import LoadingSpinner from '@components/ui/LoadingSpinner'
import toast from 'react-hot-toast'

const DEFAULT_SETTINGS = {
  siteName: '',
  contactEmail: '',
  enableNotifications: true,
  maintenanceMode: false,
  theme: 'system',
  currency: 'PKR',
  deliveryFee: 0,
  minOrderValue: 0,
  profilePicture: '',
}

const AdminSettings = () => {
  const queryClient = useQueryClient()
  const [settings, setSettings] = useState(DEFAULT_SETTINGS)
  const [passwordData, setPasswordData] = useState({ currentPassword: '', newPassword: '' })
  const [passwordLoading, setPasswordLoading] = useState(false)

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['admin-settings'],
    queryFn: () => adminService.getSettings(),
  })

  useEffect(() => {
    if (data?.data) {
      setSettings({ ...DEFAULT_SETTINGS, ...data.data })
    }
  }, [data])

  const mutation = useMutation({
    mutationFn: (newSettings) => adminService.updateSettings(newSettings),
    onSuccess: () => {
      toast.success('Settings saved successfully')
      queryClient.invalidateQueries(['admin-settings'])
    },
    onError: (err) => {
      toast.error(err?.response?.data?.message || 'Failed to save settings')
    },
  })

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setSettings((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : type === 'number' ? parseFloat(value) || 0 : value,
    }))
  }

  const handlePasswordChangeInput = (e) => {
    const { name, value } = e.target
    setPasswordData((prev) => ({ ...prev, [name]: value }))
  }

  const handleSave = () => {
    if (!settings.siteName?.trim()) {
      toast.error('Site name is required')
      return
    }
    if (settings.contactEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(settings.contactEmail)) {
      toast.error('Please enter a valid contact email')
      return
    }
    mutation.mutate(settings)
  }

  const handleUpdatePassword = async () => {
    if (!passwordData.currentPassword || !passwordData.newPassword) {
      toast.error('Please fill in both password fields')
      return
    }
    if (passwordData.newPassword.length < 8) {
      toast.error('New password must be at least 8 characters')
      return
    }

    setPasswordLoading(true)
    try {
      await authService.changePassword(passwordData)
      toast.success('Password updated successfully')
      setPasswordData({ currentPassword: '', newPassword: '' })
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to update password')
    } finally {
      setPasswordLoading(false)
    }
  }

  const handleProfilePictureChange = (e) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (!file.type.startsWith('image/')) {
      toast.error('Please upload an image file (PNG or JPG)')
      return
    }
    if (file.size > 2 * 1024 * 1024) {
      toast.error('Image must be smaller than 2 MB')
      return
    }

    const reader = new FileReader()
    reader.onloadend = () => {
      setSettings((prev) => ({ ...prev, profilePicture: reader.result }))
      toast.success('Profile picture updated — click Save Changes to apply')
    }
    reader.readAsDataURL(file)
  }

  const cardClass =
    'bg-[var(--card)] rounded-xl border border-[color:var(--border)] shadow-sm overflow-hidden'
  const cardHeaderClass =
    'p-6 border-b border-[color:var(--border)] flex items-center gap-3 bg-[var(--surface)]/50'
  const toggleClass =
    "w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-[var(--accent)]/30 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-[var(--accent)]"

  if (isLoading) return <LoadingSpinner />

  if (error) {
    return (
      <div className="text-center py-12">
        <p className="text-rose-500 mb-4">Failed to load settings</p>
        <Button onClick={() => refetch()} variant="outline">
          Retry
        </Button>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-[var(--text)]">Settings</h2>
          <p className="text-sm text-[var(--muted)] mt-1">
            Configure admin preferences and system options.
          </p>
        </div>
        <Button onClick={handleSave} loading={mutation.isLoading} className="flex items-center gap-2">
          <Save size={16} />
          Save Changes
        </Button>
      </div>

      <div className="max-w-4xl mx-auto space-y-8 pb-12">
        <section className={cardClass}>
          <div className={cardHeaderClass}>
            <div className="h-10 w-10 rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center">
              <Settings className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-[var(--text)]">General Configuration</h3>
              <p className="text-sm text-[var(--muted)]">Manage your site identity and basic information</p>
            </div>
          </div>

          <div className="p-6 space-y-6">
            <div className="flex items-start gap-6">
              <div className="relative group">
                <div className="h-24 w-24 rounded-full overflow-hidden bg-[var(--surface)] border-2 border-[color:var(--border)] ring-4 ring-[var(--bg)]">
                  {settings.profilePicture ? (
                    <img
                      src={settings.profilePicture}
                      alt="Admin profile"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="h-full w-full flex items-center justify-center text-[var(--muted)]">
                      <User size={32} />
                    </div>
                  )}
                </div>
                <label className="absolute bottom-0 right-0 p-1.5 bg-[var(--accent)] text-white rounded-full cursor-pointer hover:opacity-90 shadow-lg transition-transform group-hover:scale-105">
                  <Upload className="w-4 h-4" />
                  <input type="file" accept="image/png,image/jpeg,image/webp" onChange={handleProfilePictureChange} className="hidden" />
                </label>
              </div>
              <div className="flex-1 space-y-1 pt-2">
                <h4 className="font-medium text-[var(--text)]">Admin Profile Picture</h4>
                <p className="text-sm text-[var(--muted)]">
                  Recommended 500×500px. PNG, JPG, or WebP up to 2 MB.
                </p>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <Input
                label="Site Name"
                name="siteName"
                value={settings.siteName}
                onChange={handleChange}
                placeholder="Ex: Quick Bites"
              />
              <Input
                label="Contact Email"
                name="contactEmail"
                type="email"
                value={settings.contactEmail}
                onChange={handleChange}
                placeholder="admin@example.com"
              />
            </div>
          </div>
        </section>

        <section className={cardClass}>
          <div className={cardHeaderClass}>
            <div className="h-10 w-10 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <DollarSign className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-[var(--text)]">Business Operations</h3>
              <p className="text-sm text-[var(--muted)]">Set up currency, delivery fees, and order limits</p>
            </div>
          </div>

          <div className="p-6">
            <div className="grid md:grid-cols-3 gap-6">
              <Input
                label="Currency Symbol"
                name="currency"
                value={settings.currency}
                onChange={handleChange}
                placeholder="PKR, USD, Rs"
              />
              <Input
                label="Delivery Fee"
                name="deliveryFee"
                type="number"
                value={settings.deliveryFee}
                onChange={handleChange}
                min="0"
                step="0.01"
              />
              <Input
                label="Minimum Order Value"
                name="minOrderValue"
                type="number"
                value={settings.minOrderValue}
                onChange={handleChange}
                min="0"
                step="0.01"
              />
            </div>
          </div>
        </section>

        <section className={cardClass}>
          <div className={cardHeaderClass}>
            <div className="h-10 w-10 rounded-lg bg-red-500/10 text-red-600 dark:text-red-400 flex items-center justify-center">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-[var(--text)]">System Security</h3>
              <p className="text-sm text-[var(--muted)]">Manage password and system availability</p>
            </div>
          </div>

          <div className="p-6 space-y-6">
            <div className="bg-[var(--surface)]/50 rounded-lg p-5 border border-[color:var(--border)]">
              <div className="flex items-center gap-2 mb-4 text-sm font-medium text-[var(--text)]">
                <Lock className="w-4 h-4" />
                Update Admin Password
              </div>
              <div className="grid md:grid-cols-3 gap-4 items-end">
                <Input
                  type="password"
                  name="currentPassword"
                  value={passwordData.currentPassword}
                  onChange={handlePasswordChangeInput}
                  placeholder="Current Password"
                />
                <Input
                  type="password"
                  name="newPassword"
                  value={passwordData.newPassword}
                  onChange={handlePasswordChangeInput}
                  placeholder="New Password (min 8 chars)"
                />
                <Button
                  variant="outline"
                  onClick={handleUpdatePassword}
                  loading={passwordLoading}
                  disabled={!passwordData.currentPassword || !passwordData.newPassword}
                  className="w-full"
                >
                  Change Password
                </Button>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div className="flex items-center justify-between p-4 rounded-lg border border-[color:var(--border)] hover:border-[var(--accent)]/30 transition-colors">
                <div>
                  <div className="font-medium text-[var(--text)]">Maintenance Mode</div>
                  <div className="text-xs text-[var(--muted)] mt-1">Temporarily disable public site access</div>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    name="maintenanceMode"
                    checked={settings.maintenanceMode}
                    onChange={handleChange}
                    className="sr-only peer"
                  />
                  <div className={toggleClass} />
                </label>
              </div>

              <div className="flex items-center justify-between p-4 rounded-lg border border-[color:var(--border)] hover:border-[var(--accent)]/30 transition-colors">
                <div>
                  <div className="font-medium text-[var(--text)]">Email Notifications</div>
                  <div className="text-xs text-[var(--muted)] mt-1">Receive alerts for new orders</div>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    name="enableNotifications"
                    checked={settings.enableNotifications}
                    onChange={handleChange}
                    className="sr-only peer"
                  />
                  <div className={toggleClass} />
                </label>
              </div>
            </div>
          </div>
        </section>

        <section className={cardClass}>
          <div className={cardHeaderClass}>
            <div className="h-10 w-10 rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-[var(--text)]">Data Management</h3>
              <p className="text-sm text-[var(--muted)]">Manage deleted orders and cleanup</p>
            </div>
          </div>

          <div className="p-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 p-4 rounded-lg border border-[color:var(--border)] bg-[var(--surface)]/30">
              <div className="flex items-start gap-3">
                <Trash2 className="w-5 h-5 text-rose-500 mt-0.5 shrink-0" />
                <div>
                  <p className="font-medium text-[var(--text)]">Orders Trash</p>
                  <p className="text-sm text-[var(--muted)] mt-0.5">
                    View, restore, or permanently delete soft-deleted orders. Empty trash requires confirmation.
                  </p>
                </div>
              </div>
              <Link to="/admin/orders/trash">
                <Button variant="outline" className="w-full sm:w-auto whitespace-nowrap">
                  Open Orders Trash
                </Button>
              </Link>
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}

export default AdminSettings
