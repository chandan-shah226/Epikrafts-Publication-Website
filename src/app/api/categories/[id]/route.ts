import { NextRequest, NextResponse } from 'next/server'
import { revalidatePath } from 'next/cache'
import { prisma } from '@/lib/prisma'
import { requireAdmin } from '@/lib/admin-guard'
import { slugify, isSafeUrlOrPath } from '@/lib/utils'
import { z } from 'zod'

const categoryUpdateSchema = z.object({
  name: z.string().trim().min(1, 'Category name is required').max(120).optional(),
  description: z.string().max(1000).optional().nullable(),
  image: z
    .string()
    .optional()
    .nullable()
    .refine((val) => !val || isSafeUrlOrPath(val), 'Invalid image URL'),
  order: z.number().int().min(0).max(10000).optional(),
  enabled: z.boolean().optional(),
})

interface RouteContext {
  params: Promise<{ id: string }>
}

export async function PUT(req: NextRequest, context: RouteContext) {
  const authError = await requireAdmin()
  if (authError) return authError

  try {
    const { id } = await context.params
    const existing = await prisma.category.findUnique({ where: { id } })
    if (!existing) {
      return NextResponse.json({ error: 'Category not found' }, { status: 404 })
    }

    const body = await req.json()
    const data = categoryUpdateSchema.parse(body)

    let slug = existing.slug
    if (data.name && data.name !== existing.name) {
      const baseSlug = slugify(data.name) || 'category'
      slug = baseSlug
      let counter = 1
      while (
        await prisma.category.findFirst({
          where: { slug, NOT: { id } },
        })
      ) {
        slug = `${baseSlug}-${counter++}`
      }
    }

    const category = await prisma.category.update({
      where: { id },
      data: { ...data, slug },
      include: { _count: { select: { books: true } } },
    })

    revalidatePath('/')
    revalidatePath('/categories')
    revalidatePath(`/categories/${existing.slug}`)
    revalidatePath(`/categories/${category.slug}`)
    revalidatePath('/sitemap.xml')

    return NextResponse.json(category)
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: err.issues[0]?.message ?? 'Invalid input' }, { status: 400 })
    }
    console.error('PUT /api/categories/[id] error:', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function DELETE(_req: NextRequest, context: RouteContext) {
  const authError = await requireAdmin()
  if (authError) return authError

  try {
    const { id } = await context.params
    const existing = await prisma.category.findUnique({ where: { id } })
    if (!existing) {
      return NextResponse.json({ error: 'Category not found' }, { status: 404 })
    }

    // Detach books from this category safely before deleting
    await prisma.$transaction(async (tx) => {
      await tx.book.updateMany({
        where: { categoryId: id },
        data: { categoryId: null },
      })
      await tx.category.delete({ where: { id } })
    })

    revalidatePath('/')
    revalidatePath('/categories')
    revalidatePath(`/categories/${existing.slug}`)
    revalidatePath('/sitemap.xml')

    return NextResponse.json({ success: true })
  } catch (err) {
    console.error('DELETE /api/categories/[id] error:', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
