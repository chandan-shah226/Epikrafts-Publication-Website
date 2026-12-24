'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import {
  PlusCircle,
  Pencil,
  Trash2,
  ArrowUp,
  ArrowDown,
  Loader2,
  Upload,
  Eye,
  X,
  Check,
} from 'lucide-react'
import type { CarouselSlide } from '@/types'

interface CarouselManagerProps {
  initialSlides: CarouselSlide[]
}

const EMPTY_FORM = {
  heading: '',
  subheading: '',
  highlightedText: '',
  description: '',
  backgroundImage: '',
  primaryBtnText: '',
  primaryBtnUrl: '',
  secondaryBtnText: '',
  secondaryBtnUrl: '',
  order: 1,
  active: true,
}

export default function CarouselManager({ initialSlides }: CarouselManagerProps) {
  const router = useRouter()
  const [slides, setSlides] = useState<CarouselSlide[]>(initialSlides)
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [previewSlide, setPreviewSlide] = useState<typeof EMPTY_FORM | null>(null)
  const [isSaving, setIsSaving] = useState(false)
  const [isUploading, setIsUploading] = useState(false)
  const [error, setError] = useState('')
  const [uploadError, setUploadError] = useState('')
  const [previewImgError, setPreviewImgError] = useState(false)
  const [success, setSuccess] = useState('')
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null)
  const [form, setForm] = useState(EMPTY_FORM)

  function openNew() {
    setEditingId(null)
    setForm({ ...EMPTY_FORM, order: slides.length + 1 })
    setError('')
    setUploadError('')
    setPreviewImgError(false)
    setShowForm(true)
  }

  function openEdit(s: CarouselSlide) {
    setEditingId(s.id)
    setForm({
      heading: s.heading,
      subheading: s.subheading ?? '',
      highlightedText: s.highlightedText ?? '',
      description: s.description ?? '',
      backgroundImage: s.backgroundImage ?? '',
      primaryBtnText: s.primaryBtnText ?? '',
      primaryBtnUrl: s.primaryBtnUrl ?? '',
      secondaryBtnText: s.secondaryBtnText ?? '',
      secondaryBtnUrl: s.secondaryBtnUrl ?? '',
      order: s.order,
      active: s.active,
    })
    setError('')
    setUploadError('')
    setPreviewImgError(false)
    setShowForm(true)
  }

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setIsUploading(true)
    setError('')
    setUploadError('')
    setPreviewImgError(false)
    try {
      const fd = new FormData()
      fd.append('file', file)
      fd.append('folder', 'carousel')
      const res = await fetch('/api/upload', { method: 'POST', body: fd })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.error ?? 'Upload failed')
      setForm((f) => ({ ...f, backgroundImage: data.url }))
      setSuccess(
        data.storage === 'local'
          ? 'Image uploaded locally. Click Save/Create Slide to apply.'
          : 'Image uploaded. Click Save/Create Slide to apply.'
      )
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Upload failed'
      setUploadError(msg)
      setError(msg)
    } finally {
      setIsUploading(false)
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setIsSaving(true)
    setError('')
    setSuccess('')

    try {
      const url = editingId ? `/api/carousel/${editingId}` : '/api/carousel'
      const method = editingId ? 'PUT' : 'POST'
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          heading: form.heading,
          subheading: form.subheading || null,
          highlightedText: form.highlightedText || null,
          description: form.description || null,
          backgroundImage: form.backgroundImage || null,
          primaryBtnText: form.primaryBtnText || null,
          primaryBtnUrl: form.primaryBtnUrl || null,
          secondaryBtnText: form.secondaryBtnText || null,
          secondaryBtnUrl: form.secondaryBtnUrl || null,
          order: Number(form.order) || 0,
          active: form.active,
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? 'Failed to save slide')

      if (editingId) {
        setSlides((prev) =>
          prev.map((s) => (s.id === editingId ? data : s)).sort((a, b) => a.order - b.order)
        )
        setSuccess('Slide updated.')
      } else {
        setSlides((prev) => [...prev, data].sort((a, b) => a.order - b.order))
        setSuccess('Slide created.')
      }

      setShowForm(false)
      setEditingId(null)
      router.refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save slide')
    } finally {
      setIsSaving(false)
    }
  }

  async function toggleActive(slide: CarouselSlide) {
    try {
      const res = await fetch(`/api/carousel/${slide.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ active: !slide.active }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? 'Failed to update slide')
      setSlides((prev) => prev.map((s) => (s.id === slide.id ? data : s)))
      router.refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update slide')
    }
  }

  async function moveSlide(index: number, direction: -1 | 1) {
    const target = index + direction
    if (target < 0 || target >= slides.length) return
    const next = [...slides]
    ;[next[index], next[target]] = [next[target], next[index]]
    const reordered = next.map((s, idx) => ({ ...s, order: idx + 1 }))
    setSlides(reordered)

    try {
      await Promise.all([
        fetch(`/api/carousel/${reordered[index].id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ order: reordered[index].order }),
        }),
        fetch(`/api/carousel/${reordered[target].id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ order: reordered[target].order }),
        }),
      ])
      router.refresh()
    } catch {
      setError('Failed to save slide order.')
    }
  }

  async function handleDelete(id: string) {
    try {
      const res = await fetch(`/api/carousel/${id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error('Failed to delete slide')
      setSlides((prev) => prev.filter((s) => s.id !== id))
      setConfirmDeleteId(null)
      setSuccess('Slide deleted.')
      router.refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete slide')
    }
  }

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-6 gap-4">
        <div>
          <h1 className="text-2xl font-black text-gray-900" style={{ fontFamily: 'Poppins, sans-serif' }}>
            Hero Carousel
          </h1>
          <p className="text-gray-500 text-sm mt-0.5">
            Manage promotional slides displayed at the top of the homepage.
          </p>
        </div>
        <button
          onClick={openNew}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-yellow-400 text-black font-bold text-sm rounded-xl hover:bg-yellow-300 transition-colors"
        >
          <PlusCircle className="w-4 h-4" />
          Add Slide
        </button>
      </div>

      {error && (
        <div className="mb-4 bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-red-700 text-sm">
          {error}
        </div>
      )}
      {success && (
        <div className="mb-4 bg-green-50 border border-green-200 rounded-xl px-4 py-3 text-green-700 text-sm">
          {success}
        </div>
      )}

      {/* Slide Preview Modal */}
      {previewSlide && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
          <div className="w-full max-w-4xl bg-black rounded-2xl overflow-hidden border border-gray-700 shadow-2xl">
            <div className="flex items-center justify-between px-4 py-2.5 bg-gray-900 border-b border-gray-800">
              <span className="text-xs font-bold text-gray-300 uppercase tracking-wider">
                Live Slide Preview
              </span>
              <button
                onClick={() => setPreviewSlide(null)}
                className="text-gray-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="relative h-80 sm:h-96 bg-black flex items-center overflow-hidden">
              {previewSlide.backgroundImage && (
                <>
                  <Image
                    src={previewSlide.backgroundImage}
                    alt={previewSlide.heading}
                    fill
                    className="object-cover"
                    unoptimized
                  />
                  <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/50 to-black/20" />
                </>
              )}
              <div className="relative z-10 px-8 sm:px-12 max-w-xl">
                {previewSlide.subheading && (
                  <p className="text-yellow-400 text-xs font-bold uppercase tracking-widest mb-2">
                    {previewSlide.subheading}
                  </p>
                )}
                <h2
                  className="text-3xl sm:text-4xl font-black text-white mb-2"
                  style={{ fontFamily: 'Poppins, sans-serif' }}
                >
                  {previewSlide.heading || 'Slide Heading'}
                </h2>
                {previewSlide.highlightedText && (
                  <p
                    className="text-2xl font-semibold mb-3"
                    style={{ fontFamily: 'Caveat, cursive', color: '#f5c518' }}
                  >
                    {previewSlide.highlightedText}
                  </p>
                )}
                {previewSlide.description && (
                  <p className="text-sm text-gray-300 mb-5">{previewSlide.description}</p>
                )}
                <div className="flex flex-wrap gap-2">
                  {previewSlide.primaryBtnText && (
                    <span className="px-5 py-2 bg-yellow-400 text-black text-xs font-bold rounded-full">
                      {previewSlide.primaryBtnText}
                    </span>
                  )}
                  {previewSlide.secondaryBtnText && (
                    <span className="px-5 py-2 border border-white/40 text-white text-xs font-semibold rounded-full">
                      {previewSlide.secondaryBtnText}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add / Edit Form */}
      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="mb-6 bg-white rounded-2xl border border-gray-200 p-5 space-y-4 shadow-sm"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-gray-900">
              {editingId ? 'Edit Slide' : 'New Carousel Slide'}
            </h2>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setPreviewSlide({ ...form })}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-black text-yellow-400 rounded-lg hover:bg-gray-800"
              >
                <Eye className="w-3.5 h-3.5" />
                Preview
              </button>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="p-1.5 text-gray-400 hover:text-gray-700 rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Heading <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                value={form.heading}
                onChange={(e) => setForm((f) => ({ ...f, heading: e.target.value }))}
                placeholder="e.g. Welcome to EpiKrafts"
                className="w-full border border-gray-200 rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-yellow-400"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Subheading</label>
              <input
                type="text"
                value={form.subheading}
                onChange={(e) => setForm((f) => ({ ...f, subheading: e.target.value }))}
                placeholder="e.g. Independent Publishing House"
                className="w-full border border-gray-200 rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-yellow-400"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Highlighted Accent Text
              </label>
              <input
                type="text"
                value={form.highlightedText}
                onChange={(e) => setForm((f) => ({ ...f, highlightedText: e.target.value }))}
                placeholder="e.g. Books That Inspire Curiosity"
                className="w-full border border-gray-200 rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-yellow-400"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Display Order</label>
              <input
                type="number"
                value={form.order}
                onChange={(e) => setForm((f) => ({ ...f, order: parseInt(e.target.value) || 0 }))}
                className="w-full border border-gray-200 rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-yellow-400"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">Description</label>
            <textarea
              rows={2}
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              className="w-full border border-gray-200 rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-yellow-400 resize-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              Background Image URL (or upload)
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={form.backgroundImage}
                onChange={(e) => {
                  setPreviewImgError(false)
                  setUploadError('')
                  setForm((f) => ({ ...f, backgroundImage: e.target.value }))
                }}
                placeholder="https://... or upload an image file"
                className="flex-1 border border-gray-200 rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-yellow-400"
              />
              <label className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-gray-100 hover:bg-gray-200 rounded-xl text-xs font-semibold text-gray-700 cursor-pointer whitespace-nowrap">
                {isUploading ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Upload className="w-3.5 h-3.5" />
                )}
                {isUploading ? 'Uploading...' : 'Upload'}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/avif,image/gif"
                  onChange={handleImageUpload}
                  disabled={isUploading}
                  className="hidden"
                />
              </label>
            </div>
            {uploadError && (
              <p className="mt-1.5 text-xs text-red-600 font-medium">{uploadError}</p>
            )}
            {form.backgroundImage && (
              <div className="mt-3 flex items-center gap-3 p-2 bg-gray-50 rounded-xl border border-gray-200">
                <div className="relative w-32 h-16 rounded-lg overflow-hidden bg-black flex-shrink-0">
                  {previewImgError ? (
                    <div className="w-full h-full flex items-center justify-center text-[10px] text-red-300 px-2 text-center">
                      Could not load image
                    </div>
                  ) : (
                    <Image
                      src={form.backgroundImage}
                      alt="Selected slide background"
                      fill
                      className="object-cover"
                      unoptimized
                      onError={() => setPreviewImgError(true)}
                    />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium text-gray-700 truncate">
                    {form.backgroundImage}
                  </p>
                  <p className="text-[11px] text-gray-500">
                    {previewImgError
                      ? 'Check that this URL points directly to an image file.'
                      : 'Image ready. Click Save/Create Slide to keep it.'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setPreviewImgError(false)
                    setForm((f) => ({ ...f, backgroundImage: '' }))
                  }}
                  className="px-2.5 py-1 text-xs font-medium text-gray-600 hover:text-red-600 rounded-lg hover:bg-red-50"
                >
                  Remove
                </button>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Primary CTA Text
              </label>
              <input
                type="text"
                value={form.primaryBtnText}
                onChange={(e) => setForm((f) => ({ ...f, primaryBtnText: e.target.value }))}
                placeholder="e.g. Explore Our Books"
                className="w-full border border-gray-200 rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-yellow-400"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Primary CTA URL
              </label>
              <input
                type="text"
                value={form.primaryBtnUrl}
                onChange={(e) => setForm((f) => ({ ...f, primaryBtnUrl: e.target.value }))}
                placeholder="/categories"
                className="w-full border border-gray-200 rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-yellow-400"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Secondary CTA Text
              </label>
              <input
                type="text"
                value={form.secondaryBtnText}
                onChange={(e) => setForm((f) => ({ ...f, secondaryBtnText: e.target.value }))}
                placeholder="e.g. Top Picks"
                className="w-full border border-gray-200 rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-yellow-400"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Secondary CTA URL
              </label>
              <input
                type="text"
                value={form.secondaryBtnUrl}
                onChange={(e) => setForm((f) => ({ ...f, secondaryBtnUrl: e.target.value }))}
                placeholder="/top-picks/children"
                className="w-full border border-gray-200 rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-yellow-400"
              />
            </div>
          </div>

          <label className="flex items-center gap-2.5 cursor-pointer">
            <input
              type="checkbox"
              checked={form.active}
              onChange={(e) => setForm((f) => ({ ...f, active: e.target.checked }))}
              className="w-4 h-4 accent-yellow-400"
            />
            <span className="text-sm font-medium text-gray-800">Active on homepage carousel</span>
          </label>

          <div className="flex items-center gap-3 pt-2">
            <button
              type="submit"
              disabled={isSaving}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-yellow-400 text-black font-bold text-sm rounded-xl hover:bg-yellow-300 transition-colors disabled:opacity-60"
            >
              {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
              {editingId ? 'Save Changes' : 'Create Slide'}
            </button>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="px-5 py-2.5 border border-gray-200 text-gray-700 font-medium text-sm rounded-xl hover:border-gray-400 transition-colors"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Slides List */}
      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
        {slides.length === 0 ? (
          <div className="p-16 text-center text-gray-400 text-sm">
            No custom slides yet. Default slides are currently shown on the homepage. Click &ldquo;Add Slide&rdquo; to create your first custom slide.
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {slides.map((slide, idx) => (
              <div
                key={slide.id}
                className="flex flex-col sm:flex-row sm:items-center gap-4 p-4 hover:bg-gray-50 transition-colors"
              >
                <div className="w-full sm:w-28 h-16 rounded-lg overflow-hidden bg-black flex-shrink-0 relative">
                  {slide.backgroundImage ? (
                    <Image
                      src={slide.backgroundImage}
                      alt={slide.heading}
                      fill
                      className="object-cover opacity-80"
                      sizes="112px"
                      unoptimized
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-[10px] text-gray-500">
                      Black BG
                    </div>
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-bold text-gray-900 truncate">{slide.heading}</p>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        slide.active
                          ? 'bg-green-100 text-green-700'
                          : 'bg-gray-100 text-gray-500'
                      }`}
                    >
                      {slide.active ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                  {slide.highlightedText && (
                    <p className="text-xs text-yellow-700 font-medium truncate">
                      {slide.highlightedText}
                    </p>
                  )}
                  <p className="text-xs text-gray-400 truncate">
                    {slide.primaryBtnText ? `CTA: ${slide.primaryBtnText}` : 'No primary CTA'}
                  </p>
                </div>

                <div className="flex items-center gap-1 flex-shrink-0">
                  <button
                    onClick={() =>
                      setPreviewSlide({
                        heading: slide.heading,
                        subheading: slide.subheading ?? '',
                        highlightedText: slide.highlightedText ?? '',
                        description: slide.description ?? '',
                        backgroundImage: slide.backgroundImage ?? '',
                        primaryBtnText: slide.primaryBtnText ?? '',
                        primaryBtnUrl: slide.primaryBtnUrl ?? '',
                        secondaryBtnText: slide.secondaryBtnText ?? '',
                        secondaryBtnUrl: slide.secondaryBtnUrl ?? '',
                        order: slide.order,
                        active: slide.active,
                      })
                    }
                    className="p-2 text-gray-400 hover:text-black hover:bg-gray-100 rounded-lg"
                    title="Preview slide"
                  >
                    <Eye className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => moveSlide(idx, -1)}
                    disabled={idx === 0}
                    className="p-1.5 text-gray-400 hover:text-black rounded-lg disabled:opacity-30"
                    title="Move up"
                  >
                    <ArrowUp className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => moveSlide(idx, 1)}
                    disabled={idx === slides.length - 1}
                    className="p-1.5 text-gray-400 hover:text-black rounded-lg disabled:opacity-30"
                    title="Move down"
                  >
                    <ArrowDown className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => toggleActive(slide)}
                    className="px-2.5 py-1 text-xs font-medium border border-gray-200 rounded-lg hover:border-black transition-colors ml-1"
                  >
                    {slide.active ? 'Deactivate' : 'Activate'}
                  </button>
                  <button
                    onClick={() => openEdit(slide)}
                    className="p-2 text-gray-400 hover:text-black hover:bg-gray-100 rounded-lg"
                    title="Edit"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  {confirmDeleteId === slide.id ? (
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => handleDelete(slide.id)}
                        className="text-[11px] font-bold text-red-600 px-2 py-1 bg-red-50 rounded hover:bg-red-100"
                      >
                        Confirm
                      </button>
                      <button
                        onClick={() => setConfirmDeleteId(null)}
                        className="text-[11px] text-gray-500 px-2 py-1 hover:bg-gray-100 rounded"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => setConfirmDeleteId(slide.id)}
                      className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg"
                      title="Delete"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
