import { NextRequest, NextResponse } from 'next/server'
import { revalidatePath } from 'next/cache'
import { prisma } from '@/lib/prisma'
import { auth } from '@/lib/auth'
import { requireAdmin } from '@/lib/admin-guard'
import { slugify, isSafeUrlOrPath } from '@/lib/utils'
import { z } from 'zod'

const categorySchema = z.object({
  name: z.string().trim().min(1, 'Category name is required').max(120),
  description: z.string().max(1000).optional().nullable(),
  image: z
    .string()
    .optional()
    .nullable()
    .refine((val) => !val || isSafeUrlOrPath(val), 'Invalid image URL'),
  order: z.number().int().min(0).max(10000).default(0),
  enabled: z.boolean().default(true),
})

export async function GET() {
  try {
    const session = await auth()
    const isAdmin = (session?.user as { role?: string } | undefined)?.role === 'admin'

    const categories = await prisma.category.findMany({
      where: isAdmin ? undefined : { enabled: true },
      orderBy: [{ order: 'asc' }, { name: 'asc' }],
      include: {
        _count: { select: { books: { where: isAdmin ? undefined : { published: true } } } },
      },
    })
    return NextResponse.json(categories)
  } catch (err) {
    console.error('GET /api/categories error:', err)
    return NextResponse.json({ error: 'Failed to load categories' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  const authError = await requireAdmin()
  if (authError) return authError

  try {
    const body = await req.json()
    const data = categorySchema.parse(body)

    const baseSlug = slugify(data.name) || 'category'
    let slug = baseSlug
    let counter = 1
    while (await prisma.category.findUnique({ where: { slug } })) {
      slug = `${baseSlug}-${counter++}`
    }

    const category = await prisma.category.create({
      data: {
        ...data,
        slug,
      },
      include: { _count: { select: { books: true } } },
    })

    revalidatePath('/categories')
    revalidatePath(`/categories/${category.slug}`)
    revalidatePath('/sitemap.xml')

    return NextResponse.json(category, { status: 201 })
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: err.issues[0]?.message ?? 'Invalid input' }, { status: 400 })
    }
    console.error('POST /api/categories error:', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
