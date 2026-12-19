# EpiKrafts Publications

A modern publishing brand website and private admin dashboard built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, **Framer Motion**, **Prisma**, **PostgreSQL**, and **Auth.js / NextAuth**.

> **Not an e-commerce site.** All purchasing actions redirect visitors to each book's configured Amazon marketplace product listing.

## Features

### Public Website
- **Homepage** matching the 5-section brief:
  1. Navigation bar (Logo, Home, Top Picks, Categories, About Us, Search)
  2. Full-width black Hero Carousel (auto-rotation, pause on hover, swipe support, Framer Motion transitions)
  3. Secondary quick-navigation strip with crisp icons
  4. Top Picks for Children horizontal carousel
  5. Top Picks for Adults horizontal carousel
- **Categories** (`/categories`, `/categories/[slug]`)
- **Dedicated Book Pages** (`/books/[slug]`) with cover, interior preview gallery, specs, and Amazon marketplace links
- **Search** (`/search?q=...`)
- **Top Picks** (`/top-picks/children`, `/top-picks/adults`)
- **Brand Pages** (`/about`, `/contact`)
- **SEO**: Dynamic `sitemap.xml`, `robots.txt`, per-page metadata & Open Graph tags

### Private Admin Dashboard (`/admin`)
- Protected via server-side Auth.js session & role verification (plus optimistic cookie redirect in `src/proxy.ts`)
- **Dashboard** overview metrics (total books, published, drafts, categories, carousel slides, featured picks)
- **Books** CRUD: cover & interior preview uploads/URLs, details, publish/draft toggle, multi-marketplace Amazon URL management (US, UK, CA, AU, IN)
- **Categories** CRUD: add/edit/delete, image upload/URL, reorder, enable/disable
- **Carousel** CRUD: add/edit/delete, image upload/URL, CTA links, reorder, active toggle, live slide preview modal
- **Homepage Management**: independently choose & reorder featured books, toggle sections on/off, edit headings & View All URLs

## Getting Started

1. Install dependencies:
   ```bash
   npm install
   ```

2. Configure environment variables:
   Copy `.env.example` to `.env` (or `.env.local`) and fill in your PostgreSQL `DATABASE_URL`, `AUTH_SECRET` / `NEXTAUTH_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, and optional Cloudinary credentials.

3. Generate Prisma Client & push schema to PostgreSQL:
   ```bash
   npx prisma generate
   npx prisma db push
   ```

4. Seed the initial admin user, 5 categories, 4 hero slides, and sample books:
   ```bash
   npx tsx prisma/seed.ts
   ```

5. Start the development server:
   ```bash
   npm run dev
   ```
   - Public site: `http://localhost:3000`
   - Admin dashboard: `http://localhost:3000/admin`

## Security Notes
- Never commit `.env` or `.env.local`.
- All write API routes (`POST`, `PUT`, `DELETE`) verify an authenticated `admin` session server-side via `requireAdmin()`.
- Public API `GET` endpoints return only published books, enabled categories, and active carousel slides.
- Amazon URLs are validated server-side against allowed Amazon domains.
- Uploaded images are validated for MIME type (JPEG, PNG, WebP, AVIF) and size (max 5MB).
