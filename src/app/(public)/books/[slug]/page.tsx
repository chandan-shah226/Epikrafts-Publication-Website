import { prisma } from '@/lib/prisma'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ExternalLink, BookOpen, Users, FileText, Hash, ArrowLeft } from 'lucide-react'
import { AMAZON_MARKETPLACES } from '@/lib/utils'
import type { Metadata } from 'next'

export const dynamic = 'force-dynamic'

interface Props {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const book = await prisma.book.findUnique({
    where: { slug },
    select: { title: true, description: true, coverImage: true },
  })

  if (!book) return { title: 'Book Not Found' }

  return {
    title: book.title,
    description: book.description ?? undefined,
    openGraph: {
      title: `${book.title} | EpiKrafts Publications`,
      description: book.description ?? undefined,
      images: book.coverImage ? [book.coverImage] : [],
    },
  }
}

export default async function BookPage({ params }: Props) {
  const { slug } = await params

  const book = await prisma.book.findUnique({
    where: { slug, published: true },
    include: {
      category: true,
      amazonLinks: { orderBy: { marketplace: 'asc' } },
    },
  })

  if (!book) notFound()

  const primaryLink =
    book.amazonLinks.find((l) => l.marketplace === 'US') ?? book.amazonLinks[0]

  return (
    <div className="min-h-screen bg-white">
      {/* Breadcrumb */}
      <div className="bg-gray-50 border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
          <nav className="flex items-center gap-2 text-sm text-gray-500">
            <Link href="/" className="hover:text-black transition-colors">Home</Link>
            <span>/</span>
            {book.category && (
              <>
                <Link href={`/categories/${book.category.slug}`} className="hover:text-black transition-colors">
                  {book.category.name}
                </Link>
                <span>/</span>
              </>
            )}
            <span className="text-gray-900 font-medium truncate max-w-xs">{book.title}</span>
          </nav>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-16">
        <Link
          href="/categories"
          className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-black transition-colors mb-8"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Categories
        </Link>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 lg:gap-16">
          {/* Cover */}
          <div className="lg:col-span-2">
            <div className="sticky top-24">
              <div className="relative rounded-2xl overflow-hidden shadow-2xl bg-gray-100 aspect-[3/4] max-w-sm mx-auto">
                {book.coverImage ? (
                  <Image
                    src={book.coverImage}
                    alt={book.title}
                    fill
                    className="object-cover"
                    sizes="(max-width: 768px) 100vw, 400px"
                    priority
                    unoptimized
                  />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-gray-100 to-gray-200">
                    <BookOpen className="w-16 h-16 text-gray-300" />
                  </div>
                )}
              </div>

              {/* Primary Amazon Button */}
              {primaryLink && (
                <a
                  href={primaryLink.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-5 w-full max-w-sm mx-auto flex items-center justify-center gap-2 py-3.5 bg-yellow-400 text-black font-bold rounded-xl hover:bg-yellow-300 transition-all hover:shadow-lg hover:shadow-yellow-200 hover:-translate-y-0.5"
                >
                  <ExternalLink className="w-4 h-4" />
                  View on Amazon
                </a>
              )}

              {/* Preview Gallery */}
              {book.previewImages.length > 0 && (
                <div className="mt-5 max-w-sm mx-auto">
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                    Preview Pages
                  </p>
                  <div className="grid grid-cols-3 gap-2">
                    {book.previewImages.slice(0, 6).map((img, i) => (
                      <div key={i} className="relative aspect-square rounded-lg overflow-hidden bg-gray-100">
                        <Image
                          src={img}
                          alt={`Preview ${i + 1}`}
                          fill
                          className="object-cover"
                          sizes="80px"
                          unoptimized
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Details */}
          <div className="lg:col-span-3">
            {book.category && (
              <Link
                href={`/categories/${book.category.slug}`}
                className="inline-block mb-3 text-xs font-bold tracking-widest uppercase text-yellow-600 hover:text-yellow-700 transition-colors"
              >
                {book.category.name}
              </Link>
            )}

            <h1
              className="text-3xl sm:text-4xl font-black text-black leading-tight mb-2"
              style={{ fontFamily: 'Poppins, sans-serif' }}
            >
              {book.title}
            </h1>

            <p className="text-gray-500 text-sm mb-6 flex items-center gap-1.5">
              <span className="font-medium text-gray-700">By</span>
              {book.author}
            </p>

            {/* Description */}
            {book.description && (
              <div className="mb-8">
                <p className="text-gray-700 leading-relaxed text-base">{book.description}</p>
              </div>
            )}

            {/* Book Details Grid */}
            <div className="grid grid-cols-2 gap-3 mb-8">
              {book.ageGroup && (
                <div className="bg-gray-50 rounded-xl p-4">
                  <div className="flex items-center gap-2 mb-1">
                    <Users className="w-4 h-4 text-yellow-500" />
                    <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Age Group</span>
                  </div>
                  <p className="text-sm font-bold text-gray-900">{book.ageGroup}</p>
                </div>
              )}
              {book.pageCount && (
                <div className="bg-gray-50 rounded-xl p-4">
                  <div className="flex items-center gap-2 mb-1">
                    <FileText className="w-4 h-4 text-yellow-500" />
                    <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Pages</span>
                  </div>
                  <p className="text-sm font-bold text-gray-900">{book.pageCount}</p>
                </div>
              )}
              {book.puzzleCount && (
                <div className="bg-gray-50 rounded-xl p-4">
                  <div className="flex items-center gap-2 mb-1">
                    <Hash className="w-4 h-4 text-yellow-500" />
                    <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Puzzles / Activities</span>
                  </div>
                  <p className="text-sm font-bold text-gray-900">{book.puzzleCount}</p>
                </div>
              )}
              {book.bookFormat && (
                <div className="bg-gray-50 rounded-xl p-4">
                  <div className="flex items-center gap-2 mb-1">
                    <BookOpen className="w-4 h-4 text-yellow-500" />
                    <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Format</span>
                  </div>
                  <p className="text-sm font-bold text-gray-900">{book.bookFormat}</p>
                </div>
              )}
            </div>

            {/* Amazon Marketplace Links */}
            {book.amazonLinks.length > 0 && (
              <div>
                <h3 className="text-sm font-bold text-gray-900 mb-3 flex items-center gap-2">
                  <span className="w-4 h-px bg-yellow-400 inline-block" />
                  Available on Amazon
                </h3>
                <div className="flex flex-wrap gap-2">
                  {book.amazonLinks.map((link) => {
                    const mp = AMAZON_MARKETPLACES.find((m) => m.code === link.marketplace)
                    return (
                      <a
                        key={link.id}
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border-2 border-yellow-400 bg-yellow-50 text-black text-sm font-semibold hover:bg-yellow-400 transition-all duration-200 group"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        {mp?.label ?? `Amazon ${link.marketplace}`}
                      </a>
                    )
                  })}
                </div>
              </div>
            )}

            {book.amazonLinks.length === 0 && (
              <div className="bg-gray-50 rounded-xl p-6 text-center">
                <p className="text-gray-400 text-sm">Amazon links coming soon.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

