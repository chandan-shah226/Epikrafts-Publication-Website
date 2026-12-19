import { prisma } from '@/lib/prisma'
import CategoriesManager from './CategoriesManager'

export const metadata = { title: 'Categories' }

export default async function AdminCategoriesPage() {
  const categories = await prisma.category.findMany({
    orderBy: [{ order: 'asc' }, { name: 'asc' }],
    include: {
      _count: { select: { books: true } },
    },
  })

  return (
    <CategoriesManager
      initialCategories={categories as Parameters<typeof CategoriesManager>[0]['initialCategories']}
    />
  )
}
