
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

/**
 * Vite Configuration
 * 
 * Features:
 * - Path aliases for cleaner imports
 * - Development server with proxy to backend API
 * - Production build optimizations
 * - Automatic environment variable loading
 * 
 * @see https://vitejs.dev/config/
 */
export default defineConfig(({ mode }) => {
  // Load environment variables based on mode (development / production)
  const env = loadEnv(mode, process.cwd(), '')
  
  // Determine the backend API URL based on mode
  const apiUrl = mode === 'production'
    ? env.VITE_API_PROXY_TARGET || env.VITE_API_URL_PRODUCTION
    : env.VITE_API_PROXY_TARGET || env.VITE_API_URL_LOCAL || 'http://localhost:5000'

  if (!apiUrl && mode === 'production') {
    console.warn('VITE_API_PROXY_TARGET or VITE_API_URL_PRODUCTION not set — dev proxy disabled')
  }

  return {
    plugins: [
      react(),
      {
        name: 'html-site-url',
        transformIndexHtml(html) {
          const siteUrl = (env.VITE_SITE_URL || 'http://localhost:5173').replace(/\/$/, '')
          return html.replaceAll('__SITE_URL__', siteUrl)
        },
      },
    ],
    
    // Path aliases for cleaner imports
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
        '@components': path.resolve(__dirname, './src/components'),
        '@pages': path.resolve(__dirname, './src/pages'),
        '@hooks': path.resolve(__dirname, './src/hooks'),
        '@services': path.resolve(__dirname, './src/services'),
        '@utils': path.resolve(__dirname, './src/utils'),
        '@contexts': path.resolve(__dirname, './src/contexts'),
        '@styles': path.resolve(__dirname, './src/styles'),
        '@config': path.resolve(__dirname, './src/config'),
      },
    },
    
    // Development server configuration
    server: {
      port: 5173,
      proxy: apiUrl ? {
        '/api': {
          target: apiUrl,
          changeOrigin: true,
          secure: false,
        },
        '/uploads': {
          target: apiUrl,
          changeOrigin: true,
          secure: false,
        },
      } : undefined,
    },
    
    // Production build configuration
    build: {
      outDir: 'dist',
      sourcemap: true, // Enable source maps for debugging
      // Inline small assets (< 8KB) as base64 to save HTTP requests
      assetsInlineLimit: 8192,
      rollupOptions: {
        output: {
          // Code splitting for better performance
          manualChunks: {
            vendor: ['react', 'react-dom', 'react-router-dom'],
            ui: ['lucide-react', 'react-hot-toast'],
          },
          // Use content hashes for long-term caching
          assetFileNames: (assetInfo) => {
            // Put images in their own directory with content hashes
            if (/\.(png|jpe?g|gif|svg|webp|avif)$/i.test(assetInfo.name)) {
              return 'assets/images/[name]-[hash][extname]'
            }
            return 'assets/[name]-[hash][extname]'
          },
        },
      },
    },
  }
})