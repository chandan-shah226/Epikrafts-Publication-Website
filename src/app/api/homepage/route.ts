import { NextRequest, NextResponse } from 'next/server'
import { revalidatePath } from 'next/cache'
import { prisma } from '@/lib/prisma'
import { requireAdmin } from '@/lib/admin-guard'
import { isSafeUrlOrPath } from '@/lib/utils'
import { z } from 'zod'

const homepageSchema = z.object({
  childrenSectionTitle: z.string().trim().min(1).max(120),
  adultSectionTitle: z.string().trim().min(1).max(120),
  childrenViewAllUrl: z
    .string()
    .trim()
    .min(1)
    .max(500)
    .refine(isSafeUrlOrPath, 'Invalid URL'),
  adultViewAllUrl: z
    .string()
    .trim()
    .min(1)
    .max(500)
    .refine(isSafeUrlOrPath, 'Invalid URL'),
  childrenSectionEnabled: z.boolean(),
  adultSectionEnabled: z.boolean(),
  childrenBookIds: z.array(z.string()).default([]),
  adultBookIds: z.array(z.string()).default([]),
})

export async function GET() {
  try {
    const config = await prisma.homepageConfig.findFirst()
    return NextResponse.json(
      config ?? {
        childrenSectionTitle: 'Top Picks for Children',
        adultSectionTitle: 'Top Picks for Adults',
        childrenViewAllUrl: '/top-picks/children',
        adultViewAllUrl: '/top-picks/adults',
        childrenSectionEnabled: true,
        adultSectionEnabled: true,
      }
    )
  } catch (err) {
    console.error('GET /api/homepage error:', err)
    return NextResponse.json({ error: 'Failed to load homepage config' }, { status: 500 })
  }
}

export async function PUT(req: NextRequest) {
  const authError = await requireAdmin()
  if (authError) return authError

  try {
    const body = await req.json()
    const data = homepageSchema.parse(body)
    const { childrenBookIds, adultBookIds, ...configData } = data

    const result = await prisma.$transaction(async (tx) => {
      const existing = await tx.homepageConfig.findFirst()
      const config = existing
        ? await tx.homepageConfig.update({
            where: { id: existing.id },
            data: configData,
          })
        : await tx.homepageConfig.create({
            data: configData,
          })

      // Reset featured flags & order independently
      await tx.book.updateMany({
        data: { featuredChildren: false, featuredChildrenOrder: null },
      })
      for (let i = 0; i < childrenBookIds.length; i++) {
        await tx.book.updateMany({
          where: { id: childrenBookIds[i] },
          data: {
            featuredChildren: true,
            featuredChildrenOrder: i + 1,
          },
        })
      }

      await tx.book.updateMany({
        data: { featuredAdult: false, featuredAdultOrder: null },
      })
      for (let i = 0; i < adultBookIds.length; i++) {
        await tx.book.updateMany({
          where: { id: adultBookIds[i] },
          data: {
            featuredAdult: true,
            featuredAdultOrder: i + 1,
          },
        })
      }

      return config
    })

    revalidatePath('/')
    revalidatePath('/top-picks/children')
    revalidatePath('/top-picks/adults')

    return NextResponse.json(result)
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: err.issues[0]?.message ?? 'Invalid input' }, { status: 400 })
    }
    console.error('PUT /api/homepage error:', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
