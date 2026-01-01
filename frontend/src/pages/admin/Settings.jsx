import React, { useState, useEffect } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { adminService } from '@services/adminService'
import { authService } from '@services/authService'
import { Settings, Shield, Save, DollarSign, User, Lock, Upload } from 'lucide-react'
import Button from '@components/ui/Button'
import Input from '@components/ui/Input'
import LoadingSpinner from '@components/ui/LoadingSpinner'
import toast from 'react-hot-toast'

const AdminSettings = () => {
  const queryClient = useQueryClient()
  const [settings, setSettings] = useState({
    siteName: '',
    contactEmail: '',
    enableNotifications: true,
    maintenanceMode: false,
    theme: 'system',
    currency: 'USD',
    deliveryFee: 0,
    minOrderValue: 0,
    profilePicture: ''
  })

  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: ''
  })

  const { data, isLoading, error } = useQuery({
    queryKey: ['admin-settings'],
    queryFn: () => adminService.getSettings(),
    onSuccess: (data) => {
      if (data?.data) {
        setSettings(data.data)
      }
    }
  })

  useEffect(() => {
    if (data?.data) {
      setSettings(data.data)
    }
  }, [data])

  const mutation = useMutation({
    mutationFn: (newSettings) => adminService.updateSettings(newSettings),
    onSuccess: () => {
      toast.success('Settings saved successfully')
      queryClient.invalidateQueries(['admin-settings'])
    },
    onError: (error) => {
      toast.error(error?.response?.data?.message || 'Failed to save settings')
    }
  })

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setSettings(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : (type === 'number' ? parseFloat(value) : value)
    }))
  }

  const handlePasswordChangeInput = (e) => {
    const { name, value } = e.target
    setPasswordData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleSave = () => {
    mutation.mutate(settings)
  }

  const handleUpdatePassword = async () => {
    if (!passwordData.currentPassword || !passwordData.newPassword) {
      toast.error('Please fill in both password fields')
      return
    }
    
    try {
      await authService.changePassword(passwordData)
      toast.success('Password updated successfully')
      setPasswordData({ currentPassword: '', newPassword: '' })
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Failed to update password')
    }
  }

  const handleProfilePictureChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      const reader = new FileReader()
      reader.onloadend = () => {
        setSettings(prev => ({ ...prev, profilePicture: reader.result }))
      }
      reader.readAsDataURL(file)
    }
  }

  if (isLoading) return <LoadingSpinner />

  if (error) {
    return (
      <div className="text-center py-12">
        <p className="text-red-500 mb-4">Failed to load settings</p>
        <Button onClick={() => window.location.reload()} variant="outline">
          Retry
        </Button>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-[var(--text)]">Settings</h2>
          <p className="text-sm text-gray-500 dark:text-[var(--muted)] mt-1">
            Configure admin preferences and system options.
          </p>
        </div>
        <Button 
          onClick={handleSave} 
          disabled={mutation.isLoading}
          className="flex items-center gap-2"
        >
          {mutation.isLoading ? <LoadingSpinner size="sm" color="white" /> : <Save size={16} />}
          Save Changes
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* General Settings */}
        <div className="rounded-2xl border border-gray-200 dark:border-[color:var(--border)] bg-white dark:bg-[var(--card)] p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-3 mb-4">
            <div className="h-10 w-10 rounded-xl bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400 flex items-center justify-center">
              <Settings className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm font-semibold text-gray-900 dark:text-[var(--text)]">General Settings</div>
              <div className="text-xs text-gray-500 dark:text-[var(--muted)]">Basic site configuration</div>
            </div>
          </div>
          
          <div className="flex items-center gap-4 mb-4">
            <div className="relative h-20 w-20 rounded-full overflow-hidden bg-gray-100 dark:bg-[var(--surface)] border border-gray-200 dark:border-[color:var(--border)]">
              {settings.profilePicture ? (
                <img src={settings.profilePicture} alt="Profile" className="h-full w-full object-cover" />
              ) : (
                <div className="h-full w-full flex items-center justify-center text-gray-400">
                  <User size={32} />
                </div>
              )}
              <label className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity cursor-pointer">
                <Upload className="text-white w-6 h-6" />
                <input type="file" accept="image/*" onChange={handleProfilePictureChange} className="hidden" />
              </label>
            </div>
            <div>
              <div className="text-sm font-medium text-gray-900 dark:text-[var(--text)]">Profile Picture</div>
              <div className="text-xs text-gray-500 dark:text-[var(--muted)]">Click to upload new image</div>
            </div>
          </div>

          <Input
            label="Site Name"
            name="siteName"
            value={settings.siteName}
            onChange={handleChange}
          />
          
          <Input
            label="Contact Email"
            name="contactEmail"
            type="email"
            value={settings.contactEmail}
            onChange={handleChange}
          />
        </div>

        {/* Business Settings */}
        <div className="rounded-2xl border border-gray-200 dark:border-[color:var(--border)] bg-white dark:bg-[var(--card)] p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-3 mb-4">
            <div className="h-10 w-10 rounded-xl bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <DollarSign className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm font-semibold text-gray-900 dark:text-[var(--text)]">Business Settings</div>
              <div className="text-xs text-gray-500 dark:text-[var(--muted)]">Currency and delivery fees</div>
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Currency Code"
              name="currency"
              value={settings.currency}
              onChange={handleChange}
              placeholder="USD"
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
          </div>
          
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

        {/* Security & System */}
        <div className="rounded-2xl border border-gray-200 dark:border-[color:var(--border)] bg-white dark:bg-[var(--card)] p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-3 mb-4">
            <div className="h-10 w-10 rounded-xl bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 flex items-center justify-center">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm font-semibold text-gray-900 dark:text-[var(--text)]">System & Security</div>
              <div className="text-xs text-gray-500 dark:text-[var(--muted)]">Control system behavior</div>
            </div>
          </div>

          <div className="p-4 rounded-lg bg-gray-50 dark:bg-[var(--surface)] border border-gray-200 dark:border-[color:var(--border)]">
            <div className="flex items-center gap-2 mb-3 text-sm font-medium text-gray-900 dark:text-[var(--text)]">
              <Lock className="w-4 h-4" />
              Change Password
            </div>
            <div className="space-y-3">
              <Input
                type="password"
                name="currentPassword"
                value={passwordData.currentPassword}
                onChange={handlePasswordChangeInput}
                placeholder="Current Password"
                className="bg-white dark:bg-[var(--card)]"
              />
              <Input
                type="password"
                name="newPassword"
                value={passwordData.newPassword}
                onChange={handlePasswordChangeInput}
                placeholder="New Password"
                className="bg-white dark:bg-[var(--card)]"
              />
              <Button 
                size="sm" 
                variant="outline" 
                className="w-full"
                onClick={handleUpdatePassword}
              >
                Update Password
              </Button>
            </div>
          </div>

          <div className="flex items-center justify-between p-3 rounded-lg bg-gray-50 dark:bg-[var(--surface)]">
            <div>
              <div className="text-sm font-medium text-gray-900 dark:text-[var(--text)]">Maintenance Mode</div>
              <div className="text-xs text-gray-500 dark:text-[var(--muted)]">Disable public access to the site</div>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input 
                type="checkbox" 
                name="maintenanceMode"
                checked={settings.maintenanceMode}
                onChange={handleChange}
                className="sr-only peer" 
              />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary-300 dark:peer-focus:ring-primary-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-primary-600"></div>
            </label>
          </div>

          <div className="flex items-center justify-between p-3 rounded-lg bg-gray-50 dark:bg-[var(--surface)]">
            <div>
              <div className="text-sm font-medium text-gray-900 dark:text-[var(--text)]">Enable Notifications</div>
              <div className="text-xs text-gray-500 dark:text-[var(--muted)]">Receive email alerts for new orders</div>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input 
                type="checkbox" 
                name="enableNotifications"
                checked={settings.enableNotifications}
                onChange={handleChange}
                className="sr-only peer" 
              />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary-300 dark:peer-focus:ring-primary-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-primary-600"></div>
            </label>
          </div>
        </div>
      </div>
    </div>
  )
}

export default AdminSettings
