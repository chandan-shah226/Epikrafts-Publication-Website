'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import { Upload, Plus, Trash2, Loader2, ExternalLink, Eye, EyeOff } from 'lucide-react'
import { AMAZON_MARKETPLACES } from '@/lib/utils'
import type { Book, AmazonLink, Category } from '@/types'

interface BookFormProps {
  book?: Book & { amazonLinks?: AmazonLink[] }
  categories: Category[]
  mode: 'new' | 'edit'
}

type AmazonLinkDraft = {
  id?: string
  marketplace: string
  url: string
}

export default function BookForm({ book, categories, mode }: BookFormProps) {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [coverPreview, setCoverPreview] = useState<string | null>(book?.coverImage ?? null)
  const [coverUrlInput, setCoverUrlInput] = useState<string>(book?.coverImage ?? '')
  const [coverFile, setCoverFile] = useState<File | null>(null)
  const [previewImages, setPreviewImages] = useState<string[]>(book?.previewImages ?? [])
  const [previewUrlInput, setPreviewUrlInput] = useState('')
  const [isUploadingPreview, setIsUploadingPreview] = useState(false)
  const [amazonLinks, setAmazonLinks] = useState<AmazonLinkDraft[]>(
    book?.amazonLinks ?? []
  )

  const [form, setForm] = useState({
    title: book?.title ?? '',
    description: book?.description ?? '',
    author: book?.author ?? 'EpiKrafts Publications',
    categoryId: book?.categoryId ?? '',
    ageGroup: book?.ageGroup ?? '',
    puzzleCount: book?.puzzleCount?.toString() ?? '',
    pageCount: book?.pageCount?.toString() ?? '',
    bookFormat: book?.bookFormat ?? '',
    published: book?.published ?? false,
    featuredChildren: book?.featuredChildren ?? false,
    featuredAdult: book?.featuredAdult ?? false,
    featuredOrder: book?.featuredOrder?.toString() ?? '',
  })

  function handleCoverChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setCoverFile(file)
    setCoverPreview(URL.createObjectURL(file))
  }

  async function handlePreviewUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setIsUploadingPreview(true)
    setError('')
    try {
      const fd = new FormData()
      fd.append('file', file)
      fd.append('folder', 'previews')
      const res = await fetch('/api/upload', { method: 'POST', body: fd })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? 'Preview upload failed')
      setPreviewImages((prev) => [...prev, data.url])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Preview upload failed')
    } finally {
      setIsUploadingPreview(false)
    }
  }

  function addPreviewUrl() {
    const trimmed = previewUrlInput.trim()
    if (!trimmed) return
    setPreviewImages((prev) => [...prev, trimmed])
    setPreviewUrlInput('')
  }

  function addAmazonLink() {
    const usedMarketplaces = amazonLinks.map((l) => l.marketplace)
    const next = AMAZON_MARKETPLACES.find((m) => !usedMarketplaces.includes(m.code))
    if (!next) return
    setAmazonLinks([...amazonLinks, { marketplace: next.code, url: '' }])
  }

  function updateAmazonLink(index: number, field: 'marketplace' | 'url', value: string) {
    const updated = [...amazonLinks]
    updated[index] = { ...updated[index], [field]: value }
    setAmazonLinks(updated)
  }

  function removeAmazonLink(index: number) {
    setAmazonLinks(amazonLinks.filter((_, i) => i !== index))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setIsLoading(true)
    setError('')

    try {
      let coverImageUrl = coverUrlInput.trim() || null

      // Upload cover image if changed
      if (coverFile) {
        const uploadForm = new FormData()
        uploadForm.append('file', coverFile)
        uploadForm.append('folder', 'covers')
        const uploadRes = await fetch('/api/upload', {
          method: 'POST',
          body: uploadForm,
        })
        const uploadData = await uploadRes.json()
        if (!uploadRes.ok) throw new Error(uploadData.error ?? 'Image upload failed')
        coverImageUrl = uploadData.url
      }

      const payload = {
        title: form.title,
        description: form.description,
        author: form.author,
        categoryId: form.categoryId || null,
        ageGroup: form.ageGroup || null,
        puzzleCount: form.puzzleCount ? parseInt(form.puzzleCount) : null,
        pageCount: form.pageCount ? parseInt(form.pageCount) : null,
        bookFormat: form.bookFormat || null,
        published: form.published,
        featuredChildren: form.featuredChildren,
        featuredAdult: form.featuredAdult,
        featuredOrder: form.featuredOrder ? parseInt(form.featuredOrder) : null,
        coverImage: coverImageUrl,
        previewImages,
        amazonLinks: amazonLinks.filter((l) => l.url.trim().length > 0),
      }

      const url = mode === 'new' ? '/api/books' : `/api/books/${book!.id}`
      const method = mode === 'new' ? 'POST' : 'PUT'

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error ?? 'Failed to save book')
      }

      router.push('/admin/books')
      router.refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
    } finally {
      setIsLoading(false)
    }
  }

  const usedMarketplaces = amazonLinks.map((l) => l.marketplace)
  const canAddMore = usedMarketplaces.length < AMAZON_MARKETPLACES.length

  return (
    <form onSubmit={handleSubmit} className="max-w-4xl mx-auto p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-black text-gray-900" style={{ fontFamily: 'Poppins, sans-serif' }}>
          {mode === 'new' ? 'Add New Book' : 'Edit Book'}
        </h1>
        <p className="text-gray-500 text-sm mt-1">
          {mode === 'new' ? 'Fill in the details to add a new publication.' : 'Update the book details below.'}
        </p>
      </div>

      {error && (
        <div className="mb-5 bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-red-700 text-sm">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Cover + Status */}
        <div className="space-y-5">
          {/* Cover Image */}
          <div className="bg-white rounded-2xl border border-gray-100 p-4">
            <h2 className="text-sm font-bold text-gray-900 mb-3">Book Cover</h2>
            <div className="relative aspect-[3/4] rounded-xl overflow-hidden bg-gray-100 mb-3">
              {coverPreview ? (
                <Image src={coverPreview} alt="Cover" fill className="object-cover" unoptimized />
              ) : (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-gray-400">
                  <Upload className="w-6 h-6" />
                  <span className="text-xs">No cover image</span>
                </div>
              )}
            </div>
            <label className="block w-full text-center px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-xl cursor-pointer hover:bg-gray-200 transition-colors mb-3">
              {coverPreview ? 'Replace Cover' : 'Upload Cover'}
              <input
                type="file"
                accept="image/*"
                onChange={handleCoverChange}
                className="hidden"
              />
            </label>
            <input
              type="text"
              value={coverUrlInput}
              onChange={(e) => {
                setCoverFile(null)
                setCoverUrlInput(e.target.value)
                setCoverPreview(e.target.value.trim() || null)
              }}
              placeholder="Or paste image URL (https://...)"
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-yellow-400"
            />
          </div>

          {/* Status */}
          <div className="bg-white rounded-2xl border border-gray-100 p-4 space-y-4">
            <h2 className="text-sm font-bold text-gray-900">Publication Status</h2>

            <label className="flex items-center justify-between cursor-pointer">
              <div>
                <span className="text-sm font-medium text-gray-900">Published</span>
                <p className="text-xs text-gray-500">Visible on the public website</p>
              </div>
              <div
                onClick={() => setForm((f) => ({ ...f, published: !f.published }))}
                className={`relative w-11 h-6 rounded-full transition-colors cursor-pointer ${
                  form.published ? 'bg-green-500' : 'bg-gray-200'
                }`}
              >
                <div
                  className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform ${
                    form.published ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </div>
            </label>

            <label className="flex items-center justify-between cursor-pointer">
              <div>
                <span className="text-sm font-medium text-gray-900">Featured (Children)</span>
                <p className="text-xs text-gray-500">Shows in children&apos;s section</p>
              </div>
              <div
                onClick={() => setForm((f) => ({ ...f, featuredChildren: !f.featuredChildren }))}
                className={`relative w-11 h-6 rounded-full transition-colors cursor-pointer ${
                  form.featuredChildren ? 'bg-yellow-400' : 'bg-gray-200'
                }`}
              >
                <div
                  className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform ${
                    form.featuredChildren ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </div>
            </label>

            <label className="flex items-center justify-between cursor-pointer">
              <div>
                <span className="text-sm font-medium text-gray-900">Featured (Adults)</span>
                <p className="text-xs text-gray-500">Shows in adult section</p>
              </div>
              <div
                onClick={() => setForm((f) => ({ ...f, featuredAdult: !f.featuredAdult }))}
                className={`relative w-11 h-6 rounded-full transition-colors cursor-pointer ${
                  form.featuredAdult ? 'bg-black' : 'bg-gray-200'
                }`}
              >
                <div
                  className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform ${
                    form.featuredAdult ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </div>
            </label>

            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Featured Order</label>
              <input
                type="number"
                value={form.featuredOrder}
                onChange={(e) => setForm((f) => ({ ...f, featuredOrder: e.target.value }))}
                placeholder="e.g. 1"
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-yellow-400"
              />
            </div>
          </div>
        </div>

        {/* Right: Book Details */}
        <div className="lg:col-span-2 space-y-5">
          {/* Basic Info */}
          <div className="bg-white rounded-2xl border border-gray-100 p-5 space-y-4">
            <h2 className="text-sm font-bold text-gray-900">Book Information</h2>

            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">
                Title <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={form.title}
                onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                required
                placeholder="Enter book title"
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-yellow-400"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Description</label>
              <textarea
                value={form.description}
                onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                rows={4}
                placeholder="Enter a compelling book description..."
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-yellow-400 resize-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Author</label>
                <input
                  type="text"
                  value={form.author}
                  onChange={(e) => setForm((f) => ({ ...f, author: e.target.value }))}
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-yellow-400"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Category</label>
                <select
                  value={form.categoryId}
                  onChange={(e) => setForm((f) => ({ ...f, categoryId: e.target.value }))}
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-yellow-400 bg-white"
                >
                  <option value="">— Select —</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Age Group</label>
                <input
                  type="text"
                  value={form.ageGroup}
                  onChange={(e) => setForm((f) => ({ ...f, ageGroup: e.target.value }))}
                  placeholder="e.g. 6-12 years"
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-yellow-400"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Book Format</label>
                <input
                  type="text"
                  value={form.bookFormat}
                  onChange={(e) => setForm((f) => ({ ...f, bookFormat: e.target.value }))}
                  placeholder="e.g. Paperback"
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-yellow-400"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Page Count</label>
                <input
                  type="number"
                  value={form.pageCount}
                  onChange={(e) => setForm((f) => ({ ...f, pageCount: e.target.value }))}
                  placeholder="e.g. 100"
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-yellow-400"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Puzzle / Activity Count</label>
                <input
                  type="number"
                  value={form.puzzleCount}
                  onChange={(e) => setForm((f) => ({ ...f, puzzleCount: e.target.value }))}
                  placeholder="e.g. 50"
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-yellow-400"
                />
              </div>
            </div>
          </div>

          {/* Preview Gallery */}
          <div className="bg-white rounded-2xl border border-gray-100 p-5 space-y-3">
            <h2 className="text-sm font-bold text-gray-900">Interior Preview Pages (Optional)</h2>
            <div className="flex gap-2">
              <input
                type="text"
                value={previewUrlInput}
                onChange={(e) => setPreviewUrlInput(e.target.value)}
                placeholder="Paste preview image URL..."
                className="flex-1 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-yellow-400"
              />
              <button
                type="button"
                onClick={addPreviewUrl}
                className="px-3 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg text-xs font-semibold text-gray-700"
              >
                Add URL
              </button>
              <label className="inline-flex items-center gap-1 px-3 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg text-xs font-semibold text-gray-700 cursor-pointer">
                {isUploadingPreview ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
                Upload
                <input
                  type="file"
                  accept="image/*"
                  onChange={handlePreviewUpload}
                  className="hidden"
                />
              </label>
            </div>
            {previewImages.length > 0 && (
              <div className="grid grid-cols-3 sm:grid-cols-5 gap-2 pt-1">
                {previewImages.map((img, i) => (
                  <div key={`${img}-${i}`} className="relative aspect-square rounded-lg overflow-hidden bg-gray-100 group">
                    <Image src={img} alt={`Preview ${i + 1}`} fill className="object-cover" unoptimized />
                    <button
                      type="button"
                      onClick={() => setPreviewImages((prev) => prev.filter((_, idx) => idx !== i))}
                      className="absolute top-1 right-1 p-1 rounded bg-black/70 text-white opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Amazon Links */}
          <div className="bg-white rounded-2xl border border-gray-100 p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-bold text-gray-900">Amazon Links</h2>
              {canAddMore && (
                <button
                  type="button"
                  onClick={addAmazonLink}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-yellow-600 hover:text-yellow-700"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add Marketplace
                </button>
              )}
            </div>

            {amazonLinks.length === 0 && (
              <p className="text-sm text-gray-400 text-center py-4">
                No Amazon links added yet. Click &ldquo;Add Marketplace&rdquo; to add one.
              </p>
            )}

            <div className="space-y-3">
              {amazonLinks.map((link, i) => (
                <div key={i} className="flex gap-2 items-start">
                  <select
                    value={link.marketplace}
                    onChange={(e) => updateAmazonLink(i, 'marketplace', e.target.value)}
                    className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-yellow-400 bg-white flex-shrink-0 w-32"
                  >
                    {AMAZON_MARKETPLACES.map((mp) => (
                      <option
                        key={mp.code}
                        value={mp.code}
                        disabled={usedMarketplaces.includes(mp.code) && mp.code !== link.marketplace}
                      >
                        {mp.code} — {mp.domain}
                      </option>
                    ))}
                  </select>
                  <div className="flex-1 relative">
                    <input
                      type="url"
                      value={link.url}
                      onChange={(e) => updateAmazonLink(i, 'url', e.target.value)}
                      placeholder="https://www.amazon.com/dp/..."
                      className="w-full border border-gray-200 rounded-lg px-3 py-2 pr-8 text-sm focus:outline-none focus:ring-2 focus:ring-yellow-400"
                    />
                    {link.url && (
                      <a
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-blue-600"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => removeAmazonLink(i)}
                    className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors flex-shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Footer Actions */}
      <div className="flex items-center gap-3 mt-6 pt-5 border-t border-gray-100">
        <button
          type="submit"
          disabled={isLoading}
          className="inline-flex items-center gap-2 px-6 py-3 bg-yellow-400 text-black font-bold text-sm rounded-xl hover:bg-yellow-300 transition-colors disabled:opacity-70 disabled:cursor-not-allowed"
        >
          {isLoading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Saving...
            </>
          ) : (
            mode === 'new' ? 'Add Book' : 'Save Changes'
          )}
        </button>
        <button
          type="button"
          onClick={() => router.back()}
          className="px-6 py-3 border border-gray-200 text-gray-700 font-medium text-sm rounded-xl hover:border-gray-400 transition-colors"
        >
          Cancel
        </button>

        {mode === 'edit' && book?.published && (
          <a
            href={`/books/${book.slug}`}
            target="_blank"
            rel="noopener noreferrer"
            className="ml-auto inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-black transition-colors"
          >
            <Eye className="w-4 h-4" />
            View Live
          </a>
        )}
        {mode === 'edit' && !book?.published && (
          <span className="ml-auto inline-flex items-center gap-1.5 text-sm text-gray-400">
            <EyeOff className="w-4 h-4" />
            Not published
          </span>
        )}
      </div>
    </form>
  )
}

