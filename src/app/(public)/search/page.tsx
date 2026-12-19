import { prisma } from '@/lib/prisma'
import BookCard from '@/components/public/BookCard'
import Link from 'next/link'
import { Search } from 'lucide-react'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Search Books',
  description: 'Search EpiKrafts Publications for children\'s activity books, adult puzzles, geography and educational titles.',
}

interface Props {
  searchParams: Promise<{ q?: string }>
}

export default async function SearchPage({ searchParams }: Props) {
  const { q } = await searchParams
  const query = q?.trim() ?? ''

  const books = query
    ? await prisma.book
        .findMany({
          where: {
            published: true,
            OR: [
              { title: { contains: query, mode: 'insensitive' } },
              { description: { contains: query, mode: 'insensitive' } },
              { category: { name: { contains: query, mode: 'insensitive' } } },
              { ageGroup: { contains: query, mode: 'insensitive' } },
            ],
          },
          orderBy: { createdAt: 'desc' },
          include: {
            category: { select: { id: true, name: true, slug: true } },
            amazonLinks: true,
          },
        })
        .catch(() => [])
    : []

  return (
    <div className="min-h-screen bg-white">
      <div className="bg-black text-white py-14">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-3xl sm:text-5xl font-black mb-5" style={{ fontFamily: 'Poppins, sans-serif' }}>
            Search Publications
          </h1>
          <form action="/search" method="GET" className="max-w-xl mx-auto flex gap-2">
            <div className="flex-1 relative">
              <Search className="w-4 h-4 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                name="q"
                defaultValue={query}
                placeholder="Search by title, topic, category, or age group..."
                className="w-full bg-white text-black rounded-full pl-11 pr-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-yellow-400"
              />
            </div>
            <button
              type="submit"
              className="px-6 py-3 bg-yellow-400 text-black font-bold text-sm rounded-full hover:bg-yellow-300 transition-colors"
            >
              Search
            </button>
          </form>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {!query ? (
          <div className="text-center py-20 text-gray-500">
            <p className="text-sm mb-4">Enter a keyword above to search our catalog.</p>
            <Link
              href="/categories"
              className="inline-flex items-center px-5 py-2.5 bg-yellow-400 text-black font-bold text-sm rounded-full hover:bg-yellow-300"
            >
              Browse All Categories
            </Link>
          </div>
        ) : books.length === 0 ? (
          <div className="text-center py-20 text-gray-500">
            <p className="text-base font-semibold text-gray-800 mb-2">
              No books found for &ldquo;{query}&rdquo;
            </p>
            <p className="text-sm mb-5">Try another keyword or explore our categories.</p>
            <Link
              href="/categories"
              className="inline-flex items-center px-5 py-2.5 bg-yellow-400 text-black font-bold text-sm rounded-full hover:bg-yellow-300"
            >
              Explore Categories
            </Link>
          </div>
        ) : (
          <>
            <p className="text-sm text-gray-500 mb-6">
              Showing <span className="font-semibold text-black">{books.length}</span>{' '}
              {books.length === 1 ? 'result' : 'results'} for &ldquo;{query}&rdquo;
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 md:gap-5">
              {books.map((book) => (
                <BookCard
                  key={book.id}
                  book={book as Parameters<typeof BookCard>[0]['book']}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
