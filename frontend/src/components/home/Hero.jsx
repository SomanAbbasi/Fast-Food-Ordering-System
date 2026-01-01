import { Link } from 'react-router-dom'
import { Play, Star, ArrowRight } from 'lucide-react'
import Button from '@components/ui/Button'

const Hero = () => {
  return (
    <section className="relative min-h-[85vh] flex items-center bg-warm-50 dark:bg-[var(--bg)] overflow-hidden pt-20 lg:pt-0">
      {/* Abstract Background Shapes */}
      <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-gradient-to-bl from-primary-100/40 to-transparent rounded-full blur-3xl -translate-y-1/2 translate-x-1/3 pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-gradient-to-tr from-brandYellow-100/40 to-transparent rounded-full blur-3xl translate-y-1/3 -translate-x-1/4 pointer-events-none" />
      
      <div className="container relative z-10">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-20 items-center">
          {/* Left Content */}
          <div className="text-center lg:text-left space-y-8 animate-fade-in">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white dark:bg-[var(--card)] shadow-sm border border-primary-100 dark:border-[color:var(--border)] mb-4">
              <span className="flex h-2 w-2 rounded-full bg-primary-500 animate-pulse"></span>
              <span className="text-sm font-medium text-gray-600 dark:text-[var(--muted)]">#1 Fast Food Chain in Town</span>
            </div>

            <h1 className="text-5xl lg:text-7xl font-bold leading-[1.1] font-display tracking-tight text-gray-900 dark:text-[var(--text)]">
              Taste the <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-500 to-brandYellow-500">Extraordinary</span>
            </h1>
            
            <p className="text-xl text-gray-600 dark:text-[var(--muted)] max-w-xl mx-auto lg:mx-0 leading-relaxed">
              Experience the crunch, the flavor, and the joy. Freshly prepared, delivered hot, and made just for you.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start pt-4">
              <Link to="/menu">
                <Button size="lg" className="w-full sm:w-auto btn-primary h-14 px-8 text-lg shadow-xl shadow-primary-500/20">
                  Order Now <ArrowRight className="ml-2 w-5 h-5" />
                </Button>
              </Link>
              <button className="flex items-center justify-center space-x-2 px-8 py-4 rounded-full bg-white dark:bg-[var(--card)] text-gray-700 dark:text-[var(--text)] font-medium shadow-lg hover:shadow-xl transition-all hover:-translate-y-0.5 border border-gray-100 dark:border-[color:var(--border)]">
                <div className="w-8 h-8 rounded-full bg-primary-50 dark:bg-[var(--surface)] flex items-center justify-center text-primary-600">
                    <Play size={14} fill="currentColor" />
                </div>
                <span>Watch Video</span>
              </button>
            </div>
          </div>

          {/* Right Content - Hero Image */}
          <div className="relative lg:h-[700px] flex items-center justify-center perspective-1000">
            {/* Main Image Container */}
            <div className="relative w-full max-w-[600px] aspect-square animate-float">
                <div className="absolute inset-0 bg-gradient-to-tr from-primary-500 to-brandYellow-500 rounded-full opacity-10 blur-3xl"></div>
                <img 
                    src="https://images.unsplash.com/photo-1561758033-d89a9ad46330?auto=format&fit=crop&w=1000&q=80" 
                    alt="Delicious Burger" 
                    className="relative w-full h-full object-contain drop-shadow-2xl z-10 hover:scale-105 transition-transform duration-500"
                />
                
                {/* Floating Cards */}
                <div className="absolute top-20 -right-4 bg-white dark:bg-[var(--card)] p-4 rounded-2xl shadow-xl animate-bounce-slow z-20 max-w-[180px] border border-transparent dark:border-[color:var(--border)]">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="w-10 h-10 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center text-2xl">🥬</div>
                        <div>
                            <p className="text-xs text-gray-500 dark:text-[var(--muted)]">Fresh</p>
                            <p className="font-bold text-sm text-gray-900 dark:text-[var(--text)]">100% Organic</p>
                        </div>
                    </div>
                </div>

                <div className="absolute bottom-20 -left-8 bg-white dark:bg-[var(--card)] p-4 rounded-2xl shadow-xl animate-bounce-slow z-20 max-w-[180px] animation-delay-2000 border border-transparent dark:border-[color:var(--border)]">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="w-10 h-10 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center text-2xl">🔥</div>
                        <div>
                            <p className="text-xs text-gray-500 dark:text-[var(--muted)]">Hot</p>
                            <p className="font-bold text-sm text-gray-900 dark:text-[var(--text)]">Spicy & Hot</p>
                        </div>
                    </div>
                </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default Hero