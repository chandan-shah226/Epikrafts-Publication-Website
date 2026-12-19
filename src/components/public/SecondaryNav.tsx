'use client'

import Link from 'next/link'
import { Home, Star, Users, Grid, Info, Mail } from 'lucide-react'

const navItems = [
  { label: 'Home Page', href: '/', icon: Home },
  { label: "Top Picks for Children", href: '/top-picks/children', icon: Star },
  { label: 'Top Picks for Adults', href: '/top-picks/adults', icon: Users },
  { label: 'All Categories', href: '/categories', icon: Grid },
  { label: 'About Us', href: '/about', icon: Info },
  { label: 'Contact Us', href: '/contact', icon: Mail },
]

export default function SecondaryNav() {
  return (
    <nav className="bg-white border-b border-gray-100 shadow-sm" aria-label="Quick navigation">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex overflow-x-auto scrollbar-hide gap-0">
          {navItems.map((item, i) => {
            const Icon = item.icon
            return (
              <div key={item.href} className="flex items-center flex-shrink-0">
                <Link
                  href={item.href}
                  className="group flex flex-col items-center gap-1 px-4 py-3 text-xs font-medium text-gray-600 hover:text-black transition-colors duration-200"
                >
                  <Icon className="w-4 h-4 text-gray-400 group-hover:text-yellow-500 transition-colors duration-200" />
                  <span className="whitespace-nowrap">{item.label}</span>
                </Link>
                {i < navItems.length - 1 && (
                  <div className="w-px h-6 bg-gray-200 flex-shrink-0" />
                )}
              </div>
            )
          })}
        </div>
      </div>
    </nav>
  )
}

