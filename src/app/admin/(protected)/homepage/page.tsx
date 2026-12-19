import { prisma } from '@/lib/prisma'
import HomepageManager from './HomepageManager'

export const metadata = { title: 'Homepage Management' }

export default async function AdminHomepagePage() {
  const [config, books] = await Promise.all([
    prisma.homepageConfig.findFirst(),
    prisma.book.findMany({
      orderBy: { title: 'asc' },
      include: { category: { select: { name: true } } },
    }),
  ])

  return (
    <HomepageManager
      initialConfig={{
        childrenSectionTitle: config?.childrenSectionTitle ?? 'Top Picks for Children',
        adultSectionTitle: config?.adultSectionTitle ?? 'Top Picks for Adults',
        childrenViewAllUrl: config?.childrenViewAllUrl ?? '/top-picks/children',
        adultViewAllUrl: config?.adultViewAllUrl ?? '/top-picks/adults',
        childrenSectionEnabled: config?.childrenSectionEnabled ?? true,
        adultSectionEnabled: config?.adultSectionEnabled ?? true,
      }}
      allBooks={books.map((b) => ({
        id: b.id,
        title: b.title,
        published: b.published,
        categoryName: b.category?.name ?? null,
        featuredChildren: b.featuredChildren,
        featuredAdult: b.featuredAdult,
        featuredChildrenOrder: b.featuredChildrenOrder,
        featuredAdultOrder: b.featuredAdultOrder,
      }))}
    />
  )
}
