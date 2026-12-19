'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { signOut } from 'next-auth/react'
import {
  BookOpen,
  LayoutDashboard,
  Library,
  Tag,
  Image as ImageIcon,
  Home,
  LogOut,
  Menu,
  X,
  ExternalLink,
} from 'lucide-react'

const navItems = [
  { label: 'Dashboard', href: '/admin', icon: LayoutDashboard },
  { label: 'Books', href: '/admin/books', icon: Library },
  { label: 'Categories', href: '/admin/categories', icon: Tag },
  { label: 'Carousel', href: '/admin/carousel', icon: ImageIcon },
  { label: 'Homepage', href: '/admin/homepage', icon: Home },
]

interface SidebarContentProps {
  pathname: string
  onNavigate?: () => void
}

function SidebarContent({ pathname, onNavigate }: SidebarContentProps) {
  const isActive = (href: string) => {
    if (href === '/admin') return pathname === '/admin'
    return pathname.startsWith(href)
  }

  return (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="px-5 py-5 border-b border-gray-800">
        <Link href="/admin" className="flex items-center gap-2.5 group" onClick={onNavigate}>
          <div className="w-8 h-8 bg-yellow-400 rounded-lg flex items-center justify-center">
            <BookOpen className="w-4 h-4 text-black" />
          </div>
          <div className="leading-none">
            <span
              className="block text-sm font-black text-white"
              style={{ fontFamily: 'Poppins, sans-serif' }}
            >
              EpiKrafts
            </span>
            <span className="block text-[9px] font-medium tracking-widest text-gray-500 uppercase">
              Admin Panel
            </span>
          </div>
        </Link>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 overflow-y-auto">
        <ul className="space-y-0.5">
          {navItems.map((item) => {
            const Icon = item.icon
            const active = isActive(item.href)
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={onNavigate}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    active
                      ? 'bg-yellow-400 text-black'
                      : 'text-gray-400 hover:bg-gray-800 hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4 flex-shrink-0" />
                  {item.label}
                </Link>
              </li>
            )
          })}
        </ul>

        <div className="mt-6 pt-4 border-t border-gray-800">
          <p className="text-xs font-semibold text-gray-600 uppercase tracking-wider px-3 mb-2">
            Public Site
          </p>
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-gray-500 hover:bg-gray-800 hover:text-white transition-colors"
          >
            <ExternalLink className="w-4 h-4 flex-shrink-0" />
            View Website
          </a>
        </div>
      </nav>

      {/* Sign Out */}
      <div className="px-3 py-4 border-t border-gray-800">
        <button
          onClick={() => signOut({ callbackUrl: '/admin/login' })}
          className="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm font-medium text-gray-500 hover:bg-gray-800 hover:text-red-400 transition-colors"
        >
          <LogOut className="w-4 h-4 flex-shrink-0" />
          Sign Out
        </button>
      </div>
    </div>
  )
}

export default function AdminSidebar() {
  const pathname = usePathname()
  const [isMobileOpen, setIsMobileOpen] = useState(false)

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex flex-col w-56 bg-gray-950 border-r border-gray-800 h-screen sticky top-0 flex-shrink-0">
        <SidebarContent pathname={pathname} />
      </aside>

      {/* Mobile Header */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-40 bg-gray-950 border-b border-gray-800 px-4 py-3 flex items-center justify-between">
        <Link href="/admin" className="flex items-center gap-2">
          <div className="w-7 h-7 bg-yellow-400 rounded-lg flex items-center justify-center">
            <BookOpen className="w-3.5 h-3.5 text-black" />
          </div>
          <span
            className="text-sm font-black text-white"
            style={{ fontFamily: 'Poppins, sans-serif' }}
          >
            EpiKrafts Admin
          </span>
        </Link>
        <button
          onClick={() => setIsMobileOpen(!isMobileOpen)}
          className="text-gray-400 hover:text-white"
          aria-label="Toggle admin menu"
        >
          {isMobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {isMobileOpen && (
        <>
          <div
            className="lg:hidden fixed inset-0 z-30 bg-black/60"
            onClick={() => setIsMobileOpen(false)}
          />
          <div className="lg:hidden fixed top-0 left-0 bottom-0 z-40 w-56 bg-gray-950 border-r border-gray-800">
            <SidebarContent pathname={pathname} onNavigate={() => setIsMobileOpen(false)} />
          </div>
        </>
      )}
    </>
  )
}
