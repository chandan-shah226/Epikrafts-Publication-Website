import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export function formatDate(date: Date): string {
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date)
}

export const AMAZON_MARKETPLACES = [
  { code: 'US', label: 'Amazon US', domain: 'amazon.com' },
  { code: 'UK', label: 'Amazon UK', domain: 'amazon.co.uk' },
  { code: 'CA', label: 'Amazon Canada', domain: 'amazon.ca' },
  { code: 'AU', label: 'Amazon Australia', domain: 'amazon.com.au' },
  { code: 'IN', label: 'Amazon India', domain: 'amazon.in' },
] as const

export type MarketplaceCode = typeof AMAZON_MARKETPLACES[number]['code']

const ALLOWED_AMAZON_HOSTS = [
  'amazon.com',
  'www.amazon.com',
  'amzn.to',
  'amzn.com',
  'amazon.co.uk',
  'www.amazon.co.uk',
  'amazon.ca',
  'www.amazon.ca',
  'amazon.com.au',
  'www.amazon.com.au',
  'amazon.in',
  'www.amazon.in',
  'amazon.de',
  'www.amazon.de',
  'amazon.fr',
  'www.amazon.fr',
  'amazon.es',
  'www.amazon.es',
  'amazon.it',
  'www.amazon.it',
  'amazon.co.jp',
  'www.amazon.co.jp',
]

export function isValidAmazonUrl(urlString: string): boolean {
  try {
    const parsed = new URL(urlString)
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return false
    const host = parsed.hostname.toLowerCase()
    return (
      ALLOWED_AMAZON_HOSTS.includes(host) ||
      host.endsWith('.amazon.com') ||
      host.endsWith('.amazon.co.uk') ||
      host.endsWith('.amazon.ca') ||
      host.endsWith('.amazon.com.au') ||
      host.endsWith('.amazon.in')
    )
  } catch {
    return false
  }
}

export function isSafeUrlOrPath(value: string): boolean {
  if (!value) return true
  if (value.startsWith('/') && !value.startsWith('//')) return true
  try {
    const parsed = new URL(value)
    return parsed.protocol === 'https:' || parsed.protocol === 'http:'
  } catch {
    return false
  }
}

export function getSiteUrl(): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL || process.env.NEXTAUTH_URL
  if (configured) return configured.replace(/\/+$/, '')
  return 'https://epikrafts.com'
}
