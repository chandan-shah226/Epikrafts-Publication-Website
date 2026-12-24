import Image from 'next/image'
import Link from 'next/link'
import { ExternalLink } from 'lucide-react'
import type { Book } from '@/types'

interface BookCardProps {
  book: Book
  variant?: 'default' | 'compact'
}

export default function BookCard({ book, variant = 'default' }: BookCardProps) {
  // Find the first available Amazon link (prefer US)
  const primaryLink =
    book.amazonLinks?.find((l) => l.marketplace === 'US') ??
    book.amazonLinks?.[0]

  return (
    <div className="book-card bg-white rounded-2xl overflow-hidden border border-gray-100 group flex flex-col h-full">
      {/* Cover */}
      <Link href={`/books/${book.slug}`} className="block relative bg-gray-50 book-card-cover">
        <div
          className="relative overflow-hidden"
          style={{ paddingBottom: variant === 'compact' ? '130%' : '140%' }}
        >
          {book.coverImage ? (
            <Image
              src={book.coverImage}
              alt={book.title}
              fill
              className="object-cover transition-transform duration-400 group-hover:scale-105"
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              unoptimized
            />
          ) : (
            <div className="absolute inset-0 bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center">
              <span className="text-gray-400 text-xs text-center px-2">
                {book.title}
              </span>
            </div>
          )}

          {/* Category badge */}
          {book.category && (
            <div className="absolute top-2 left-2">
              <span className="bg-black/80 text-white text-[10px] font-medium px-2 py-0.5 rounded-full backdrop-blur-sm">
                {book.category.name}
              </span>
            </div>
          )}
        </div>
      </Link>

      {/* Info */}
      <div className="p-3 flex flex-col flex-1 gap-2">
        <Link href={`/books/${book.slug}`} className="group/title">
          <h3 className="text-sm font-bold text-gray-900 leading-snug line-clamp-2 group-hover/title:text-black transition-colors">
            {book.title}
          </h3>
        </Link>

        {book.description && variant !== 'compact' && (
          <p className="text-xs text-gray-500 leading-relaxed line-clamp-2">
            {book.description}
          </p>
        )}

        {/* Amazon CTA */}
        <div className="mt-auto pt-1">
          {primaryLink ? (
            <a
              href={primaryLink.url}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 bg-yellow-400 text-black text-xs font-bold rounded-lg hover:bg-yellow-300 transition-all duration-200 hover:shadow-md hover:shadow-yellow-200"
            >
              <ExternalLink className="w-3 h-3" />
              View on Amazon
            </a>
          ) : (
            <Link
              href={`/books/${book.slug}`}
              className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 border border-gray-200 text-gray-700 text-xs font-medium rounded-lg hover:border-gray-400 transition-colors"
            >
              View Details
            </Link>
          )}
        </div>
      </div>
    </div>
  )
}

