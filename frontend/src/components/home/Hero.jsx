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
    <section className="relative min-h-screen flex items-center bg-gray-50 dark:bg-[#0a0a0a] overflow-hidden">
      {/* Subtle ambient light effects - adds depth without clutter */}
      <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-gradient-to-bl from-orange-500/10 to-transparent rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-gradient-to-tr from-red-500/10 to-transparent rounded-full blur-3xl pointer-events-none" />
      
      <div className="container relative z-10 px-4 md:px-6 lg:px-8">
        {/* Two-column grid: stacks on mobile, side-by-side on large screens */}
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-20 items-center">
          
          {/* LEFT COLUMN - Text Content */}
          <div className="text-center lg:text-left space-y-10">
            {/* Main Headline - Large, bold, with gradient accent */}
            <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold leading-[1.1] font-display tracking-tight text-gray-900 dark:text-white">
              Taste the <br />
              {/* "Extraordinary" highlighted with warm gradient (red → orange → yellow) */}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-600 via-orange-500 to-yellow-500">
                Extraordinary
              </span>
            </h1>
            
            {/* Subtitle - Premium, concise messaging */}
            <p className="text-lg md:text-xl text-gray-600 dark:text-gray-400 max-w-xl mx-auto lg:mx-0 leading-relaxed">
              Fresh ingredients. Bold flavors. Delivered fast to your door.
            </p>

            {/* Single CTA Button - Primary action only */}
            <div className="flex justify-center lg:justify-start pt-4">
              <Link to="/menu">
                <Button 
                  size="lg" 
                  className="bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-700 hover:to-red-700 text-white font-bold h-16 px-10 text-lg shadow-xl shadow-orange-500/30 hover:shadow-2xl hover:shadow-orange-500/40 transition-all duration-300 hover:-translate-y-1 rounded-full"
                >
                  Order Now <ArrowRight className="ml-2 w-5 h-5" />
                </Button>
              </Link>
            </div>
          </div>

          {/* RIGHT COLUMN - Hero Image */}
          <div className="relative flex items-center justify-center lg:justify-end">
            <div className="relative w-full max-w-[650px]">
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