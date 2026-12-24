import { NextRequest, NextResponse } from 'next/server'
import { readFile } from 'fs/promises'
import path from 'path'

const ALLOWED_FOLDERS = new Set(['covers', 'carousel', 'categories', 'previews'])
const FILENAME_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(jpg|png|webp|avif|gif)$/

const CONTENT_TYPES: Record<string, string> = {
  jpg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  avif: 'image/avif',
  gif: 'image/gif',
}

interface RouteContext {
  params: Promise<{ folder: string; filename: string }>
}

export async function GET(_req: NextRequest, context: RouteContext) {
  try {
    const { folder, filename } = await context.params

    if (!ALLOWED_FOLDERS.has(folder) || !FILENAME_PATTERN.test(filename)) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 })
    }

    const ext = filename.split('.').pop() ?? ''
    const contentType = CONTENT_TYPES[ext]
    if (!contentType) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 })
    }

    const filePath = path.join(process.cwd(), 'uploads', folder, filename)
    const data = await readFile(filePath)

    return new NextResponse(data, {
      status: 200,
      headers: {
        'Content-Type': contentType,
        'Cache-Control': 'public, max-age=31536000, immutable',
        'X-Content-Type-Options': 'nosniff',
      },
    })
  } catch {
    return NextResponse.json({ error: 'Image not found' }, { status: 404 })
  }
}
