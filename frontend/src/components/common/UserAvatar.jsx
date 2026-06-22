import { useState } from 'react'
import { User } from 'lucide-react'
import { getAvatarUrl, getInitials } from '@utils/helpers'

const UserAvatar = ({
  user,
  size = 32,
  className = '',
  imageClassName = 'w-full h-full object-cover',
  fallbackClassName = 'w-full h-full bg-gradient-to-br from-[var(--accent)] to-[var(--accent2)] flex items-center justify-center text-white font-semibold',
  showInitials = true,
}) => {
  const [failed, setFailed] = useState(false)
  const src = getAvatarUrl(user?.avatar, { width: size * 2, height: size * 2, quality: 'auto:eco' })
  const initials = getInitials(user?.name)
  const fontSize = size <= 32 ? 'text-xs' : size <= 48 ? 'text-sm' : 'text-base'

  if (!src || failed) {
    return (
      <div className={fallbackClassName} style={{ width: size, height: size }}>
        {showInitials && initials !== '?' ? (
          <span className={fontSize}>{initials}</span>
        ) : (
          <User size={Math.round(size * 0.45)} className="text-white" />
        )}
      </div>
    )
  }

  return (
    <img
      src={src}
      alt=""
      width={size}
      height={size}
      loading="lazy"
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={imageClassName}
      style={{ width: size, height: size }}
    />
  )
}

export default UserAvatar
