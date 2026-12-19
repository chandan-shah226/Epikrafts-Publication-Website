import { prisma } from '@/lib/prisma'
import HeroCarousel from '@/components/public/HeroCarousel'
import SecondaryNav from '@/components/public/SecondaryNav'
import BookCarousel from '@/components/public/BookCarousel'
import type { Metadata } from 'next'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: "EpiKrafts Publications — Children's Activity Books, Puzzles & More",
  description:
    "Discover EpiKrafts Publications — an independent publishing house offering children's activity books, adult puzzles, educational books, geography-based puzzles, and seasonal collections.",
}

async function getCarouselSlides() {
  try {
    return await prisma.carouselSlide.findMany({
      where: { active: true },
      orderBy: [{ order: 'asc' }, { createdAt: 'asc' }],
    })
  } catch {
    return []
  }
}

async function getFeaturedChildrenBooks() {
  try {
    return await prisma.book.findMany({
      where: { featuredChildren: true, published: true },
      orderBy: [
        { featuredChildrenOrder: 'asc' },
        { featuredOrder: 'asc' },
        { createdAt: 'desc' },
      ],
      include: {
        category: { select: { id: true, name: true, slug: true } },
        amazonLinks: { orderBy: { marketplace: 'asc' } },
      },
      take: 12,
    })
  } catch {
    return []
  }
}

async function getFeaturedAdultBooks() {
  try {
    return await prisma.book.findMany({
      where: { featuredAdult: true, published: true },
      orderBy: [
        { featuredAdultOrder: 'asc' },
        { featuredOrder: 'asc' },
        { createdAt: 'desc' },
      ],
      include: {
        category: { select: { id: true, name: true, slug: true } },
        amazonLinks: { orderBy: { marketplace: 'asc' } },
      },
      take: 12,
    })
  } catch {
    return []
  }
}

async function getHomepageConfig() {
  try {
    return await prisma.homepageConfig.findFirst()
  } catch {
    return null
  }
}

export default async function HomePage() {
  const [slides, childrenBooks, adultBooks, config] = await Promise.all([
    getCarouselSlides(),
    getFeaturedChildrenBooks(),
    getFeaturedAdultBooks(),
    getHomepageConfig(),
  ])

  const childrenTitle = config?.childrenSectionTitle ?? 'Top Picks for Children'
  const adultTitle = config?.adultSectionTitle ?? 'Top Picks for Adults'
  const childrenViewAll = config?.childrenViewAllUrl ?? '/top-picks/children'
  const adultViewAll = config?.adultViewAllUrl ?? '/top-picks/adults'
  const childrenEnabled = config?.childrenSectionEnabled ?? true
  const adultEnabled = config?.adultSectionEnabled ?? true

  return (
    <>
      {/* Section 2: Hero Carousel */}
      <HeroCarousel slides={slides as Parameters<typeof HeroCarousel>[0]['slides']} />

      {/* Section 3: Secondary Navigation */}
      <SecondaryNav />

      {/* Section 4: Top Picks for Children */}
      {childrenEnabled && (
        <div className="border-b border-gray-100">
          <BookCarousel
            title={childrenTitle}
            books={childrenBooks as Parameters<typeof BookCarousel>[0]['books']}
            viewAllHref={childrenViewAll}
            viewAllLabel="View All"
          />
        </div>
      )}

      {/* Section 5: Top Picks for Adults */}
      {adultEnabled && (
        <div>
          <BookCarousel
            title={adultTitle}
            books={adultBooks as Parameters<typeof BookCarousel>[0]['books']}
            viewAllHref={adultViewAll}
            viewAllLabel="View All"
          />
        </div>
      )}
    </>
  )
}
