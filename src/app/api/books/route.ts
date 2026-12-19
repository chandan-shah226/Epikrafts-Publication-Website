import { NextRequest, NextResponse } from 'next/server'
import { revalidatePath } from 'next/cache'
import { prisma } from '@/lib/prisma'
import { auth } from '@/lib/auth'
import { requireAdmin } from '@/lib/admin-guard'
import { slugify, isValidAmazonUrl, isSafeUrlOrPath } from '@/lib/utils'
import { z } from 'zod'

const amazonLinkSchema = z.object({
  id: z.string().optional(),
  marketplace: z.string().min(2).max(10),
  url: z
    .string()
    .url('Each Amazon link must be a valid URL')
    .refine(isValidAmazonUrl, 'URL must be a valid Amazon marketplace link (https://www.amazon....)'),
})

const bookSchema = z.object({
  title: z.string().trim().min(1, 'Book title is required').max(200),
  description: z.string().max(5000).optional().nullable(),
  author: z.string().trim().min(1).max(150).default('EpiKrafts Publications'),
  categoryId: z.string().optional().nullable(),
  ageGroup: z.string().max(100).optional().nullable(),
  puzzleCount: z.number().int().min(0).max(100000).optional().nullable(),
  pageCount: z.number().int().min(0).max(100000).optional().nullable(),
  bookFormat: z.string().max(100).optional().nullable(),
  published: z.boolean().default(false),
  featuredChildren: z.boolean().default(false),
  featuredAdult: z.boolean().default(false),
  featuredOrder: z.number().int().min(0).max(10000).optional().nullable(),
  featuredChildrenOrder: z.number().int().min(0).max(10000).optional().nullable(),
  featuredAdultOrder: z.number().int().min(0).max(10000).optional().nullable(),
  coverImage: z
    .string()
    .optional()
    .nullable()
    .refine((val) => !val || isSafeUrlOrPath(val), 'Invalid cover image URL'),
  previewImages: z
    .array(z.string().refine(isSafeUrlOrPath, 'Invalid preview image URL'))
    .max(12)
    .default([]),
  amazonLinks: z.array(amazonLinkSchema).default([]),
})

export async function GET(req: NextRequest) {
  try {
    const session = await auth()
    const isAdmin = (session?.user as { role?: string } | undefined)?.role === 'admin'
    const q = req.nextUrl.searchParams.get('q')?.trim()
    const categorySlug = req.nextUrl.searchParams.get('category')?.trim()

    const books = await prisma.book.findMany({
      where: {
        ...(isAdmin ? {} : { published: true }),
        ...(categorySlug ? { category: { slug: categorySlug } } : {}),
        ...(q
          ? {
              OR: [
                { title: { contains: q, mode: 'insensitive' } },
                { description: { contains: q, mode: 'insensitive' } },
                { category: { name: { contains: q, mode: 'insensitive' } } },
              ],
            }
          : {}),
      },
      orderBy: { createdAt: 'desc' },
      include: {
        category: true,
        amazonLinks: { orderBy: { marketplace: 'asc' } },
      },
    })
    return NextResponse.json(books)
  } catch (err) {
    console.error('GET /api/books error:', err)
    return NextResponse.json({ error: 'Failed to load books' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  const authError = await requireAdmin()
  if (authError) return authError

  try {
    const body = await req.json()
    const data = bookSchema.parse(body)
    const { amazonLinks, ...bookData } = data

    // Prevent duplicate marketplaces in the same book
    const marketplaces = amazonLinks.map((l) => l.marketplace.toUpperCase())
    if (new Set(marketplaces).size !== marketplaces.length) {
      return NextResponse.json(
        { error: 'Each Amazon marketplace can only be added once per book.' },
        { status: 400 }
      )
    }

    // Generate unique slug
    const baseSlug = slugify(bookData.title) || 'book'
    let slug = baseSlug
    let counter = 1
    while (await prisma.book.findUnique({ where: { slug } })) {
      slug = `${baseSlug}-${counter++}`
    }

    const book = await prisma.book.create({
      data: {
        ...bookData,
        slug,
        amazonLinks: {
          create: amazonLinks.map(({ marketplace, url }) => ({
            marketplace: marketplace.toUpperCase(),
            url,
          })),
        },
      },
      include: { amazonLinks: true, category: true },
    })

    revalidatePath('/')
    revalidatePath('/categories')
    revalidatePath('/top-picks/children')
    revalidatePath('/top-picks/adults')
    revalidatePath(`/books/${book.slug}`)
    revalidatePath('/sitemap.xml')

    return NextResponse.json(book, { status: 201 })
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: err.issues[0]?.message ?? 'Invalid input' }, { status: 400 })
    }
    console.error('POST /api/books error:', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
