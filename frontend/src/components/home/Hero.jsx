import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import Button from '@components/ui/Button'
import heroImage from '../../assets/homepage/heroimage.jpg'

/**
 * Hero Component - Main landing section for Quick Bites
 * 
 * Layout: Two-column responsive design
 * - Left: Headline with gradient accent + subtitle + CTA button
 * - Right: Cinematic hero image with soft glow effect
 * 
 * Design philosophy:
 * - Minimal and premium - no clutter
 * - Large spacing and bold typography for impact
 * - Dark mode optimized to complement dark hero image
 */
const Hero = () => {
  return (
    <section className="relative min-h-[85dvh] sm:min-h-screen flex items-center bg-[var(--bg)] overflow-hidden">
      <div className="absolute top-0 right-0 w-[min(600px,100vw)] h-[min(600px,80vh)] bg-gradient-to-bl from-orange-500/10 to-transparent rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[min(500px,90vw)] h-[min(500px,70vh)] bg-gradient-to-tr from-red-500/10 to-transparent rounded-full blur-3xl pointer-events-none" />

      <div className="container relative z-10 py-10 sm:py-12 md:py-16">
        <div className="grid lg:grid-cols-2 gap-8 sm:gap-12 lg:gap-20 items-center">
          <div className="text-center lg:text-left space-y-6 sm:space-y-8 md:space-y-10 order-2 lg:order-1">
            <h1 className="text-4xl xs:text-5xl sm:text-6xl lg:text-7xl font-bold leading-[1.1] font-display tracking-tight text-[var(--text)] text-balance">
              Taste the <br className="hidden xs:block" />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-600 via-orange-500 to-yellow-500">
                Extraordinary
              </span>
            </h1>

            <p className="text-base sm:text-lg md:text-xl text-[var(--muted)] max-w-xl mx-auto lg:mx-0 leading-relaxed">
              Fresh ingredients. Bold flavors. Delivered fast to your door.
            </p>

            <div className="flex justify-center lg:justify-start pt-2 sm:pt-4">
              <Link to="/menu" className="w-full xs:w-auto">
                <Button
                  size="lg"
                  className="w-full xs:w-auto bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-700 hover:to-red-700 text-white font-bold h-14 sm:h-16 px-8 sm:px-10 text-base sm:text-lg shadow-xl shadow-orange-500/30 hover:shadow-2xl hover:shadow-orange-500/40 transition-all duration-300 hover:-translate-y-1 rounded-full"
                >
                  Order Now <ArrowRight className="ml-2 w-5 h-5" />
                </Button>
              </Link>
            </div>
          </div>

          <div className="relative flex items-center justify-center lg:justify-end order-1 lg:order-2">
            <div className="relative w-full max-w-[min(650px,100%)]">
              {/* Soft glow effect behind image for depth */}
              <div className="absolute inset-0 bg-gradient-to-tr from-orange-500/20 via-red-500/20 to-yellow-500/20 rounded-3xl blur-3xl" />
              
              {/* Hero Image Container - Maintains aspect ratio, rounded corners, shadow */}
              <div className="relative rounded-3xl overflow-hidden shadow-2xl dark:shadow-orange-500/10">
                <img
                  src={heroImage}
                  alt="Delicious Quick Bites Food"
                  width={650}
                  height={488}
                  loading="eager"
                  decoding="sync"
                  fetchpriority="high"
                  className="w-full h-auto object-cover"
                />
                {/* Subtle overlay for better visual hierarchy in dark mode */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/10 to-transparent pointer-events-none" />
              </div>
            </div>
          </div>

        </div>
      </div>
    </section>
  )
}

export default Hero