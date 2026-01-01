import { Link } from 'react-router-dom'
import { Award, Users, Clock, Heart, ChefHat, ArrowRight } from 'lucide-react'
import Button from '@components/ui/Button'

const About = () => {
  const stats = [
    { number: '50K+', label: 'Happy Eaters' },
    { number: '15+', label: 'Awards Won' },
    { number: '30m', label: 'Fast Delivery' },
    { number: '4.9', label: 'App Rating' },
  ]

  const features = [
    {
      icon: ChefHat,
      title: 'Master Chefs',
      desc: 'Culinary experts crafting every meal with passion.',
    },
    {
      icon: Clock,
      title: '30-Min Promise',
      desc: 'Hot and fresh at your doorstep, guaranteed.',
    },
    {
      icon: Award,
      title: 'Top Quality',
      desc: 'Premium ingredients sourced from local farms.',
    },
  ]

  return (
    <div className="min-h-screen bg-white dark:bg-gray-900">
      {/* Modern Hero Section */}
      <section className="relative py-20 lg:py-32 overflow-hidden">
        <div className="absolute inset-0 bg-warm-50 dark:bg-gray-800/50 -skew-y-3 transform origin-top-left scale-110" />
        
        <div className="container relative z-10">
          <div className="max-w-3xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary-100 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 text-sm font-medium mb-6">
              <Heart className="w-4 h-4 fill-current" />
              <span>Made with love since 2020</span>
            </div>
            
            <h1 className="text-5xl md:text-7xl font-bold mb-8 tracking-tight text-gray-900 dark:text-white font-display">
              We don't just cook. <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-600 to-orange-500">
                We craft experiences.
              </span>
            </h1>
            
            <p className="text-xl text-gray-600 dark:text-gray-300 mb-10 leading-relaxed max-w-2xl mx-auto">
              FastFood isn't about shortcuts. It's about delivering gourmet quality at the speed of life. 
              Redefining what "fast food" means, one meal at a time.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/menu">
                <Button size="lg" className="w-full sm:w-auto shadow-xl shadow-primary-500/20">
                  View Our Menu
                </Button>
              </Link>
              <Link to="/contact">
                <Button variant="outline" size="lg" className="w-full sm:w-auto border-gray-300 dark:border-gray-700 hover:bg-gray-50 hover:text-gray-900 dark:hover:bg-gray-800 dark:hover:text-white">
                  Get in Touch
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Strip */}
      <section className="border-y border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900">
        <div className="container">
          <div className="grid grid-cols-2 md:grid-cols-4 divide-x divide-gray-100 dark:divide-gray-800">
            {stats.map((stat, index) => (
              <div key={index} className="py-8 text-center group hover:bg-warm-50/50 dark:hover:bg-gray-800/50 transition-colors">
                <div className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-1 font-display group-hover:scale-110 transition-transform duration-300">
                  {stat.number}
                </div>
                <div className="text-sm font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Split Feature Section */}
      <section className="py-24 overflow-hidden">
        <div className="container">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div className="relative order-2 lg:order-1">
              <div className="absolute -inset-4 bg-gradient-to-tr from-primary-100 to-orange-100 dark:from-primary-900/20 dark:to-orange-900/20 rounded-3xl blur-2xl opacity-60" />
              <div className="relative bg-gray-100 dark:bg-gray-800 rounded-2xl aspect-square overflow-hidden shadow-2xl">
                {/* Abstract representation of food/kitchen */}
                <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-800 dark:to-gray-700">
                  <ChefHat className="w-32 h-32 text-gray-300 dark:text-gray-600" />
                </div>
              </div>
            </div>
            
            <div className="order-1 lg:order-2">
              <h2 className="text-3xl md:text-4xl font-bold mb-6 text-gray-900 dark:text-white font-display">
                Quality without compromise.
              </h2>
              <p className="text-lg text-gray-600 dark:text-gray-300 mb-8 leading-relaxed">
                We started with a simple mission: to prove that fast food can be good food. 
                By partnering with local farms and hiring top-tier chefs, we've created a 
                menu that's as nutritious as it is delicious.
              </p>
              
              <div className="space-y-6">
                {features.map((feature, idx) => (
                  <div key={idx} className="flex gap-4">
                    <div className="w-12 h-12 rounded-xl bg-primary-50 dark:bg-primary-900/20 flex items-center justify-center flex-shrink-0 text-primary-600 dark:text-primary-400">
                      <feature.icon className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="font-bold text-gray-900 dark:text-white mb-1">
                        {feature.title}
                      </h3>
                      <p className="text-gray-600 dark:text-gray-400 text-sm">
                        {feature.desc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Minimal CTA */}
      <section className="py-20 bg-gray-900 text-white relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-primary-600/20 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
        <div className="container relative z-10 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-6 font-display">
            Hungry yet?
          </h2>
          <p className="text-gray-400 mb-8 max-w-xl mx-auto text-lg">
            Join thousands of happy customers and taste the difference today.
          </p>
          <Link to="/menu">
            <Button size="lg" className="bg-white text-gray-900 hover:bg-gray-100 border-0">
              Order Now <ArrowRight className="ml-2 w-4 h-4" />
            </Button>
          </Link>
        </div>
      </section>
    </div>
  )
}

export default About