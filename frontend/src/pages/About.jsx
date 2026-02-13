import { Link } from 'react-router-dom'
import { Clock, Heart, ArrowRight, MapPin, Phone, Mail, CheckCircle2 } from 'lucide-react'
import Button from '@components/ui/Button'
import kitchenImage from '../assets/homepage/homepage.png'

const About = () => {
  const stats = [
    { number: '50K+', label: 'Happy Eaters' },
    { number: '15+', label: 'Awards Won' },
    { number: '30m', label: 'Avg Delivery' },
    { number: '4.9', label: 'App Rating' },
  ]

  const pillars = [
    {
      title: 'Precision Kitchens',
      desc: 'Line captains clock every fire; plating is timestamped before it leaves the pass.',
    },
    {
      title: 'Orchestrated Logistics',
      desc: 'Routed drivers with temperature-controlled totes keep hold-time under 12 minutes.',
    },
    {
      title: 'Responsible Sourcing',
      desc: 'Seasonal produce and proteins arrive direct from audited partners—not commodity brokers.',
    },
  ]

  const contactHighlights = [
    {
      icon: MapPin,
      title: 'Visit Us',
      details: ['123 Food Street', 'Gourmet District, NY 10012'],
      action: { label: 'Get Directions →', href: 'https://maps.google.com/?q=123+Food+Street+New+York+10012' },
    },
    {
      icon: Phone,
      title: 'Call Us',
      details: ['+1 (555) 123-4567', '+1 (555) 987-6543'],
      action: { label: 'Call Now →', href: 'tel:+15551234567' },
    },
    {
      icon: Mail,
      title: 'Email Us',
      details: ['hello@fastfood.com', 'support@fastfood.com'],
      action: { label: 'Send Email →', href: 'mailto:hello@fastfood.com' },
    },
    {
      icon: Clock,
      title: 'Open Hours',
      details: ['Mon-Sun: 10AM - 11PM', 'Happy Hour: 4PM - 7PM'],
      action: { label: 'View Menu →', href: '/menu' },
    },
  ]

  return (
    <div className="min-h-screen bg-white dark:bg-gray-900">
      {/* Hero */}
      <section className="relative py-20 lg:py-32 overflow-hidden">
        <div className="absolute inset-0 bg-warm-50 dark:bg-gray-800/40 -skew-y-3 origin-top-left" />
        <div className="container relative z-10">
          <div className="max-w-3xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 text-sm font-semibold mb-6">
              <Heart className="w-4 h-4" />
              Hospitality built on heart
            </div>
            <h1 className="text-5xl md:text-7xl font-bold mb-8 tracking-tight text-gray-900 dark:text-white font-display">
              Fast food, finally<br />done the right way.
            </h1>
            <p className="text-xl text-gray-600 dark:text-gray-300 mb-10 leading-relaxed max-w-2xl mx-auto">
              We obsess over mise en place, trace every ingredient back to its source, and choreograph deliveries so your table feels like front-row seating at a chef’s counter.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/menu">
                <Button size="lg" className="w-full sm:w-auto shadow-xl shadow-primary-500/20">
                  Explore the Menu
                </Button>
              </Link>
              <a
                href="https://maps.google.com/?q=123+Food+Street+New+York+10012"
                target="_blank"
                rel="noreferrer"
                className="w-full sm:w-auto inline-flex items-center justify-center rounded-full border border-gray-300 dark:border-gray-700 px-6 py-3 text-base font-semibold text-gray-900 dark:text-gray-100 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
              >
                Plan a Visit
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="border-y border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900">
        <div className="container">
          <div className="grid grid-cols-2 md:grid-cols-4 divide-x divide-gray-100 dark:divide-gray-800">
            {stats.map((stat) => (
              <div key={stat.label} className="py-10 text-center group">
                <div className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-1 font-display group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">
                  {stat.number}
                </div>
                <div className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-[0.3em]">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Story */}
      <section className="py-24 overflow-hidden">
        <div className="container">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div className="relative order-2 lg:order-1">
              <div className="absolute -inset-4 bg-gradient-to-tr from-primary-100 to-orange-100 dark:from-primary-900/20 dark:to-orange-900/20 rounded-3xl blur-2xl opacity-60" />
              <div className="relative rounded-2xl aspect-square overflow-hidden shadow-2xl">
                <img
                  src={kitchenImage}
                  alt="FastFood culinary studio"
                  className="w-full h-full object-cover"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-black/10 to-transparent" />
              </div>
            </div>
            <div className="order-1 lg:order-2">
              <p className="text-sm font-semibold tracking-[0.3em] uppercase text-primary-600 dark:text-primary-400 mb-4">Operational rigor</p>
              <h2 className="text-3xl md:text-4xl font-bold mb-6 text-gray-900 dark:text-white font-display">
                Discipline first, delivery second.
              </h2>
              <p className="text-lg text-gray-600 dark:text-gray-300 mb-8 leading-relaxed">
                Service is choreographed by culinary directors, not dashboards. Prep sprints, cook times, and dispatch windows are measured in seconds. Drivers sign the same hospitality pledge as our hosts so the experience stays polished from kitchen pass to doorstep.
              </p>
              <div className="space-y-6">
                {pillars.map((pillar) => (
                  <div key={pillar.title} className="flex gap-4">
                    <div className="w-12 h-12 rounded-xl bg-primary-50 dark:bg-primary-900/25 flex items-center justify-center text-primary-600 dark:text-primary-300">
                      <CheckCircle2 className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900 dark:text-white mb-1">
                        {pillar.title}
                      </h3>
                      <p className="text-gray-600 dark:text-gray-400 text-sm leading-relaxed">
                        {pillar.desc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Hospitality Section */}
      <section id="visit-us" className="py-24 bg-warm-50 dark:bg-gray-800/40 border-t border-b border-gray-100 dark:border-gray-800">
        <div className="container">
          <div className="max-w-2xl mx-auto text-center mb-12">
            <p className="text-sm font-semibold tracking-[0.3em] uppercase text-primary-600 dark:text-primary-400 mb-4">Visit. Call. Connect.</p>
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white font-display mb-4">
              A hospitality team that actually picks up.
            </h2>
            <p className="text-lg text-gray-600 dark:text-gray-300">
              Drop by our flagship kitchen, speak to a concierge, or reach the catering crew directly—it’s the same team that orchestrates every service.
            </p>
          </div>
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
            {contactHighlights.map((item) => (
              <div key={item.title} className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-700 p-6 shadow-lg/30 shadow-primary-500/5 flex flex-col">
                <div className="w-12 h-12 rounded-xl bg-primary-50 dark:bg-primary-900/30 flex items-center justify-center text-primary-600 dark:text-primary-300 mb-4">
                  <item.icon className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                  {item.title}
                </h3>
                <div className="space-y-1 mb-4 text-gray-600 dark:text-gray-300 text-sm">
                  {item.details.map((line) => (
                    <p key={line}>{line}</p>
                  ))}
                </div>
                <a
                  href={item.action.href}
                  className="mt-auto text-sm font-semibold text-primary-600 dark:text-primary-400 hover:underline"
                  target={item.action.href.startsWith('http') ? '_blank' : undefined}
                  rel={item.action.href.startsWith('http') ? 'noreferrer' : undefined}
                >
                  {item.action.label}
                </a>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-gray-900 text-white relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-primary-600/20 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
        <div className="container relative z-10 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-6 font-display">
            Ready when you are.
          </h2>
          <p className="text-gray-300 mb-8 max-w-xl mx-auto text-lg">
            Pre-order for tonight, schedule a tasting, or send late-night cravings our way—our kitchen is dialed in from brunch to last call.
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