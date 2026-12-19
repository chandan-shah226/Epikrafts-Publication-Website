import { prisma } from '@/lib/prisma'
import BookForm from '@/components/admin/BookForm'

export const metadata = { title: 'Add New Book' }

export default async function NewBookPage() {
  const categories = await prisma.category.findMany({
    orderBy: { name: 'asc' },
  })

  return <BookForm categories={categories as Parameters<typeof BookForm>[0]['categories']} mode="new" />
}

