import { Outlet } from 'react-router-dom'
import Header from '@components/common/Header'
import Footer from '@components/common/Footer'
import ScrollToTop from '@components/common/ScrollToTop'
import EmailVerificationBanner from '@components/auth/EmailVerificationBanner'

const Layout = () => {
  return (
    <div className="min-h-screen min-h-[100dvh] flex flex-col w-full overflow-x-hidden">
      <Header />
      <EmailVerificationBanner />
      <main className="flex-grow w-full min-w-0">
        <Outlet />
      </main>
      <Footer />
      <ScrollToTop />
    </div>
  )
}

export default Layout