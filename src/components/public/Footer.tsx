import Link from 'next/link'
import { BookOpen, Mail, ExternalLink } from 'lucide-react'

const footerLinks = {
  Explore: [
    { label: 'All Books', href: '/categories' },
    { label: "Children's Books", href: '/top-picks/children' },
    { label: 'Adult Puzzles', href: '/top-picks/adults' },
    { label: 'All Categories', href: '/categories' },
  ],
  Company: [
    { label: 'About Us', href: '/about' },
    { label: 'Contact', href: '/contact' },
  ],
}

export default function Footer() {
  const year = new Date().getFullYear()

  return (
    <footer className="bg-black text-white mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 mb-12">
          {/* Brand */}
          <div className="md:col-span-2">
            <Link href="/" className="inline-flex items-center gap-2.5 mb-4 group">
              <div className="w-9 h-9 bg-yellow-400 rounded-lg flex items-center justify-center group-hover:bg-yellow-300 transition-colors">
                <BookOpen className="w-5 h-5 text-black" />
              </div>
              <div className="leading-none">
                <span className="block text-base font-black tracking-tight text-white" style={{ fontFamily: 'Poppins, sans-serif' }}>
                  EpiKrafts
                </span>
                <span className="block text-[10px] font-medium tracking-widest text-gray-400 uppercase">
                  Publications
                </span>
              </div>
            </Link>
            <p className="text-gray-400 text-sm leading-relaxed max-w-sm mb-5">
              An independent publishing house crafting books that encourage curiosity, creativity, 
              discovery and enjoyable learning — for children and adults alike.
            </p>
            <div className="flex items-center gap-2 text-gray-400 text-sm">
              <Mail className="w-4 h-4 text-yellow-400" />
              <span>All books available on Amazon</span>
            </div>
          </div>

          {/* Links */}
          {Object.entries(footerLinks).map(([section, links]) => (
            <div key={section}>
              <h3 className="text-xs font-bold tracking-widest uppercase text-gray-400 mb-4">
                {section}
              </h3>
              <ul className="space-y-2.5">
                {links.map((link) => (
                  <li key={`${link.label}-${link.href}`}>
                    <Link
                      href={link.href}
                      className="text-gray-300 text-sm hover:text-yellow-400 transition-colors duration-200"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom bar */}
        <div className="border-t border-gray-800 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-gray-500 text-xs text-center sm:text-left">
            © {year} EpiKrafts Publications. All rights reserved.
          </p>
          <p className="text-gray-600 text-xs flex items-center gap-1">
            All purchases redirect to{' '}
            <ExternalLink className="w-3 h-3 inline text-yellow-500" />
            Amazon
          </p>
        </div>
      </div>
    </footer>
  )
}

