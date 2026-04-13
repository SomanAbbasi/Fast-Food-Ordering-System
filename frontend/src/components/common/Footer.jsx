import { 
  Facebook,
  Twitter,
  Instagram,
  Youtube
} from 'lucide-react'
import Logo from '@components/common/Logo'

const Footer = () => {
  const currentYear = new Date().getFullYear()

  const socialLinks = [
    { name: 'Facebook', icon: Facebook, href: '#' },
    { name: 'Twitter', icon: Twitter, href: '#' },
    { name: 'Instagram', icon: Instagram, href: '#' },
    { name: 'YouTube', icon: Youtube, href: '#' },
  ]

  return (
    <footer className="relative overflow-hidden border-t border-gray-200 dark:border-[color:var(--border)] bg-white dark:bg-[var(--bg)] text-[var(--text)]">
      {/* subtle animated glow */}
      <div
        className="pointer-events-none absolute inset-0 opacity-60"
        aria-hidden="true"
        style={{
          background:
            'radial-gradient(600px 180px at 50% 0%, rgba(239,68,68,0.15), rgba(0,0,0,0) 60%), radial-gradient(500px 220px at 20% 100%, rgba(249,115,22,0.12), rgba(0,0,0,0) 60%), radial-gradient(450px 200px at 80% 100%, rgba(59,130,246,0.10), rgba(0,0,0,0) 60%)',
        }}
      />

      <div className="container mx-auto px-4 py-6">
        <div className="flex flex-col-reverse gap-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-center text-xs text-[var(--muted)] sm:text-left">
            © {currentYear} Fast Food Restaurant. Powered By{' '}
            <a
              href="https://www.somanabbasi.tech/"
              target="_blank"
              rel="noreferrer"
              className="font-semibold text-[var(--text)] underline-offset-2 transition-colors hover:text-primary-600 hover:underline"
            >
              Soman Abbasi
            </a>
            .
          </p>

          <div className="flex items-center justify-center gap-3">
            {socialLinks.map((social) => (
              <a
                key={social.name}
                href={social.href}
                className="group relative grid h-10 w-10 place-items-center rounded-full border border-gray-200 dark:border-[color:var(--border)] bg-gray-50 dark:bg-[var(--surface)] text-[var(--muted)] shadow-[0_0_0_0_rgba(239,68,68,0.0)] transition-all duration-300 hover:-translate-y-0.5 hover:border-primary-500/70 hover:bg-primary-500/15 hover:text-primary-600 dark:hover:text-white hover:shadow-[0_0_0_6px_rgba(239,68,68,0.10)] focus:outline-none focus:ring-2 focus:ring-primary-500/60"
                aria-label={social.name}
                target="_blank"
                rel="noreferrer"
              >
                <span
                  className="pointer-events-none absolute inset-0 rounded-full opacity-0 blur-md transition-opacity duration-300 group-hover:opacity-100"
                  aria-hidden="true"
                  style={{
                    background:
                      'conic-gradient(from 180deg, rgba(239,68,68,0.0), rgba(239,68,68,0.55), rgba(249,115,22,0.35), rgba(59,130,246,0.25), rgba(239,68,68,0.0))',
                  }}
                />
                <span className="relative">
                  <social.icon size={18} />
                </span>
              </a>
            ))}
          </div>
        </div>
      </div>

      <style>{`
        @media (prefers-reduced-motion: reduce) {
          .group, .group * { transition: none !important; }
        }
      `}</style>
    </footer>
  )
}

export default Footer