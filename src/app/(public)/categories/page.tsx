import { prisma } from '@/lib/prisma'
import Link from 'next/link'
import Image from 'next/image'
import { ArrowRight } from 'lucide-react'
import type { Metadata } from 'next'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'All Categories',
  description: 'Browse all EpiKrafts publication categories — children\'s activities, adult puzzles, geography, seasonal and educational books.',
}

export default async function CategoriesPage() {
  const categories = await prisma.category.findMany({
    where: { enabled: true },
    orderBy: { order: 'asc' },
    include: {
      _count: { select: { books: { where: { published: true } } } },
    },
  }).catch(() => [])

  return (
    <div className="min-h-screen bg-white">
      {/* Page Header */}
      <div className="bg-black text-white py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <span className="text-yellow-400 text-xs font-bold tracking-widest uppercase mb-3 block">
            Browse
          </span>
          <h1
            className="text-3xl sm:text-5xl font-black"
            style={{ fontFamily: 'Poppins, sans-serif' }}
          >
            All Categories
          </h1>
          <p className="mt-3 text-gray-400 text-base max-w-lg mx-auto">
            Explore our full range of publications for all ages and interests.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        {categories.length === 0 ? (
          <div className="text-center py-24 text-gray-400">
            <p>Categories coming soon.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                href={`/categories/${cat.slug}`}
                className="group relative overflow-hidden rounded-2xl bg-gray-900 aspect-video flex items-end hover:shadow-2xl transition-all duration-300 hover:-translate-y-1"
              >
                {cat.image && (
                  <Image
                    src={cat.image}
                    alt={cat.name}
                    fill
                    className="object-cover opacity-50 group-hover:opacity-60 transition-opacity duration-300 group-hover:scale-105 transition-transform"
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    unoptimized
                  />
                )}
                {!cat.image && (
                  <div className="absolute inset-0 bg-gradient-to-br from-gray-800 to-black" />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent" />

                <div className="relative z-10 p-6 w-full">
                  <div className="flex items-end justify-between">
                    <div>
                      <h2
                        className="text-xl font-bold text-white mb-1"
                        style={{ fontFamily: 'Poppins, sans-serif' }}
                      >
                        {cat.name}
                      </h2>
                      <p className="text-yellow-400 text-xs font-semibold">
                        {cat._count.books} {cat._count.books === 1 ? 'book' : 'books'}
                      </p>
                    </div>
                    <div className="w-9 h-9 rounded-full bg-yellow-400 flex items-center justify-center group-hover:scale-110 transition-transform">
                      <ArrowRight className="w-4 h-4 text-black" />
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

