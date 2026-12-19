import { NextRequest, NextResponse } from 'next/server'
import { revalidatePath } from 'next/cache'
import { prisma } from '@/lib/prisma'
import { requireAdmin } from '@/lib/admin-guard'
import { isSafeUrlOrPath } from '@/lib/utils'
import { z } from 'zod'

const slideUpdateSchema = z.object({
  heading: z.string().trim().min(1, 'Heading is required').max(150).optional(),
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
  order: z.number().int().min(0).max(10000).optional(),
  active: z.boolean().optional(),
})

interface RouteContext {
  params: Promise<{ id: string }>
}

export async function PUT(req: NextRequest, context: RouteContext) {
  const authError = await requireAdmin()
  if (authError) return authError

  try {
    const { id } = await context.params
    const existing = await prisma.carouselSlide.findUnique({ where: { id } })
    if (!existing) {
      return NextResponse.json({ error: 'Slide not found' }, { status: 404 })
    }

    const body = await req.json()
    const data = slideUpdateSchema.parse(body)

    const slide = await prisma.carouselSlide.update({
      where: { id },
      data,
    })
    revalidatePath('/')

    return NextResponse.json(slide)
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: err.issues[0]?.message ?? 'Invalid input' }, { status: 400 })
    }
    console.error('PUT /api/carousel/[id] error:', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function DELETE(_req: NextRequest, context: RouteContext) {
  const authError = await requireAdmin()
  if (authError) return authError

  try {
    const { id } = await context.params
    const existing = await prisma.carouselSlide.findUnique({ where: { id } })
    if (!existing) {
      return NextResponse.json({ error: 'Slide not found' }, { status: 404 })
    }

    await prisma.carouselSlide.delete({ where: { id } })
    revalidatePath('/')

    return NextResponse.json({ success: true })
  } catch (err) {
    console.error('DELETE /api/carousel/[id] error:', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
