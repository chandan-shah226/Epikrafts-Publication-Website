export interface Book {
  id: string
  title: string
  slug: string
  description?: string | null
  coverImage?: string | null
  author: string
  categoryId?: string | null
  ageGroup?: string | null
  puzzleCount?: number | null
  pageCount?: number | null
  bookFormat?: string | null
  published: boolean
  featuredChildren: boolean
  featuredAdult: boolean
  featuredOrder?: number | null
  featuredChildrenOrder?: number | null
  featuredAdultOrder?: number | null
  previewImages: string[]
  createdAt: Date
  updatedAt: Date
  category?: Category | null
  amazonLinks?: AmazonLink[]
}

export interface Category {
  id: string
  name: string
  slug: string
  description?: string | null
  image?: string | null
  order: number
  enabled: boolean
  createdAt: Date
  updatedAt: Date
  books?: Book[]
}

export interface AmazonLink {
  id: string
  bookId: string
  marketplace: string
  url: string
  createdAt: Date
  updatedAt: Date
}

export interface CarouselSlide {
  id: string
  heading: string
  subheading?: string | null
  highlightedText?: string | null
  description?: string | null
  backgroundImage?: string | null
  primaryBtnText?: string | null
  primaryBtnUrl?: string | null
  secondaryBtnText?: string | null
  secondaryBtnUrl?: string | null
  order: number
  active: boolean
  createdAt: Date
  updatedAt: Date
}

export interface HomepageConfig {
  id: string
  childrenSectionTitle: string
  adultSectionTitle: string
  childrenViewAllUrl: string
  adultViewAllUrl: string
  childrenSectionEnabled: boolean
  adultSectionEnabled: boolean
  createdAt: Date
  updatedAt: Date
}

