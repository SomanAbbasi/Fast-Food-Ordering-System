import { useState, useRef, useEffect } from 'react'
import { Mail, Phone, MapPin, Camera, Loader } from 'lucide-react'
import { useAuth } from '@hooks/useAuth'
import Button from '@components/ui/Button'
import Input from '@components/ui/Input'
import UserAvatar from '@components/common/UserAvatar'
import toast from 'react-hot-toast'
import { authService } from '@services/authService'
import { validateImageFile, ALLOWED_IMAGE_EXTENSIONS } from '@utils/imageUpload'

const UserProfile = () => {
  const { user, checkAuth, loading } = useAuth()
  const [isEditing, setIsEditing] = useState(false)
  const [isUploading, setIsUploading] = useState(false)
  const fileInputRef = useRef(null)
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    address: {
      street: '',
      city: '',
      state: '',
      zipCode: ''
    }
  })

  useEffect(() => {
    if (!user) return
    setFormData({
      name: user.name || '',
      email: user.email || '',
      phone: user.phone || '',
      address: {
        street: user.address?.street || '',
        city: user.address?.city || '',
        state: user.address?.state || '',
        zipCode: user.address?.zipCode || '',
      },
    })
  }, [user])

  const handleSave = async () => {
    const data = new FormData();
    data.append('name', formData.name);
    data.append('phone', formData.phone);
    data.append('address', JSON.stringify(formData.address));

    try {
      const response = await authService.updateProfile(data)

      if (response.success) {
        setIsEditing(false)
        toast.success('Profile updated successfully!')
        await checkAuth(true)
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update profile')
    }
  }

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return

    const validation = validateImageFile(file)
    if (!validation.ok) {
      toast.error(validation.message)
      e.target.value = ''
      return
    }

    const data = new FormData()
    data.append('avatar', file)
    if (formData.name) data.append('name', formData.name)
    if (formData.phone) data.append('phone', formData.phone)
    data.append('address', JSON.stringify(formData.address))

    setIsUploading(true)
    try {
      const response = await authService.updateProfile(data)

      if (response.success) {
        toast.success('Profile picture updated!')
        await checkAuth(true)
      }
    } catch (error) {
      const msg =
        error.response?.data?.message ||
        error.response?.data?.errors?.[0]?.message ||
        'Failed to upload image'
      toast.error(msg)
    } finally {
      setIsUploading(false)
      e.target.value = ''
    }
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    if (name.startsWith('address.')) {
      const addressField = name.split('.')[1]
      setFormData(prev => ({
        ...prev,
        address: {
          ...prev.address,
          [addressField]: value
        }
      }))
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }))
    }
  }

  if (loading && !user) {
    return (
      <div className="card p-8 flex items-center justify-center min-h-[200px]">
        <Loader className="w-8 h-8 animate-spin text-[var(--accent)]" />
      </div>
    )
  }

  return (
    <div className="card p-4 sm:p-6 md:p-8 shadow-lg border border-[color:var(--border)] w-full min-w-0">
      <div className="flex flex-col xs:flex-row xs:items-center xs:justify-between gap-4 mb-6 sm:mb-8">
        <h2 className="text-xl sm:text-2xl font-bold font-display text-[var(--text)] text-center xs:text-left">
          Profile Information
        </h2>
        <Button
          variant={isEditing ? 'secondary' : 'outline'}
          onClick={() => isEditing ? handleSave() : setIsEditing(true)}
          className="w-full xs:w-auto shrink-0"
        >
          {isEditing ? 'Save Changes' : 'Edit Profile'}
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
        {/* Personal Information */}
        <div className="space-y-6">
          <h3 className="text-lg font-semibold text-[var(--text)]">Personal Information</h3>

          <div className="flex flex-col xs:flex-row items-center xs:items-start text-center xs:text-left gap-4 mb-6 p-4 bg-[var(--surface)] rounded-2xl border border-[color:var(--border)]">
            <div className="relative group">
              <div className="w-20 h-20 rounded-full overflow-hidden border-2 border-primary-100 dark:border-primary-900 shadow-lg">
                <UserAvatar user={user} size={80} imageClassName="w-full h-full object-cover" />
                
                {isUploading && (
                  <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                    <Loader className="w-6 h-6 text-white animate-spin" />
                  </div>
                )}
              </div>
              
              <button 
                onClick={() => fileInputRef.current?.click()}
                className="absolute bottom-0 right-0 p-1.5 bg-[var(--card)] rounded-full shadow-md border border-[color:var(--border)] hover:bg-[var(--surface)] transition-colors"
                title="Change photo"
              >
                <Camera className="w-4 h-4 text-[var(--muted)]" />
              </button>
              <input 
                type="file" 
                ref={fileInputRef} 
                className="hidden" 
                accept={ALLOWED_IMAGE_EXTENSIONS}
                onChange={handleImageUpload}
              />
            </div>
            
            <div>
              <h4 className="font-bold text-lg">{user?.name}</h4>
              <p className="text-[var(--muted)] text-sm">Member since {new Date(user?.createdAt || Date.now()).toLocaleDateString()}</p>
              <p className="text-xs text-[var(--muted)] mt-1">JPG, PNG, WebP, GIF · max 5 MB</p>
            </div>
          </div>

          <Input
            type="text"
            name="name"
            label="Full Name"
            value={formData.name}
            onChange={handleChange}
            disabled={!isEditing}
          />

          <Input
            type="email"
            name="email"
            label="Email Address"
            value={formData.email || user?.email || ''}
            onChange={handleChange}
            disabled
          />

          <Input
            type="tel"
            name="phone"
            label="Phone Number"
            value={formData.phone}
            onChange={handleChange}
            disabled={!isEditing}
          />
        </div>

        {/* Address Information */}
        <div className="space-y-6">
          <h3 className="text-lg font-semibold text-[var(--text)]">Delivery Address</h3>
          
          <Input
            type="text"
            name="address.street"
            label="Street Address"
            value={formData.address.street}
            onChange={handleChange}
            disabled={!isEditing}
            placeholder="123 Main Street"
          />

          <div className="grid grid-cols-1 xs:grid-cols-2 gap-4">
            <Input
              type="text"
              name="address.city"
              label="City"
              value={formData.address.city}
              onChange={handleChange}
              disabled={!isEditing}
              placeholder="New York"
            />
            <Input
              type="text"
              name="address.state"
              label="State"
              value={formData.address.state}
              onChange={handleChange}
              disabled={!isEditing}
              placeholder="NY"
            />
          </div>

          <Input
            type="text"
            name="address.zipCode"
            label="ZIP Code"
            value={formData.address.zipCode}
            onChange={handleChange}
            disabled={!isEditing}
            placeholder="10001"
          />
        </div>
      </div>

      {/* Account Stats */}
      <div className="mt-8 pt-8 border-t border-[color:var(--border)]">
        <h3 className="text-lg font-semibold mb-4 text-[var(--text)]">Account Statistics</h3>
        <div className="grid grid-cols-1 xs:grid-cols-3 gap-3 sm:gap-4">
          <div className="text-center p-4 bg-[var(--surface)] rounded-lg border border-[color:var(--border)]">
            <div className="text-xl sm:text-2xl font-bold text-[var(--accent)]">12</div>
            <div className="text-sm text-[var(--muted)]">Total Orders</div>
          </div>
          <div className="text-center p-4 bg-[var(--surface)] rounded-lg border border-[color:var(--border)]">
            <div className="text-xl sm:text-2xl font-bold text-[var(--accent)]">Rs 340</div>
            <div className="text-sm text-[var(--muted)]">Total Spent</div>
          </div>
          <div className="text-center p-4 bg-[var(--surface)] rounded-lg border border-[color:var(--border)]">
            <div className="text-xl sm:text-2xl font-bold text-[var(--accent)]">5.0</div>
            <div className="text-sm text-[var(--muted)]">Avg Rating</div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default UserProfile