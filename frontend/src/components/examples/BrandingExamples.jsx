/**
 * Quick Bites - Sample Usage Examples
 * 
 * This file demonstrates how to use the new branding system
 * across different scenarios in your React/Next.js application.
 */

import Logo from '@components/common/Logo'
import { useTheme } from '@hooks/useTheme'

// ============================================
// Example 1: Basic Website Header
// ============================================

export const BasicWebsiteHeader = () => {
  const { isDarkMode, toggleTheme } = useTheme()

  return (
    <header className="sticky top-0 z-50 bg-white dark:bg-[var(--card)] border-b border-gray-200 dark:border-[color:var(--border)] backdrop-blur-lg">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo - Left side */}
          <Logo />

          {/* Navigation - Center */}
          <nav className="hidden md:flex items-center gap-6">
            <a href="/" className="text-[var(--text)] hover:text-[var(--accent)] transition-colors">
              Home
            </a>
            <a href="/menu" className="text-[var(--text)] hover:text-[var(--accent)] transition-colors">
              Menu
            </a>
            <a href="/about" className="text-[var(--text)] hover:text-[var(--accent)] transition-colors">
              About
            </a>
            <a href="/about#visit-us" className="text-[var(--text)] hover:text-[var(--accent)] transition-colors">
              Visit
            </a>
          </nav>

          {/* Actions - Right side */}
          <div className="flex items-center gap-3">
            <button 
              onClick={toggleTheme}
              className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-[var(--surface)] transition-colors"
              aria-label="Toggle theme"
            >
              {isDarkMode ? '☀️' : '🌙'}
            </button>
            <button className="px-4 py-2 bg-[var(--accent)] text-white rounded-lg hover:opacity-90 transition-opacity">
              Order Now
            </button>
          </div>
        </div>
      </div>
    </header>
  )
}

// ============================================
// Example 2: Hero Section with Large Logo
// ============================================

export const HeroSection = () => {
  return (
    <section className="bg-gradient-to-br from-orange-50 to-red-50 dark:from-gray-900 dark:to-gray-800 py-20">
      <div className="container mx-auto px-4 text-center">
        {/* Large centered logo */}
        <div className="flex justify-center mb-8">
          <Logo size="text-5xl" iconSize="w-20 h-20" />
        </div>
        
        <h1 className="text-4xl md:text-6xl font-bold text-[var(--text)] mb-4">
          Delicious Food, Fast Delivery
        </h1>
        <p className="text-xl text-gray-600 dark:text-gray-400 mb-8">
          Order your favorite meals from Quick Bites
        </p>
        
        <div className="flex gap-4 justify-center">
          <button className="px-8 py-3 bg-[var(--accent)] text-white rounded-lg font-semibold hover:opacity-90 transition-opacity">
            Browse Menu
          </button>
          <button className="px-8 py-3 bg-white dark:bg-[var(--card)] text-[var(--text)] rounded-lg font-semibold border border-gray-200 dark:border-[color:var(--border)] hover:bg-gray-50 dark:hover:bg-[var(--surface)] transition-colors">
            Learn More
          </button>
        </div>
      </div>
    </section>
  )
}

// ============================================
// Example 3: Footer with Logo
// ============================================

export const FooterWithLogo = () => {
  return (
    <footer className="bg-gray-900 text-white py-12">
      <div className="container mx-auto px-4">
        <div className="grid md:grid-cols-4 gap-8">
          {/* Brand column */}
          <div>
            {/* Logo in footer - using useFullLogo for better visibility */}
            <div className="mb-4">
              <Logo useFullLogo={true} iconSize="w-12 h-12" />
            </div>
            <p className="text-gray-400 text-sm">
              Fresh, fast, and delicious meals delivered to your door.
            </p>
          </div>

          {/* Quick links */}
          <div>
            <h3 className="font-semibold mb-4">Quick Links</h3>
            <ul className="space-y-2 text-sm text-gray-400">
              <li><a href="/menu" className="hover:text-white transition-colors">Menu</a></li>
              <li><a href="/about" className="hover:text-white transition-colors">About Us</a></li>
              <li><a href="/about#visit-us" className="hover:text-white transition-colors">Visit Us</a></li>
              <li><a href="/careers" className="hover:text-white transition-colors">Careers</a></li>
            </ul>
          </div>

          {/* Support */}
          <div>
            <h3 className="font-semibold mb-4">Support</h3>
            <ul className="space-y-2 text-sm text-gray-400">
              <li><a href="/faq" className="hover:text-white transition-colors">FAQ</a></li>
              <li><a href="/shipping" className="hover:text-white transition-colors">Shipping Info</a></li>
              <li><a href="/returns" className="hover:text-white transition-colors">Returns</a></li>
              <li><a href="/privacy" className="hover:text-white transition-colors">Privacy Policy</a></li>
            </ul>
          </div>

          {/* Newsletter */}
          <div>
            <h3 className="font-semibold mb-4">Stay Updated</h3>
            <p className="text-sm text-gray-400 mb-3">
              Subscribe to our newsletter for deals and updates.
            </p>
            <div className="flex gap-2">
              <input
                type="email"
                placeholder="Your email"
                className="flex-1 px-3 py-2 rounded-lg bg-gray-800 border border-gray-700 text-white text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
              />
              <button className="px-4 py-2 bg-orange-500 text-white rounded-lg text-sm font-semibold hover:bg-orange-600 transition-colors">
                Subscribe
              </button>
            </div>
          </div>
        </div>

        {/* Copyright */}
        <div className="border-t border-gray-800 mt-8 pt-8 text-center text-sm text-gray-400">
          <p>&copy; {new Date().getFullYear()} Quick Bites. All rights reserved.</p>
        </div>
      </div>
    </footer>
  )
}

// ============================================
// Example 4: Mobile App Bar (Compact)
// ============================================

export const MobileAppBar = () => {
  return (
    <div className="md:hidden fixed top-0 left-0 right-0 z-50 bg-white dark:bg-[var(--card)] border-b border-gray-200 dark:border-[color:var(--border)] shadow-sm">
      <div className="flex items-center justify-between px-4 h-14">
        {/* Compact logo */}
        <Logo size="text-lg" iconSize="w-8 h-8" />
        
        {/* Mobile menu button */}
        <button 
          className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-[var(--surface)]"
          aria-label="Open menu"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
      </div>
    </div>
  )
}

// ============================================
// Example 5: Loading Screen with Logo
// ============================================

export const LoadingScreen = () => {
  return (
    <div className="fixed inset-0 bg-white dark:bg-[var(--bg)] flex items-center justify-center z-50">
      <div className="text-center">
        {/* Animated logo */}
        <div className="mb-6 animate-pulse">
          <Logo size="text-4xl" iconSize="w-16 h-16" />
        </div>
        
        {/* Loading spinner */}
        <div className="w-12 h-12 border-4 border-gray-200 dark:border-gray-700 border-t-[var(--accent)] rounded-full animate-spin mx-auto mb-4"></div>
        
        <p className="text-[var(--muted)] text-sm">Loading delicious menu...</p>
      </div>
    </div>
  )
}

// ============================================
// Example 6: 404 Page with Logo
// ============================================

export const NotFoundPage = () => {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-[var(--bg)] flex items-center justify-center px-4">
      <div className="text-center max-w-md">
        {/* Logo at top */}
        <div className="flex justify-center mb-8">
          <Logo size="text-3xl" iconSize="w-14 h-14" />
        </div>
        
        <h1 className="text-6xl font-bold text-[var(--text)] mb-4">404</h1>
        <h2 className="text-2xl font-semibold text-[var(--text)] mb-4">Page Not Found</h2>
        <p className="text-gray-600 dark:text-gray-400 mb-8">
          Oops! Looks like this page took a wrong turn. Let's get you back on track.
        </p>
        
        <div className="flex gap-4 justify-center">
          <a 
            href="/"
            className="px-6 py-3 bg-[var(--accent)] text-white rounded-lg font-semibold hover:opacity-90 transition-opacity"
          >
            Go Home
          </a>
          <a 
            href="/menu"
            className="px-6 py-3 bg-white dark:bg-[var(--card)] text-[var(--text)] rounded-lg font-semibold border border-gray-200 dark:border-[color:var(--border)] hover:bg-gray-50 dark:hover:bg-[var(--surface)] transition-colors"
          >
            Browse Menu
          </a>
        </div>
      </div>
    </div>
  )
}

// ============================================
// Example 7: Login Page with Branding
// ============================================

export const LoginPage = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-red-50 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        {/* Login card */}
        <div className="bg-white dark:bg-[var(--card)] rounded-2xl shadow-xl p-8">
          {/* Logo centered */}
          <div className="flex justify-center mb-8">
            <Logo size="text-3xl" iconSize="w-14 h-14" />
          </div>
          
          <h2 className="text-2xl font-bold text-center text-[var(--text)] mb-2">
            Welcome Back
          </h2>
          <p className="text-center text-gray-600 dark:text-gray-400 mb-8">
            Sign in to your Quick Bites account
          </p>
          
          {/* Form */}
          <form className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-[var(--text)] mb-2">
                Email Address
              </label>
              <input
                type="email"
                className="w-full px-4 py-3 rounded-lg border border-gray-200 dark:border-[color:var(--border)] bg-white dark:bg-[var(--bg)] text-[var(--text)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
                placeholder="your@email.com"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-[var(--text)] mb-2">
                Password
              </label>
              <input
                type="password"
                className="w-full px-4 py-3 rounded-lg border border-gray-200 dark:border-[color:var(--border)] bg-white dark:bg-[var(--bg)] text-[var(--text)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
                placeholder="••••••••"
              />
            </div>
            
            <div className="flex items-center justify-between text-sm">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" className="rounded" />
                <span className="text-gray-600 dark:text-gray-400">Remember me</span>
              </label>
              <a href="/forgot-password" className="text-[var(--accent)] hover:underline">
                Forgot password?
              </a>
            </div>
            
            <button
              type="submit"
              className="w-full py-3 bg-[var(--accent)] text-white rounded-lg font-semibold hover:opacity-90 transition-opacity"
            >
              Sign In
            </button>
          </form>
          
          <p className="text-center text-sm text-gray-600 dark:text-gray-400 mt-6">
            Don't have an account?{' '}
            <a href="/register" className="text-[var(--accent)] font-semibold hover:underline">
              Sign up
            </a>
          </p>
        </div>
      </div>
    </div>
  )
}

// ============================================
// Example 8: Email Header (HTML Email)
// ============================================

export const EmailHeaderHTML = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <style>
    body { margin: 0; padding: 0; font-family: 'Inter', 'Helvetica', sans-serif; }
    .email-header {
      background: linear-gradient(135deg, #ff6b35 0%, #f7931e 100%);
      padding: 30px 20px;
      text-align: center;
    }
    .logo-container {
      display: inline-flex;
      align-items: center;
      gap: 12px;
      background: white;
      padding: 12px 24px;
      border-radius: 12px;
      box-shadow: 0 4px 12px rgba(0,0,0,0.1);
    }
    .logo-img {
      width: 40px;
      height: 40px;
    }
    .brand-name {
      font-size: 24px;
      font-weight: bold;
      color: #1f2937;
      letter-spacing: 0.5px;
    }
  </style>
</head>
<body>
  <div class="email-header">
    <div class="logo-container">
      <img src="https://yourdomain.com/assets/logo-icon.svg" alt="Quick Bites Logo" class="logo-img">
      <span class="brand-name">Quick Bites</span>
    </div>
  </div>
  <!-- Rest of email content -->
</body>
</html>
`

// ============================================
// Export all examples
// ============================================

export default {
  BasicWebsiteHeader,
  HeroSection,
  FooterWithLogo,
  MobileAppBar,
  LoadingScreen,
  NotFoundPage,
  LoginPage,
  EmailHeaderHTML
}
