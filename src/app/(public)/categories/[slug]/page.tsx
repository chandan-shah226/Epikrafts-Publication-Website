import { prisma } from '@/lib/prisma'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import BookCard from '@/components/public/BookCard'
import type { Metadata } from 'next'

export const dynamic = 'force-dynamic'

interface Props {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const cat = await prisma.category.findUnique({ where: { slug } })
  if (!cat) return { title: 'Category Not Found' }
  return {
    title: cat.name,
    description: cat.description ?? `Browse all ${cat.name} books from EpiKrafts Publications.`,
  }
}

export default async function CategoryPage({ params }: Props) {
  const { slug } = await params

  const category = await prisma.category.findUnique({
    where: { slug, enabled: true },
    include: {
      books: {
        where: { published: true },
        orderBy: { createdAt: 'desc' },
        include: {
          amazonLinks: true,
          category: { select: { id: true, name: true, slug: true } },
        },
      },
    },
  }).catch(() => null)

  if (!category) notFound()

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <div className="bg-black text-white py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex items-center gap-2 text-sm text-gray-500 mb-5">
            <Link href="/" className="hover:text-white transition-colors">Home</Link>
            <span>/</span>
            <Link href="/categories" className="hover:text-white transition-colors">Categories</Link>
            <span>/</span>
            <span className="text-gray-300">{category.name}</span>
          </nav>
          <h1
            className="text-3xl sm:text-5xl font-black text-white"
            style={{ fontFamily: 'Poppins, sans-serif' }}
          >
            {category.name}
          </h1>
          {category.description && (
            <p className="mt-3 text-gray-400 max-w-xl">{category.description}</p>
          )}
          <p className="mt-2 text-yellow-400 text-sm font-semibold">
            {category.books.length} {category.books.length === 1 ? 'book' : 'books'}
          </p>
        </div>
      </div>

      {/* Books Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {category.books.length === 0 ? (
          <div className="text-center py-24 text-gray-400">
            <p>No books have been added to this category yet.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 md:gap-5">
            {category.books.map((book) => (
              <BookCard key={book.id} book={book as Parameters<typeof BookCard>[0]['book']} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

