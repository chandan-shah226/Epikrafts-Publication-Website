import { prisma } from '@/lib/prisma'
import { notFound } from 'next/navigation'
import BookForm from '@/components/admin/BookForm'

interface Props {
  params: Promise<{ id: string }>
}

export const metadata = { title: 'Edit Book' }

export default async function EditBookPage({ params }: Props) {
  const { id } = await params

  const [book, categories] = await Promise.all([
    prisma.book.findUnique({
      where: { id },
      include: { amazonLinks: true, category: true },
    }),
    prisma.category.findMany({ orderBy: { name: 'asc' } }),
  ])

  if (!book) notFound()

  return (
    <BookForm
      book={book as Parameters<typeof BookForm>[0]['book']}
      categories={categories as Parameters<typeof BookForm>[0]['categories']}
      mode="edit"
    />
  )
}

