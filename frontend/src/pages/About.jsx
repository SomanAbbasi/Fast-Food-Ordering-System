import React from 'react'
import {
  ChefHat,
  Clock,
  MapPin,
  Award,
  Users,
  ArrowRight,
  Heart,
  Utensils,
  Phone,
  Mail,
  Star,
  CheckCircle2,
  Sparkles,
  Leaf,
  Flame,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import Button from '@components/ui/Button'
import kitchenImage from '../assets/homepage/homepage.png'

const STATS = [
  { label: 'Happy Customers', value: '50k+', icon: Users },
  { label: 'Years of Craft', value: '15+', icon: Clock },
  { label: 'Signature Dishes', value: '80+', icon: Utensils },
  { label: 'Average Rating', value: '4.9', icon: Star },
]

const PILLARS = [
  {
    title: 'Fresh Ingredients',
    desc: 'Daily sourced produce from trusted local farmers and premium suppliers.',
    icon: Leaf,
    accent: 'from-emerald-500/20 to-emerald-600/5',
    iconColor: 'text-emerald-600 dark:text-emerald-400',
  },
  {
    title: 'Master Chefs',
    desc: 'Culinary experts who bring fine-dining technique to every plate.',
    icon: ChefHat,
    accent: 'from-amber-500/20 to-amber-600/5',
    iconColor: 'text-amber-600 dark:text-amber-400',
  },
  {
    title: 'Sustainable Choice',
    desc: 'Eco-friendly packaging and responsible sourcing for a better planet.',
    icon: Award,
    accent: 'from-sky-500/20 to-sky-600/5',
    iconColor: 'text-sky-600 dark:text-sky-400',
  },
]

const HOURS = [
  { day: 'Mon – Fri', time: '10:00 AM – 10:00 PM' },
  { day: 'Saturday', time: '11:00 AM – 11:00 PM' },
  { day: 'Sunday', time: '11:00 AM – 9:00 PM' },
]

const About = () => {
  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)] selection:bg-[var(--accent)] selection:text-white pb-24">
      {/* ── Hero ── */}
      <section className="relative overflow-hidden border-b border-[color:var(--border)]">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute -top-32 right-0 w-[520px] h-[520px] rounded-full bg-gradient-to-bl from-[var(--accent)]/10 via-orange-500/5 to-transparent blur-3xl" />
          <div className="absolute -bottom-24 left-0 w-[400px] h-[400px] rounded-full bg-gradient-to-tr from-[var(--accent2)]/10 to-transparent blur-3xl" />
          <div
            className="absolute inset-0 opacity-[0.35] dark:opacity-[0.12]"
            style={{
              backgroundImage:
                'radial-gradient(circle at 1px 1px, var(--border) 1px, transparent 0)',
              backgroundSize: '32px 32px',
            }}
          />
        </div>

        <div className="container relative z-10 px-4 md:px-6 pt-24 sm:pt-28 pb-16 sm:pb-20 lg:pt-36 lg:pb-24">
          <div className="grid lg:grid-cols-2 gap-14 lg:gap-20 items-center">
            <div className="text-center lg:text-left space-y-8">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[var(--card)] border border-[color:var(--border)] text-[var(--accent)] text-xs font-bold tracking-[0.2em] uppercase shadow-sm">
                <Sparkles size={14} />
                <span>Since 2024</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl xl:text-7xl font-bold leading-[1.08] tracking-tight font-display text-balance">
                Redefining{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-[var(--accent)] via-orange-500 to-[var(--accent2)]">
                  Fast Food
                </span>{' '}
                with culinary excellence
              </h1>

              <p className="text-lg md:text-xl text-[var(--muted)] max-w-xl mx-auto lg:mx-0 leading-relaxed">
                We believe fast food doesn&apos;t have to mean compromised quality.
                Gourmet flavors, premium ingredients, and lightning-fast service —
                crafted for the modern food lover.
              </p>

              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-2">
                <Link to="/menu">
                  <Button
                    size="lg"
                    className="bg-gradient-to-r from-[var(--accent)] to-[var(--accent2)] hover:opacity-95 shadow-lg shadow-[var(--accent-glow)] px-8"
                  >
                    Explore Menu
                    <ArrowRight size={18} className="ml-2" />
                  </Button>
                </Link>
                <a href="#visit">
                  <Button variant="outline" size="lg" className="px-8">
                    Visit Us
                  </Button>
                </a>
              </div>
            </div>

            <div className="relative mx-auto w-full max-w-lg lg:max-w-none">
              <div className="absolute -inset-4 rounded-[2rem] bg-gradient-to-tr from-[var(--accent)]/20 via-orange-500/10 to-[var(--accent2)]/20 blur-2xl" />
              <div className="relative rounded-[1.75rem] overflow-hidden border border-[color:var(--border)] shadow-2xl shadow-black/10 dark:shadow-black/40 aspect-[4/5] sm:aspect-[5/6]">
                <img
                  src={kitchenImage}
                  alt="Quick Bites kitchen"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-black/10 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-6 sm:p-8">
                  <div className="flex items-center gap-3 rounded-2xl bg-white/90 dark:bg-[var(--card)]/90 backdrop-blur-md border border-white/20 dark:border-[color:var(--border)] px-5 py-4 shadow-xl">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--accent)]/10 text-[var(--accent)]">
                      <Flame size={22} />
                    </div>
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
                        Our Promise
                      </p>
                      <p className="text-sm sm:text-base font-bold text-gray-900 dark:text-[var(--text)]">
                        Made fresh. Served fast. Always premium.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Stats ── */}
      <section className="container px-4 md:px-6 -mt-8 relative z-20">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {STATS.map((stat) => (
            <div
              key={stat.label}
              className="group rounded-2xl bg-[var(--card)] border border-[color:var(--border)] p-5 sm:p-6 text-center shadow-sm hover:shadow-md hover:border-[var(--accent)]/30 transition-all duration-300"
            >
              <div className="inline-flex p-3 rounded-xl bg-[var(--surface)] text-[var(--accent)] mb-3 group-hover:scale-105 transition-transform">
                <stat.icon size={22} />
              </div>
              <p className="text-2xl sm:text-3xl font-bold text-[var(--text)] mb-0.5">
                {stat.value}
              </p>
              <p className="text-[10px] sm:text-xs text-[var(--muted)] font-semibold uppercase tracking-wider">
                {stat.label}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Philosophy ── */}
      <section className="py-20 lg:py-28">
        <div className="container px-4 md:px-6">
          <div className="max-w-2xl mx-auto text-center mb-14 lg:mb-16">
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-[var(--accent)] mb-4">
              Our Philosophy
            </p>
            <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold font-display leading-tight text-balance">
              Not just food — it&apos;s an{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[var(--accent)] to-[var(--accent2)]">
                experience
              </span>
            </h2>
            <p className="mt-5 text-lg text-[var(--muted)] leading-relaxed">
              Source the finest ingredients, hire passionate chefs, and serve every
              order with care. Fast never means rushed.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-5 lg:gap-6">
            {PILLARS.map((item) => (
              <article
                key={item.title}
                className="relative overflow-hidden rounded-2xl border border-[color:var(--border)] bg-[var(--card)] p-7 lg:p-8 shadow-sm hover:shadow-lg transition-all duration-300 hover:-translate-y-1"
              >
                <div
                  className={`absolute inset-0 bg-gradient-to-br ${item.accent} pointer-events-none`}
                />
                <div className="relative">
                  <div
                    className={`inline-flex p-3 rounded-xl bg-[var(--surface)] ${item.iconColor} mb-5`}
                  >
                    <item.icon size={22} />
                  </div>
                  <h3 className="text-xl font-bold mb-2">{item.title}</h3>
                  <p className="text-[var(--muted)] text-sm leading-relaxed">{item.desc}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ── Story strip ── */}
      <section className="py-16 lg:py-20 bg-[var(--surface)]/60 border-y border-[color:var(--border)]">
        <div className="container px-4 md:px-6">
          <div className="grid lg:grid-cols-2 gap-10 lg:gap-16 items-center">
            <div className="space-y-6">
              <h2 className="text-3xl md:text-4xl font-bold font-display leading-tight">
                Built for people who{' '}
                <span className="text-[var(--accent)]">love great food</span>
              </h2>
              <p className="text-[var(--muted)] text-lg leading-relaxed">
                Quick Bites started with a simple idea: elevate everyday fast food
                without slowing you down. Every recipe is tested, every ingredient
                is chosen with intention, and every order leaves our kitchen with pride.
              </p>
              <ul className="space-y-4">
                {[
                  'Chef-crafted recipes, not assembly-line meals',
                  'Open kitchen standards — quality you can taste',
                  'Delivery and dine-in, always at peak freshness',
                ].map((line) => (
                  <li key={line} className="flex items-start gap-3">
                    <CheckCircle2
                      size={20}
                      className="shrink-0 mt-0.5 text-[var(--accent)]"
                    />
                    <span className="text-[var(--text)]">{line}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="grid grid-cols-2 gap-4">
              {[
                { icon: Heart, label: 'Made with love', sub: 'Every single order' },
                { icon: Clock, label: 'Under 30 min', sub: 'Average delivery' },
                { icon: Star, label: '4.9 / 5 stars', sub: 'Customer rated' },
                { icon: ChefHat, label: 'Expert team', sub: 'Trained chefs' },
              ].map((card) => (
                <div
                  key={card.label}
                  className="rounded-2xl bg-[var(--card)] border border-[color:var(--border)] p-5 shadow-sm"
                >
                  <card.icon size={22} className="text-[var(--accent)] mb-3" />
                  <p className="font-bold text-sm sm:text-base">{card.label}</p>
                  <p className="text-xs text-[var(--muted)] mt-1">{card.sub}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── Visit & hours ── */}
      <section id="visit" className="py-20 lg:py-28">
        <div className="container px-4 md:px-6">
          <div className="rounded-3xl border border-[color:var(--border)] bg-[var(--card)] overflow-hidden shadow-sm">
            <div className="grid lg:grid-cols-5">
              <div className="lg:col-span-3 p-8 md:p-10 lg:p-12 relative">
                <div className="absolute top-0 right-0 w-48 h-48 bg-[var(--accent)]/5 rounded-full blur-3xl pointer-events-none" />
                <p className="text-sm font-bold uppercase tracking-[0.2em] text-[var(--accent)] mb-3">
                  Visit Us
                </p>
                <h3 className="text-2xl md:text-3xl font-bold font-display mb-4">
                  Come taste the difference
                </h3>
                <p className="text-[var(--muted)] mb-8 max-w-md leading-relaxed">
                  We love meeting our guests. Drop by the kitchen, say hello, and
                  experience Quick Bites in person.
                </p>

                <div className="space-y-5">
                  {[
                    {
                      icon: MapPin,
                      title: 'Location',
                      detail: '123 Gourmet Avenue, Food District, NY',
                    },
                    { icon: Phone, title: 'Call Us', detail: '+1 (555) 123-4567' },
                    { icon: Mail, title: 'Email', detail: 'hello@quickbites.com' },
                  ].map((row) => (
                    <div key={row.title} className="flex items-start gap-4 group">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--surface)] text-[var(--accent)] group-hover:bg-[var(--accent)] group-hover:text-white transition-colors">
                        <row.icon size={18} />
                      </div>
                      <div>
                        <p className="font-semibold text-sm">{row.title}</p>
                        <p className="text-sm text-[var(--muted)]">{row.detail}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-2 bg-[var(--surface)]/80 border-t lg:border-t-0 lg:border-l border-[color:var(--border)] p-8 md:p-10 lg:p-12 flex flex-col justify-center">
                <div className="flex items-center gap-2 mb-6">
                  <Clock size={20} className="text-[var(--accent)]" />
                  <h4 className="text-lg font-bold">Opening Hours</h4>
                </div>
                <ul className="space-y-4">
                  {HOURS.map((row) => (
                    <li
                      key={row.day}
                      className="flex justify-between items-center gap-4 border-b border-[color:var(--border)] pb-4 last:border-0 last:pb-0"
                    >
                      <span className="text-[var(--muted)] text-sm">{row.day}</span>
                      <span className="text-sm font-semibold bg-[var(--card)] px-3 py-1.5 rounded-lg border border-[color:var(--border)] whitespace-nowrap">
                        {row.time}
                      </span>
                    </li>
                  ))}
                </ul>
                <Link to="/menu" className="mt-8 block">
                  <Button className="w-full">Order Now</Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

export default About
