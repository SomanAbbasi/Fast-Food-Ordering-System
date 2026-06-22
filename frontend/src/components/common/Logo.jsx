import { Link } from 'react-router-dom'
import { useTheme } from '@hooks/useTheme'
import logoIconSvg from '../../assets/logo-icon.svg'
import logoLightSvg from '../../assets/logo-light.svg'
import logoDarkSvg from '../../assets/logo-dark.svg'
import logoFullSvg from '../../assets/logo-full.svg'

/**
 * Logo Component
 * 
 * A flexible, theme-aware logo component for the Quick Bites brand.
 * 
 * Features:
 * - Automatically switches between light/dark mode logos
 * - Supports icon-only mode for collapsed sidebars
 * - Responsive sizing with customizable text size
 * - Smooth hover animations
 * - Accessibility compliant with proper alt text
 * 
 * @param {boolean} iconOnly - Show only icon (no text). Useful for collapsed sidebars
 * @param {string} size - Tailwind text size class (e.g., 'text-xl', 'text-2xl')
 * @param {string} iconSize - Size class for the icon container (e.g., 'w-10 h-10')
 * @param {boolean} useFullLogo - Use the full logo SVG instead of icon + text
 */
const Logo = ({ 
  iconOnly = false, 
  size = 'text-2xl', 
  iconSize = 'w-10 h-10',
  useFullLogo = false 
}) => {
  const { isDarkMode } = useTheme()

  // Select appropriate logo based on theme and mode
  const logoSrc = useFullLogo 
    ? logoFullSvg 
    : (isDarkMode ? logoDarkSvg : logoLightSvg)
  
  const iconSrc = logoIconSvg

  return (
    <Link 
      to="/" 
      className="flex items-center gap-2.5 group"
      aria-label="Quick Bites Home"
    >
      {/* Logo Icon - Always visible */}
      <div className={`${iconSize} sm:w-10 sm:h-10 rounded-xl overflow-hidden flex items-center justify-center transition-transform duration-300 group-hover:scale-105 flex-shrink-0`}>
        <img 
          src={useFullLogo ? logoSrc : iconSrc}
          alt="Quick Bites Logo" 
          className="w-full h-full object-contain"
        />
      </div>
      
      {/* Brand Text - Hidden when iconOnly is true */}
      {!iconOnly && !useFullLogo && (
        <span className={`text-lg sm:text-2xl font-bold tracking-wide transition-colors duration-300 text-[var(--text)] whitespace-nowrap`}>
          Quick Bites
        </span>
      )}
    </Link>
  )
}

export default Logo
