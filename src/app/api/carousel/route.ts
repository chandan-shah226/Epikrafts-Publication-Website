import { NextRequest, NextResponse } from 'next/server'
import { revalidatePath } from 'next/cache'
import { prisma } from '@/lib/prisma'
import { auth } from '@/lib/auth'
import { requireAdmin } from '@/lib/admin-guard'
import { isSafeUrlOrPath } from '@/lib/utils'
import { z } from 'zod'

const slideSchema = z.object({
  heading: z.string().trim().min(1, 'Heading is required').max(150),
  subheading: z.string().max(120).optional().nullable(),
  highlightedText: z.string().max(160).optional().nullable(),
  description: z.string().max(600).optional().nullable(),
  backgroundImage: z
    .string()
    .optional()
    .nullable()
    .refine((val) => !val || isSafeUrlOrPath(val), 'Invalid background image URL'),
  primaryBtnText: z.string().max(60).optional().nullable(),
  primaryBtnUrl: z
    .string()
    .max(500)
    .optional()
    .nullable()
    .refine((val) => !val || isSafeUrlOrPath(val), 'Invalid primary button URL'),
  secondaryBtnText: z.string().max(60).optional().nullable(),
  secondaryBtnUrl: z
    .string()
    .max(500)
    .optional()
    .nullable()
    .refine((val) => !val || isSafeUrlOrPath(val), 'Invalid secondary button URL'),
  order: z.number().int().min(0).max(10000).default(0),
  active: z.boolean().default(true),
})

export async function GET() {
  try {
    const session = await auth()
    const isAdmin = (session?.user as { role?: string } | undefined)?.role === 'admin'

    const slides = await prisma.carouselSlide.findMany({
      where: isAdmin ? undefined : { active: true },
      orderBy: [{ order: 'asc' }, { createdAt: 'asc' }],
    })
    return NextResponse.json(slides)
  } catch (err) {
    console.error('GET /api/carousel error:', err)
    return NextResponse.json({ error: 'Failed to load slides' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  const authError = await requireAdmin()
  if (authError) return authError

  try {
    const body = await req.json()
    const data = slideSchema.parse(body)

    const slide = await prisma.carouselSlide.create({ data })
    revalidatePath('/')

    return NextResponse.json(slide, { status: 201 })
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: err.issues[0]?.message ?? 'Invalid input' }, { status: 400 })
    }
    console.error('POST /api/carousel error:', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
