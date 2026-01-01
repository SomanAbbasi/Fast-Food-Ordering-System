import { Link } from 'react-router-dom'

const Logo = ({ dark = false, size = 'text-2xl' }) => {
  return (
    <Link 
      to="/" 
      className={`flex items-center space-x-2 ${size} font-bold ${
        dark ? 'text-white' : 'text-[var(--text)]'
      }`}
    >
      <div className="w-8 h-8 bg-gradient-to-br from-[var(--primary)] to-[var(--primary-dark)] rounded-lg flex items-center justify-center shadow-lg shadow-[var(--primary)]/20">
        <span className="text-white font-bold text-lg">FF</span>
      </div>
      <span className="bg-gradient-to-r from-[var(--primary)] to-[var(--accent)] bg-clip-text text-transparent">
        FastFood
      </span>
    </Link>
  )
}

export default Logo
