import { prisma } from '@/lib/prisma'
import BookCard from '@/components/public/BookCard'
import type { Metadata } from 'next'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: "Top Picks for Children",
  description: 'The best children\'s activity books from EpiKrafts Publications — curated picks for young readers.',
}

export default async function TopPicksChildrenPage() {
  const books = await prisma.book.findMany({
    where: { featuredChildren: true, published: true },
    orderBy: [{ featuredChildrenOrder: 'asc' }, { featuredOrder: 'asc' }, { createdAt: 'desc' }],
    include: {
      category: { select: { id: true, name: true, slug: true } },
      amazonLinks: true,
    },
  }).catch(() => [])

  return (
    <div className="min-h-screen bg-white">
      <div className="bg-black text-white py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <span className="text-yellow-400 text-xs font-bold tracking-widest uppercase mb-3 block">
            Curated Picks
          </span>
          <h1 className="text-3xl sm:text-5xl font-black" style={{ fontFamily: 'Poppins, sans-serif' }}>
            Top Picks for Children
          </h1>
          <p className="mt-3 text-gray-400 max-w-lg mx-auto">
            Our favourite children&#39;s activity books — carefully chosen for fun, creativity and learning.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {books.length === 0 ? (
          <div className="text-center py-24 text-gray-400">
            <p>Featured children&#39;s books coming soon.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 md:gap-5">
            {books.map((book) => (
              <BookCard key={book.id} book={book as Parameters<typeof BookCard>[0]['book']} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

