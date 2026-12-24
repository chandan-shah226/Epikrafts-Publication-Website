import { NextRequest, NextResponse } from 'next/server'
import { mkdir, writeFile } from 'fs/promises'
import path from 'path'
import crypto from 'crypto'
import { requireAdmin } from '@/lib/admin-guard'
import { uploadImage } from '@/lib/cloudinary'

const ALLOWED_TYPES: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/jpg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/avif': 'avif',
  'image/gif': 'gif',
}

const ALLOWED_EXT_FALLBACK: Record<string, string> = {
  '.jpg': 'jpg',
  '.jpeg': 'jpg',
  '.png': 'png',
  '.webp': 'webp',
  '.avif': 'avif',
  '.gif': 'gif',
}

const ALLOWED_FOLDERS = new Set(['covers', 'carousel', 'categories', 'previews'])
const MAX_FILE_SIZE = 10 * 1024 * 1024 // 10MB (supports high-res carousel banners)

function isPlaceholderValue(value?: string): boolean {
  if (!value) return true
  const v = value.trim().toLowerCase()
  return (
    v === '' ||
    v.startsWith('your-') ||
    v.includes('placeholder') ||
    v === 'changeme' ||
    v === 'change-me'
  )
}

function hasRealCloudinaryConfig(): boolean {
  return (
    !isPlaceholderValue(process.env.CLOUDINARY_CLOUD_NAME) &&
    !isPlaceholderValue(process.env.CLOUDINARY_API_KEY) &&
    !isPlaceholderValue(process.env.CLOUDINARY_API_SECRET)
  )
}

function resolveExtension(file: File): string | null {
  const fromMime = ALLOWED_TYPES[file.type.toLowerCase()]
  if (fromMime) return fromMime
  // Fallback if browser omits MIME type (occasionally happens on Windows)
  const fromName = ALLOWED_EXT_FALLBACK[path.extname(file.name).toLowerCase()]
  return fromName ?? null
}

export async function POST(req: NextRequest) {
  const authError = await requireAdmin()
  if (authError) return authError

  try {
    const formData = await req.formData()
    const file = formData.get('file')
    const rawFolder = String(formData.get('folder') ?? 'covers')
    const folder = ALLOWED_FOLDERS.has(rawFolder) ? rawFolder : 'covers'

    if (!(file instanceof File)) {
      return NextResponse.json({ error: 'No image file provided.' }, { status: 400 })
    }

    const ext = resolveExtension(file)
    if (!ext) {
      return NextResponse.json(
        { error: 'Invalid file type. Allowed formats: JPEG, PNG, WebP, AVIF, GIF.' },
        { status: 400 }
      )
    }

    if (file.size === 0) {
      return NextResponse.json({ error: 'Uploaded file is empty.' }, { status: 400 })
    }

    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { error: 'File is too large. Maximum allowed size is 10MB.' },
        { status: 400 }
      )
    }

    const arrayBuffer = await file.arrayBuffer()
    const buffer = Buffer.from(arrayBuffer)

    // Use Cloudinary when real credentials are configured
    if (hasRealCloudinaryConfig()) {
      const url = await uploadImage(buffer, folder)
      return NextResponse.json({ url, storage: 'cloudinary' })
    }

    // In serverless production (e.g. Vercel), local disk is ephemeral — require Cloudinary
    if (process.env.VERCEL) {
      return NextResponse.json(
        {
          error:
            'Image upload requires real CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET environment variables in production.',
        },
        { status: 503 }
      )
    }

    // Local development fallback: save validated image under uploads/<folder>/<uuid>.<ext>
    const filename = `${crypto.randomUUID()}.${ext}`
    const uploadDir = path.join(process.cwd(), 'uploads', folder)
    await mkdir(uploadDir, { recursive: true })
    await writeFile(path.join(uploadDir, filename), buffer)

    return NextResponse.json({
      url: `/api/uploads/${folder}/${filename}`,
      storage: 'local',
    })
  } catch (err) {
    console.error('POST /api/upload error:', err)
    const message =
      err instanceof Error && err.message
        ? `Image upload failed: ${err.message}`
        : 'Image upload failed. Please try again or paste a direct image URL.'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
