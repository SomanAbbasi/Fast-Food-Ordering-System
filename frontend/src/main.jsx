import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Toaster } from 'react-hot-toast'
import App from './App'
import { AuthProvider } from '@contexts/AuthContext'
import { CartProvider } from '@contexts/CartContext'
import { ThemeProvider } from '@contexts/ThemeContext'
import './styles/globals.css'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Aggressive caching and retry strategy to prevent 429 errors
      retry: (failureCount, error) => {
        const status = error?.response?.status
        // Never retry 429 (rate limit) errors
        if (status === 429) return false
        // Retry other errors once
        return failureCount < 1
      },
      // Exponential backoff for retries
      retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 10000),
      refetchOnWindowFocus: false, // Disable refetch on window focus to prevent spam
      refetchOnReconnect: false, // Disable refetch on reconnect
      staleTime: 2 * 60 * 1000, // Consider data fresh for 2 minutes
      cacheTime: 10 * 60 * 1000, // Keep cached data for 10 minutes
    },
  },
})

// Disable StrictMode in development to prevent double API calls
// StrictMode intentionally double-invokes effects in dev mode to detect side effects
// This causes rate limiting issues since auth checks happen twice on mount
const AppWrapper = import.meta.env.DEV ? 
  ({ children }) => <>{children}</> : 
  React.StrictMode

ReactDOM.createRoot(document.getElementById('root')).render(
  <AppWrapper>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter
        future={{
          v7_startTransition: true,
          v7_relativeSplatPath: true,
        }}
      >
        <ThemeProvider>
          <AuthProvider>
            <CartProvider>
              <App />
              <Toaster
                position="top-right"
                toastOptions={{
                  duration: 3000,
                  style: {
                    background: 'var(--card)',
                    color: 'var(--text)',
                    border: '2px solid var(--border)',
                    borderRadius: '16px',
                    padding: '16px 20px',
                    fontSize: '15px',
                    fontWeight: '600',
                    boxShadow: '0 20px 60px -15px rgba(0, 0, 0, 0.4), 0 0 0 1px rgba(0, 0, 0, 0.05)',
                    backdropFilter: 'blur(16px)',
                    maxWidth: '400px',
                  },
                  success: {
                    duration: 3000,
                    style: {
                      background: 'linear-gradient(135deg, var(--card) 0%, var(--surface) 100%)',
                      border: '2px solid var(--accent)',
                      boxShadow: '0 20px 60px -15px var(--accent-glow), 0 0 0 1px var(--accent)',
                    },
                    iconTheme: {
                      primary: 'var(--accent)',
                      secondary: 'white',
                    },
                  },
                  error: {
                    duration: 4000,
                    style: {
                      background: 'linear-gradient(135deg, var(--card) 0%, var(--surface) 100%)',
                      border: '2px solid #ef4444',
                      boxShadow: '0 20px 60px -15px rgba(239, 68, 68, 0.5), 0 0 0 1px #ef4444',
                    },
                    iconTheme: {
                      primary: '#ef4444',
                      secondary: 'white',
                    },
                  },
                  loading: {
                    style: {
                      background: 'linear-gradient(135deg, var(--card) 0%, var(--surface) 100%)',
                      border: '2px solid var(--accent2)',
                      boxShadow: '0 20px 60px -15px rgba(255, 159, 59, 0.5)',
                    },
                    iconTheme: {
                      primary: 'var(--accent2)',
                      secondary: 'white',
                    },
                  },
                }}
              />
            </CartProvider>
          </AuthProvider>
        </ThemeProvider>
      </BrowserRouter>
    </QueryClientProvider>
  </AppWrapper>
)