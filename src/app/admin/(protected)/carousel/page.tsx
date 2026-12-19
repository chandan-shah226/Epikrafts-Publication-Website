import { prisma } from '@/lib/prisma'
import CarouselManager from './CarouselManager'

export const metadata = { title: 'Hero Carousel' }

export default async function AdminCarouselPage() {
  const slides = await prisma.carouselSlide.findMany({
    orderBy: [{ order: 'asc' }, { createdAt: 'asc' }],
  })

  return (
    <CarouselManager
      initialSlides={slides as Parameters<typeof CarouselManager>[0]['initialSlides']}
    />
  )
}
