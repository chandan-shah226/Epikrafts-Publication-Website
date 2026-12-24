import { prisma } from '@/lib/prisma'
import Link from 'next/link'
import Image from 'next/image'
import { PlusCircle, Pencil, BookOpen } from 'lucide-react'
import DeleteBookButton from './DeleteBookButton'

export const metadata = { title: 'Books' }

export default async function AdminBooksPage() {
  const books = await prisma.book.findMany({
    orderBy: { createdAt: 'desc' },
    include: {
      category: { select: { name: true } },
      amazonLinks: { select: { marketplace: true } },
    },
  })

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-black text-gray-900" style={{ fontFamily: 'Poppins, sans-serif' }}>
            Books
          </h1>
          <p className="text-gray-500 text-sm mt-0.5">{books.length} total</p>
        </div>
        <Link
          href="/admin/books/new"
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-yellow-400 text-black font-bold text-sm rounded-xl hover:bg-yellow-300 transition-colors"
        >
          <PlusCircle className="w-4 h-4" />
          Add Book
        </Link>
      </div>

      {books.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-100 p-16 text-center">
          <BookOpen className="w-12 h-12 text-gray-200 mx-auto mb-4" />
          <p className="text-gray-400 mb-4">No books yet.</p>
          <Link
            href="/admin/books/new"
            className="inline-flex items-center gap-2 px-4 py-2 bg-yellow-400 text-black font-semibold text-sm rounded-xl hover:bg-yellow-300 transition-colors"
          >
            <PlusCircle className="w-4 h-4" />
            Add your first book
          </Link>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-100">
                  <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-3.5">
                    Book
                  </th>
                  <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-3.5 hidden sm:table-cell">
                    Category
                  </th>
                  <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-3.5 hidden md:table-cell">
                    Amazon
                  </th>
                  <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-3.5">
                    Status
                  </th>
                  <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-3.5">
                    Featured
                  </th>
                  <th className="px-5 py-3.5" />
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {books.map((book) => (
                  <tr key={book.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-14 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0">
                          {book.coverImage ? (
                            <Image
                              src={book.coverImage}
                              alt={book.title}
                              width={40}
                              height={56}
                              className="object-cover w-full h-full"
                              unoptimized
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <BookOpen className="w-4 h-4 text-gray-300" />
                            </div>
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-gray-900 truncate max-w-[200px]">
                            {book.title}
                          </p>
                          <p className="text-xs text-gray-400">/books/{book.slug}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 hidden sm:table-cell">
                      <span className="text-sm text-gray-600">{book.category?.name ?? '—'}</span>
                    </td>
                    <td className="px-5 py-3.5 hidden md:table-cell">
                      <div className="flex flex-wrap gap-1">
                        {book.amazonLinks.map((l) => (
                          <span
                            key={l.marketplace}
                            className="text-[10px] font-bold bg-yellow-100 text-yellow-700 px-1.5 py-0.5 rounded"
                          >
                            {l.marketplace}
                          </span>
                        ))}
                        {book.amazonLinks.length === 0 && (
                          <span className="text-xs text-gray-300">None</span>
                        )}
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                          book.published
                            ? 'bg-green-100 text-green-700'
                            : 'bg-orange-100 text-orange-700'
                        }`}
                      >
                        {book.published ? 'Live' : 'Draft'}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex flex-col gap-0.5">
                        {book.featuredChildren && (
                          <span className="text-[10px] font-bold text-black bg-yellow-100 px-1.5 py-0.5 rounded">Children</span>
                        )}
                        {book.featuredAdult && (
                          <span className="text-[10px] font-bold text-white bg-gray-800 px-1.5 py-0.5 rounded">Adults</span>
                        )}
                        {!book.featuredChildren && !book.featuredAdult && (
                          <span className="text-xs text-gray-300">—</span>
                        )}
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-1 justify-end">
                        <Link
                          href={`/admin/books/${book.id}/edit`}
                          className="p-2 text-gray-400 hover:text-black hover:bg-gray-100 rounded-lg transition-colors"
                          title="Edit"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </Link>
                        <DeleteBookButton bookId={book.id} bookTitle={book.title} />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}

