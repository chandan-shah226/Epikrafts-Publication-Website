import { prisma } from '@/lib/prisma'
import Link from 'next/link'
import { Library, Tag, Image as ImageIcon, BookMarked, Star, Users, PlusCircle } from 'lucide-react'

async function getStats() {
  const [
    totalBooks,
    draftBooks,
    publishedBooks,
    totalCategories,
    activeSlides,
    featuredChildren,
    featuredAdult,
  ] = await Promise.all([
    prisma.book.count(),
    prisma.book.count({ where: { published: false } }),
    prisma.book.count({ where: { published: true } }),
    prisma.category.count({ where: { enabled: true } }),
    prisma.carouselSlide.count({ where: { active: true } }),
    prisma.book.count({ where: { featuredChildren: true, published: true } }),
    prisma.book.count({ where: { featuredAdult: true, published: true } }),
  ])

  return { totalBooks, draftBooks, publishedBooks, totalCategories, activeSlides, featuredChildren, featuredAdult }
}

const statCards = (s: Awaited<ReturnType<typeof getStats>>) => [
  { label: 'Total Books', value: s.totalBooks, icon: Library, href: '/admin/books', tone: 'bg-black text-yellow-400' },
  { label: 'Published', value: s.publishedBooks, icon: BookMarked, href: '/admin/books', tone: 'bg-yellow-400 text-black' },
  { label: 'Drafts', value: s.draftBooks, icon: BookMarked, href: '/admin/books', tone: 'bg-gray-200 text-gray-800' },
  { label: 'Categories', value: s.totalCategories, icon: Tag, href: '/admin/categories', tone: 'bg-black text-white' },
  { label: 'Carousel Slides', value: s.activeSlides, icon: ImageIcon, href: '/admin/carousel', tone: 'bg-gray-800 text-yellow-400' },
  { label: "Children's Featured", value: s.featuredChildren, icon: Star, href: '/admin/homepage', tone: 'bg-yellow-400 text-black' },
  { label: "Adult Featured", value: s.featuredAdult, icon: Users, href: '/admin/homepage', tone: 'bg-black text-white' },
]

export default async function AdminDashboard() {
  const stats = await getStats()
  const cards = statCards(stats)

  const recentBooks = await prisma.book.findMany({
    orderBy: { createdAt: 'desc' },
    take: 5,
    include: { category: { select: { name: true } } },
  })

  return (
    <div className="p-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1
          className="text-2xl font-black text-gray-900"
          style={{ fontFamily: 'Poppins, sans-serif' }}
        >
          Dashboard
        </h1>
        <p className="text-gray-500 text-sm mt-1">
          Welcome back. Here&apos;s an overview of your publications.
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {cards.map((card) => {
          const Icon = card.icon
          return (
            <Link
              key={card.label}
              href={card.href}
              className="bg-white rounded-2xl p-5 border border-gray-100 hover:border-gray-300 hover:shadow-sm transition-all group"
            >
              <div className="flex items-center justify-between mb-3">
                <div className={`w-9 h-9 rounded-xl ${card.tone} flex items-center justify-center`}>
                  <Icon className="w-4 h-4" />
                </div>
              </div>
              <div className="text-3xl font-black text-gray-900 mb-1">{card.value}</div>
              <div className="text-xs text-gray-500 font-medium">{card.label}</div>
            </Link>
          )
        })}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <div className="bg-white rounded-2xl border border-gray-100 p-5">
          <h2 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
            <PlusCircle className="w-4 h-4 text-yellow-500" />
            Quick Actions
          </h2>
          <div className="space-y-2">
            {[
              { label: 'Add New Book', href: '/admin/books/new' },
              { label: 'Add Category', href: '/admin/categories' },
              { label: 'Manage Carousel', href: '/admin/carousel' },
              { label: 'Configure Homepage', href: '/admin/homepage' },
            ].map((a) => (
              <Link
                key={a.href}
                href={a.href}
                className="flex items-center gap-3 p-3 rounded-xl bg-gray-50 hover:bg-yellow-50 hover:border-yellow-200 border border-transparent transition-all text-sm font-medium text-gray-700 hover:text-black"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-yellow-400" />
                {a.label}
              </Link>
            ))}
          </div>
        </div>

        {/* Recent Books */}
        <div className="bg-white rounded-2xl border border-gray-100 p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-gray-900">Recent Books</h2>
            <Link href="/admin/books" className="text-xs text-yellow-600 font-semibold hover:text-yellow-700">
              View All
            </Link>
          </div>
          {recentBooks.length === 0 ? (
            <p className="text-sm text-gray-400 text-center py-8">No books added yet.</p>
          ) : (
            <ul className="space-y-2">
              {recentBooks.map((book) => (
                <li key={book.id}>
                  <Link
                    href={`/admin/books/${book.id}/edit`}
                    className="flex items-center justify-between p-2.5 rounded-lg hover:bg-gray-50 transition-colors group"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate group-hover:text-black">
                        {book.title}
                      </p>
                      <p className="text-xs text-gray-400">{book.category?.name ?? 'Uncategorised'}</p>
                    </div>
                    <span
                      className={`flex-shrink-0 text-[10px] font-bold px-2 py-0.5 rounded-full ml-2 ${
                        book.published
                          ? 'bg-green-100 text-green-700'
                          : 'bg-orange-100 text-orange-700'
                      }`}
                    >
                      {book.published ? 'Live' : 'Draft'}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  )
}

