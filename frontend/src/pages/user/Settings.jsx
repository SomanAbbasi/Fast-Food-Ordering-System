import { useState } from 'react'
import { useAuth } from '@hooks/useAuth'
import { useTheme } from '@hooks/useTheme'
import Button from '@components/ui/Button'
import Input from '@components/ui/Input'
import { Moon, Sun, Lock } from 'lucide-react'

const UserSettings = () => {
  const { changePassword } = useAuth()
  const { isDarkMode, toggleTheme } = useTheme()
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  })

  const handlePasswordChange = async (e) => {
    e.preventDefault()
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      // Show error
      return
    }
    
    const result = await changePassword({
      currentPassword: passwordData.currentPassword,
      newPassword: passwordData.newPassword
    })

    if (result.success) {
      setPasswordData({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      })
    }
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setPasswordData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  return (
    <div className="space-y-8">
      {/* Appearance Settings */}
      <div className="card p-8 shadow-lg border-0">
        <h2 className="text-2xl font-bold font-display mb-6">Appearance</h2>
        <div className="flex items-center justify-between p-4 bg-warm-50 dark:bg-gray-800 rounded-2xl">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-white dark:bg-gray-700 flex items-center justify-center shadow-sm">
              {isDarkMode ? <Moon className="text-primary-500" /> : <Sun className="text-brandYellow-500" />}
            </div>
            <div>
              <h3 className="font-bold text-lg">Dark Mode</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {isDarkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              </p>
            </div>
          </div>
          <label className="relative inline-flex items-center cursor-pointer">
            <input 
              type="checkbox" 
              className="sr-only peer" 
              checked={isDarkMode}
              onChange={toggleTheme}
            />
            <div className="w-14 h-7 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary-300 dark:peer-focus:ring-primary-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[4px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-6 after:w-6 after:transition-all dark:border-gray-600 peer-checked:bg-primary-600"></div>
          </label>
        </div>
      </div>

      {/* Security Settings */}
      <div className="card p-8 shadow-lg border-0">
        <div className="flex items-center gap-3 mb-6">
          <Lock className="text-primary-500" size={24} />
          <h2 className="text-2xl font-bold font-display">Security</h2>
        </div>
        
        <form onSubmit={handlePasswordChange} className="space-y-6 max-w-md">
          <Input
            type="password"
            name="currentPassword"
            label="Current Password"
            value={passwordData.currentPassword}
            onChange={handleChange}
            required
          />
          <Input
            type="password"
            name="newPassword"
            label="New Password"
            value={passwordData.newPassword}
            onChange={handleChange}
            required
          />
          <Input
            type="password"
            name="confirmPassword"
            label="Confirm New Password"
            value={passwordData.confirmPassword}
            onChange={handleChange}
            required
          />
          <Button type="submit">Change Password</Button>
        </form>
      </div>
    </div>
  )
}

export default UserSettings
