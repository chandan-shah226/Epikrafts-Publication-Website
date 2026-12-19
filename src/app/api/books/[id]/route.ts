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

const bookUpdateSchema = z.object({
  title: z.string().trim().min(1, 'Book title is required').max(200).optional(),
  description: z.string().max(5000).optional().nullable(),
  author: z.string().trim().min(1).max(150).optional(),
  categoryId: z.string().optional().nullable(),
  ageGroup: z.string().max(100).optional().nullable(),
  puzzleCount: z.number().int().min(0).max(100000).optional().nullable(),
  pageCount: z.number().int().min(0).max(100000).optional().nullable(),
  bookFormat: z.string().max(100).optional().nullable(),
  published: z.boolean().optional(),
  featuredChildren: z.boolean().optional(),
  featuredAdult: z.boolean().optional(),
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
    .optional(),
  amazonLinks: z.array(amazonLinkSchema).optional(),
})

interface RouteContext {
  params: Promise<{ id: string }>
}

export async function GET(_req: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params
    const session = await auth()
    const isAdmin = (session?.user as { role?: string } | undefined)?.role === 'admin'

    const book = await prisma.book.findUnique({
      where: { id },
      include: {
        category: true,
        amazonLinks: { orderBy: { marketplace: 'asc' } },
      },
    })

    if (!book || (!book.published && !isAdmin)) {
      return NextResponse.json({ error: 'Book not found' }, { status: 404 })
    }

    return NextResponse.json(book)
  } catch (err) {
    console.error('GET /api/books/[id] error:', err)
    return NextResponse.json({ error: 'Failed to load book' }, { status: 500 })
  }
}

export async function PUT(req: NextRequest, context: RouteContext) {
  const authError = await requireAdmin()
  if (authError) return authError

  try {
    const { id } = await context.params
    const existing = await prisma.book.findUnique({ where: { id } })
    if (!existing) {
      return NextResponse.json({ error: 'Book not found' }, { status: 404 })
    }

    const body = await req.json()
    const data = bookUpdateSchema.parse(body)
    const { amazonLinks, ...bookData } = data

    if (amazonLinks) {
      const marketplaces = amazonLinks.map((l) => l.marketplace.toUpperCase())
      if (new Set(marketplaces).size !== marketplaces.length) {
        return NextResponse.json(
          { error: 'Each Amazon marketplace can only be added once per book.' },
          { status: 400 }
        )
      }
    }

    // Regenerate slug only if title changed
    let slug = existing.slug
    if (bookData.title && bookData.title !== existing.title) {
      const baseSlug = slugify(bookData.title) || 'book'
      slug = baseSlug
      let counter = 1
      while (
        await prisma.book.findFirst({
          where: { slug, NOT: { id } },
        })
      ) {
        slug = `${baseSlug}-${counter++}`
      }
    }

    const updated = await prisma.$transaction(async (tx) => {
      if (amazonLinks !== undefined) {
        await tx.amazonLink.deleteMany({ where: { bookId: id } })
      }
      return tx.book.update({
        where: { id },
        data: {
          ...bookData,
          slug,
          ...(amazonLinks !== undefined
            ? {
                amazonLinks: {
                  create: amazonLinks.map(({ marketplace, url }) => ({
                    marketplace: marketplace.toUpperCase(),
                    url,
                  })),
                },
              }
            : {}),
        },
        include: { amazonLinks: { orderBy: { marketplace: 'asc' } }, category: true },
      })
    })

    revalidatePath('/')
    revalidatePath('/categories')
    revalidatePath('/top-picks/children')
    revalidatePath('/top-picks/adults')
    revalidatePath(`/books/${existing.slug}`)
    revalidatePath(`/books/${updated.slug}`)
    revalidatePath('/sitemap.xml')

    return NextResponse.json(updated)
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: err.issues[0]?.message ?? 'Invalid input' }, { status: 400 })
    }
    console.error('PUT /api/books/[id] error:', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function DELETE(_req: NextRequest, context: RouteContext) {
  const authError = await requireAdmin()
  if (authError) return authError

  try {
    const { id } = await context.params
    const existing = await prisma.book.findUnique({ where: { id } })
    if (!existing) {
      return NextResponse.json({ error: 'Book not found' }, { status: 404 })
    }

    await prisma.book.delete({ where: { id } })

    revalidatePath('/')
    revalidatePath('/categories')
    revalidatePath('/top-picks/children')
    revalidatePath('/top-picks/adults')
    revalidatePath(`/books/${existing.slug}`)
    revalidatePath('/sitemap.xml')

    return NextResponse.json({ success: true })
  } catch (err) {
    console.error('DELETE /api/books/[id] error:', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
