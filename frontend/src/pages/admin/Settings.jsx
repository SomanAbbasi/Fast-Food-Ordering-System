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


      <div className="max-w-4xl mx-auto space-y-8 pb-12">
        {/* General Settings */}
        <section className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-gray-200 dark:border-gray-700 flex items-center gap-3 bg-gray-50 dark:bg-gray-800/50">
            <div className="h-10 w-10 rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center">
              <Settings className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">General Configuration</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">Manage your site identity and basic information</p>
            </div>
          </div>
          
          <div className="p-6 space-y-6">
            <div className="flex items-start gap-6">
              <div className="relative group">
                <div className="h-24 w-24 rounded-full overflow-hidden bg-gray-100 dark:bg-gray-700 border-2 border-gray-200 dark:border-gray-600 ring-4 ring-gray-50 dark:ring-gray-800">
                  {settings.profilePicture ? (
                    <img src={settings.profilePicture} alt="Profile" className="h-full w-full object-cover" />
                  ) : (
                    <div className="h-full w-full flex items-center justify-center text-gray-400">
                      <User size={32} />
                    </div>
                  )}
                </div>
                <label className="absolute bottom-0 right-0 p-1.5 bg-primary-600 text-white rounded-full cursor-pointer hover:bg-primary-700 shadow-lg transition-transform transform group-hover:scale-105">
                  <Upload className="w-4 h-4" />
                  <input type="file" accept="image/*" onChange={handleProfilePictureChange} className="hidden" />
                </label>
              </div>
              <div className="flex-1 space-y-1 pt-2">
                <h4 className="font-medium text-gray-900 dark:text-white">Profile Picture</h4>
                <p className="text-sm text-gray-500 dark:text-gray-400">Calculated optimized image size: 500x500px. formats: PNG, JPG.</p>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <Input
                label="Site Name"
                name="siteName"
                value={settings.siteName}
                onChange={handleChange}
                placeholder="Ex: My Awesome Restaurant"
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

        {/* Business Settings */}
        <section className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-gray-200 dark:border-gray-700 flex items-center gap-3 bg-gray-50 dark:bg-gray-800/50">
            <div className="h-10 w-10 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <DollarSign className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Business Operations</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">Set up currency, delivery fees, and order limits</p>
            </div>
          </div>
          
          <div className="p-6">
            <div className="grid md:grid-cols-3 gap-6">
              <Input
                label="Currency Symbol"
                name="currency"
                value={settings.currency}
                onChange={handleChange}
                placeholder="USD, EUR, Rs"
              />
              <Input
                label="Deivery Fee"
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

        {/* Security & System */}
        <section className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-gray-200 dark:border-gray-700 flex items-center gap-3 bg-gray-50 dark:bg-gray-800/50">
            <div className="h-10 w-10 rounded-lg bg-red-500/10 text-red-600 dark:text-red-400 flex items-center justify-center">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">System Security</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">Manage password and system availability</p>
            </div>
          </div>

          <div className="p-6 space-y-6">
            <div className="bg-gray-50 dark:bg-gray-900/50 rounded-lg p-5 border border-gray-100 dark:border-gray-700">
              <div className="flex items-center gap-2 mb-4 text-sm font-medium text-gray-900 dark:text-white">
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
                  className="bg-white dark:bg-gray-800"
                />
                <Input
                  type="password"
                  name="newPassword"
                  value={passwordData.newPassword}
                  onChange={handlePasswordChangeInput}
                  placeholder="New Password"
                  className="bg-white dark:bg-gray-800"
                />
                <Button 
                  variant="outline" 
                  onClick={handleUpdatePassword}
                  className="w-full bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 border-gray-300 dark:border-gray-600"
                  disabled={!passwordData.currentPassword || !passwordData.newPassword}
                >
                  Change Password
                </Button>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
               <div className="flex items-center justify-between p-4 rounded-lg border border-gray-200 dark:border-gray-700 hover:border-blue-500/30 transition-colors">
                <div>
                  <div className="font-medium text-gray-900 dark:text-white">Maintenance Mode</div>
                  <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">Temporarily disable public site access</div>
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

              <div className="flex items-center justify-between p-4 rounded-lg border border-gray-200 dark:border-gray-700 hover:border-blue-500/30 transition-colors">
                <div>
                  <div className="font-medium text-gray-900 dark:text-white">Email Notifications</div>
                  <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">Receive alerts for new orders</div>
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
        </section>
      </div>
    </div>
  )
}

export default AdminSettings
