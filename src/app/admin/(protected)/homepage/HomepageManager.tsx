'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowUp, ArrowDown, Plus, X, Loader2, Check } from 'lucide-react'

interface SimpleBook {
  id: string
  title: string
  published: boolean
  categoryName: string | null
  featuredChildren: boolean
  featuredAdult: boolean
  featuredChildrenOrder: number | null
  featuredAdultOrder: number | null
}

interface HomepageConfigInput {
  childrenSectionTitle: string
  adultSectionTitle: string
  childrenViewAllUrl: string
  adultViewAllUrl: string
  childrenSectionEnabled: boolean
  adultSectionEnabled: boolean
}

interface HomepageManagerProps {
  initialConfig: HomepageConfigInput
  allBooks: SimpleBook[]
}

export default function HomepageManager({ initialConfig, allBooks }: HomepageManagerProps) {
  const router = useRouter()
  const [config, setConfig] = useState<HomepageConfigInput>(initialConfig)
  const [childrenIds, setChildrenIds] = useState<string[]>(() =>
    allBooks
      .filter((b) => b.featuredChildren)
      .sort((a, b) => (a.featuredChildrenOrder ?? 999) - (b.featuredChildrenOrder ?? 999))
      .map((b) => b.id)
  )
  const [adultIds, setAdultIds] = useState<string[]>(() =>
    allBooks
      .filter((b) => b.featuredAdult)
      .sort((a, b) => (a.featuredAdultOrder ?? 999) - (b.featuredAdultOrder ?? 999))
      .map((b) => b.id)
  )
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const bookMap = new Map(allBooks.map((b) => [b.id, b]))

  function moveId(list: string[], setList: (next: string[]) => void, idx: number, dir: -1 | 1) {
    const target = idx + dir
    if (target < 0 || target >= list.length) return
    const next = [...list]
    ;[next[idx], next[target]] = [next[target], next[idx]]
    setList(next)
  }

  function addId(list: string[], setList: (next: string[]) => void, id: string) {
    if (!id || list.includes(id)) return
    setList([...list, id])
  }

  function removeId(list: string[], setList: (next: string[]) => void, id: string) {
    setList(list.filter((item) => item !== id))
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    setIsSaving(true)
    setError('')
    setSuccess('')
    try {
      const res = await fetch('/api/homepage', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...config,
          childrenBookIds: childrenIds,
          adultBookIds: adultIds,
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? 'Failed to save homepage settings')
      setSuccess('Homepage configuration saved and published.')
      router.refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save homepage settings')
    } finally {
      setIsSaving(false)
    }
  }

  const availableChildren = allBooks.filter((b) => !childrenIds.includes(b.id))
  const availableAdults = allBooks.filter((b) => !adultIds.includes(b.id))

  return (
    <form onSubmit={handleSave} className="p-6 max-w-5xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-black text-gray-900" style={{ fontFamily: 'Poppins, sans-serif' }}>
          Homepage Management
        </h1>
        <p className="text-gray-500 text-sm mt-0.5">
          Control headings, visibility, View All destinations, and featured books for both Top Picks carousels.
        </p>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-red-700 text-sm">
          {error}
        </div>
      )}
      {success && (
        <div className="bg-green-50 border border-green-200 rounded-xl px-4 py-3 text-green-700 text-sm">
          {success}
        </div>
      )}

      {/* Children Section */}
      <section className="bg-white rounded-2xl border border-gray-100 p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-gray-900">Children&apos;s Section</h2>
            <p className="text-xs text-gray-500">Shown directly below the secondary navigation bar.</p>
          </div>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={config.childrenSectionEnabled}
              onChange={(e) =>
                setConfig((c) => ({ ...c, childrenSectionEnabled: e.target.checked }))
              }
              className="w-4 h-4 accent-yellow-400"
            />
            <span className="text-sm font-medium text-gray-800">Visible</span>
          </label>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">Section Heading</label>
            <input
              type="text"
              required
              value={config.childrenSectionTitle}
              onChange={(e) =>
                setConfig((c) => ({ ...c, childrenSectionTitle: e.target.value }))
              }
              className="w-full border border-gray-200 rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-yellow-400"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">View All URL</label>
            <input
              type="text"
              required
              value={config.childrenViewAllUrl}
              onChange={(e) =>
                setConfig((c) => ({ ...c, childrenViewAllUrl: e.target.value }))
              }
              className="w-full border border-gray-200 rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-yellow-400"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-2">
            Featured Books ({childrenIds.length})
          </label>
          {childrenIds.length === 0 ? (
            <p className="text-xs text-gray-400 py-3">No books selected yet.</p>
          ) : (
            <ul className="space-y-1.5 mb-3">
              {childrenIds.map((id, idx) => {
                const b = bookMap.get(id)
                if (!b) return null
                return (
                  <li
                    key={id}
                    className="flex items-center justify-between gap-2 px-3 py-2 bg-gray-50 rounded-xl border border-gray-100"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="text-xs font-bold text-gray-400 w-5">{idx + 1}</span>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-gray-900 truncate">{b.title}</p>
                        <p className="text-[11px] text-gray-500">
                          {b.categoryName ?? 'Uncategorised'}
                          {!b.published && ' · Draft (hidden publicly)'}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => moveId(childrenIds, setChildrenIds, idx, -1)}
                        disabled={idx === 0}
                        className="p-1 text-gray-400 hover:text-black disabled:opacity-30"
                      >
                        <ArrowUp className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveId(childrenIds, setChildrenIds, idx, 1)}
                        disabled={idx === childrenIds.length - 1}
                        className="p-1 text-gray-400 hover:text-black disabled:opacity-30"
                      >
                        <ArrowDown className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeId(childrenIds, setChildrenIds, id)}
                        className="p-1 text-gray-400 hover:text-red-500"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </li>
                )
              })}
            </ul>
          )}

          {availableChildren.length > 0 && (
            <div className="flex items-center gap-2">
              <Plus className="w-4 h-4 text-gray-400" />
              <select
                defaultValue=""
                onChange={(e) => {
                  addId(childrenIds, setChildrenIds, e.target.value)
                  e.target.value = ''
                }}
                className="flex-1 max-w-md border border-gray-200 rounded-xl px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-yellow-400"
              >
                <option value="">Add a book to Children&apos;s Top Picks...</option>
                {availableChildren.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.title} {!b.published ? '(Draft)' : ''}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
      </section>

      {/* Adult Section */}
      <section className="bg-white rounded-2xl border border-gray-100 p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-gray-900">Adult Section</h2>
            <p className="text-xs text-gray-500">Shown below the children&apos;s carousel on the homepage.</p>
          </div>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={config.adultSectionEnabled}
              onChange={(e) =>
                setConfig((c) => ({ ...c, adultSectionEnabled: e.target.checked }))
              }
              className="w-4 h-4 accent-yellow-400"
            />
            <span className="text-sm font-medium text-gray-800">Visible</span>
          </label>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">Section Heading</label>
            <input
              type="text"
              required
              value={config.adultSectionTitle}
              onChange={(e) => setConfig((c) => ({ ...c, adultSectionTitle: e.target.value }))}
              className="w-full border border-gray-200 rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-yellow-400"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">View All URL</label>
            <input
              type="text"
              required
              value={config.adultViewAllUrl}
              onChange={(e) => setConfig((c) => ({ ...c, adultViewAllUrl: e.target.value }))}
              className="w-full border border-gray-200 rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-yellow-400"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-2">
            Featured Books ({adultIds.length})
          </label>
          {adultIds.length === 0 ? (
            <p className="text-xs text-gray-400 py-3">No books selected yet.</p>
          ) : (
            <ul className="space-y-1.5 mb-3">
              {adultIds.map((id, idx) => {
                const b = bookMap.get(id)
                if (!b) return null
                return (
                  <li
                    key={id}
                    className="flex items-center justify-between gap-2 px-3 py-2 bg-gray-50 rounded-xl border border-gray-100"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="text-xs font-bold text-gray-400 w-5">{idx + 1}</span>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-gray-900 truncate">{b.title}</p>
                        <p className="text-[11px] text-gray-500">
                          {b.categoryName ?? 'Uncategorised'}
                          {!b.published && ' · Draft (hidden publicly)'}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => moveId(adultIds, setAdultIds, idx, -1)}
                        disabled={idx === 0}
                        className="p-1 text-gray-400 hover:text-black disabled:opacity-30"
                      >
                        <ArrowUp className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveId(adultIds, setAdultIds, idx, 1)}
                        disabled={idx === adultIds.length - 1}
                        className="p-1 text-gray-400 hover:text-black disabled:opacity-30"
                      >
                        <ArrowDown className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeId(adultIds, setAdultIds, id)}
                        className="p-1 text-gray-400 hover:text-red-500"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </li>
                )
              })}
            </ul>
          )}

          {availableAdults.length > 0 && (
            <div className="flex items-center gap-2">
              <Plus className="w-4 h-4 text-gray-400" />
              <select
                defaultValue=""
                onChange={(e) => {
                  addId(adultIds, setAdultIds, e.target.value)
                  e.target.value = ''
                }}
                className="flex-1 max-w-md border border-gray-200 rounded-xl px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-yellow-400"
              >
                <option value="">Add a book to Adult Top Picks...</option>
                {availableAdults.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.title} {!b.published ? '(Draft)' : ''}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
      </section>

      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={isSaving}
          className="inline-flex items-center gap-2 px-6 py-3 bg-yellow-400 text-black font-bold text-sm rounded-xl hover:bg-yellow-300 transition-colors disabled:opacity-60"
        >
          {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
          Save Homepage Configuration
        </button>
      </div>
    </form>
  )
}
