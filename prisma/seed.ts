import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('Seeding EpiKrafts Publications database...')

  // 1. Admin user (from environment variables — never hardcode secrets in production)
  const adminEmail = process.env.ADMIN_EMAIL
  const adminPassword = process.env.ADMIN_PASSWORD

  if (adminEmail && adminPassword) {
    const passwordHash = await bcrypt.hash(adminPassword, 12)
    await prisma.adminUser.upsert({
      where: { email: adminEmail.toLowerCase().trim() },
      update: { passwordHash },
      create: {
        email: adminEmail.toLowerCase().trim(),
        passwordHash,
      },
    })
    console.log(`Admin user ensured for: ${adminEmail}`)
  } else {
    console.warn(
      'Skipping admin user creation: set ADMIN_EMAIL and ADMIN_PASSWORD in your environment to seed the admin account.'
    )
  }

  // 2. Homepage Config
  const existingConfig = await prisma.homepageConfig.findFirst()
  if (!existingConfig) {
    await prisma.homepageConfig.create({
      data: {
        childrenSectionTitle: 'Top Picks for Children',
        adultSectionTitle: 'Top Picks for Adults',
        childrenViewAllUrl: '/top-picks/children',
        adultViewAllUrl: '/top-picks/adults',
        childrenSectionEnabled: true,
        adultSectionEnabled: true,
      },
    })
    console.log('Created default homepage configuration.')
  }

  // 3. Initial 5 Categories
  const categoryData = [
    {
      name: "Children's Activities",
      slug: 'childrens-activities',
      description:
        'Screen-free activity books designed to spark curiosity, creativity, and enjoyable learning for young minds.',
      image: 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=1200&q=80',
      order: 1,
      enabled: true,
    },
    {
      name: 'Adult Puzzles',
      slug: 'adult-puzzles',
      description:
        'Thoughtfully organized word searches, logic challenges, and brain games crafted for relaxing focus.',
      image: 'https://images.unsplash.com/photo-1457369804613-52c61a468e7d?w=1200&q=80',
      order: 2,
      enabled: true,
    },
    {
      name: 'Geography & Discovery',
      slug: 'geography-and-discovery',
      description:
        'Explore continents, capitals, landmarks, and cultures through engaging map-based puzzles and discovery challenges.',
      image: 'https://images.unsplash.com/photo-1526778548025-fa2f459cd5c1?w=1200&q=80',
      order: 3,
      enabled: true,
    },
    {
      name: 'Seasonal & Holidays',
      slug: 'seasonal-and-holidays',
      description:
        'Festive activity collections and puzzle books tailored for family gatherings and holiday downtime.',
      image: 'https://images.unsplash.com/photo-1512909006721-3d6018887383?w=1200&q=80',
      order: 4,
      enabled: true,
    },
    {
      name: 'Educational & Learning',
      slug: 'educational-and-learning',
      description:
        'Structured educational titles built to support curiosity, vocabulary, reasoning, and independent exploration.',
      image: 'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=1200&q=80',
      order: 5,
      enabled: true,
    },
  ]

  const categoryMap = new Map<string, string>()
  for (const cat of categoryData) {
    const record = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: {},
      create: cat,
    })
    categoryMap.set(cat.slug, record.id)
  }
  console.log(`Ensured ${categoryData.length} categories.`)

  // 4. Hero Carousel Slides (only seed if empty)
  const slideCount = await prisma.carouselSlide.count()
  if (slideCount === 0) {
    await prisma.carouselSlide.createMany({
      data: [
        {
          heading: 'Welcome to EpiKrafts',
          subheading: 'Independent Publishing House',
          highlightedText: 'Books That Inspire Curiosity',
          description:
            'Carefully crafted publications for children and adults — from creative activity books to engaging brain games.',
          backgroundImage: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?w=1920&q=80',
          primaryBtnText: 'Explore Our Books',
          primaryBtnUrl: '/categories',
          secondaryBtnText: 'Top Picks',
          secondaryBtnUrl: '/top-picks/children',
          order: 1,
          active: true,
        },
        {
          heading: "Children's Activity Books",
          subheading: 'Play & Discovery',
          highlightedText: 'Screen-Free Entertainment',
          description:
            'Thoughtfully organized activity collections designed to spark imagination and encourage joyful learning.',
          backgroundImage: 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=1920&q=80',
          primaryBtnText: "View Children's Picks",
          primaryBtnUrl: '/top-picks/children',
          secondaryBtnText: 'All Categories',
          secondaryBtnUrl: '/categories',
          order: 2,
          active: true,
        },
        {
          heading: 'Adult Puzzles & Brain Games',
          subheading: 'Challenge Your Mind',
          highlightedText: 'Hours of Thoughtful Focus',
          description:
            'Well-structured puzzle collections for adults — ideal for quiet evenings, travel, and everyday leisure.',
          backgroundImage: 'https://images.unsplash.com/photo-1457369804613-52c61a468e7d?w=1920&q=80',
          primaryBtnText: 'Explore Adult Picks',
          primaryBtnUrl: '/top-picks/adults',
          secondaryBtnText: 'All Categories',
          secondaryBtnUrl: '/categories',
          order: 3,
          active: true,
        },
        {
          heading: 'Seasonal & Educational Collections',
          subheading: 'For Every Season',
          highlightedText: 'Geography, Holidays & More',
          description:
            'Discover themed collections created for family activities, curiosity-driven learning, and seasonal celebrations.',
          backgroundImage: 'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=1920&q=80',
          primaryBtnText: 'Browse Collections',
          primaryBtnUrl: '/categories',
          secondaryBtnText: 'About EpiKrafts',
          secondaryBtnUrl: '/about',
          order: 4,
          active: true,
        },
      ],
    })
    console.log('Seeded 4 initial carousel slides.')
  }

  // 5. Sample Books (replaceable from the Admin Dashboard)
  const sampleBooks = [
    {
      title: 'Curious Explorers Activity Book',
      slug: 'curious-explorers-activity-book',
      description:
        'A screen-free collection of mazes, matching games, and creative prompts built to keep young explorers engaged.',
      coverImage: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=800&q=80',
      categorySlug: 'childrens-activities',
      ageGroup: '6–10 years',
      puzzleCount: 80,
      pageCount: 112,
      bookFormat: 'Paperback',
      published: true,
      featuredChildren: true,
      featuredAdult: false,
      featuredChildrenOrder: 1,
      featuredAdultOrder: null,
    },
    {
      title: 'Little Builders Puzzle Adventures',
      slug: 'little-builders-puzzle-adventures',
      description:
        'Dot-to-dot challenges, pattern recognition, and simple word puzzles designed for independent play and family time.',
      coverImage: 'https://images.unsplash.com/photo-1516979187457-637abb4f9353?w=800&q=80',
      categorySlug: 'childrens-activities',
      ageGroup: '5–8 years',
      puzzleCount: 65,
      pageCount: 96,
      bookFormat: 'Paperback',
      published: true,
      featuredChildren: true,
      featuredAdult: false,
      featuredChildrenOrder: 2,
      featuredAdultOrder: null,
    },
    {
      title: 'World Atlas Quiz & Discovery for Kids',
      slug: 'world-atlas-quiz-and-discovery-for-kids',
      description:
        'Journey across continents with flag matching, landmark clues, and geography word searches crafted for curious readers.',
      coverImage: 'https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?w=800&q=80',
      categorySlug: 'geography-and-discovery',
      ageGroup: '8–12 years',
      puzzleCount: 75,
      pageCount: 120,
      bookFormat: 'Paperback',
      published: true,
      featuredChildren: true,
      featuredAdult: false,
      featuredChildrenOrder: 3,
      featuredAdultOrder: null,
    },
    {
      title: 'Winter Holidays Family Activity Edition',
      slug: 'winter-holidays-family-activity-edition',
      description:
        'Seasonal puzzles, festive riddles, and cozy drawing prompts made for sharing during school breaks and holidays.',
      coverImage: 'https://images.unsplash.com/photo-1495446815901-a7297e633e8d?w=800&q=80',
      categorySlug: 'seasonal-and-holidays',
      ageGroup: '6–12 years',
      puzzleCount: 70,
      pageCount: 104,
      bookFormat: 'Paperback',
      published: true,
      featuredChildren: true,
      featuredAdult: false,
      featuredChildrenOrder: 4,
      featuredAdultOrder: null,
    },
    {
      title: 'Everyday Brain Training: Logic & Word Puzzles',
      slug: 'everyday-brain-training-logic-and-word-puzzles',
      description:
        'A balanced collection of word searches, number grids, and lateral logic puzzles designed for mindful daily breaks.',
      coverImage: 'https://images.unsplash.com/photo-1476275466078-4007374efbbe?w=800&q=80',
      categorySlug: 'adult-puzzles',
      ageGroup: 'Adults',
      puzzleCount: 120,
      pageCount: 164,
      bookFormat: 'Paperback',
      published: true,
      featuredChildren: false,
      featuredAdult: true,
      featuredChildrenOrder: null,
      featuredAdultOrder: 1,
    },
    {
      title: 'Global Capitals & Landmarks Word Search',
      slug: 'global-capitals-and-landmarks-word-search',
      description:
        'Large-print geography word searches celebrating cities, natural wonders, and cultural heritage from around the globe.',
      coverImage: 'https://images.unsplash.com/photo-1519682337058-a94d519337bc?w=800&q=80',
      categorySlug: 'geography-and-discovery',
      ageGroup: 'Adults & Teens',
      puzzleCount: 100,
      pageCount: 140,
      bookFormat: 'Paperback',
      published: true,
      featuredChildren: false,
      featuredAdult: true,
      featuredChildrenOrder: null,
      featuredAdultOrder: 2,
    },
    {
      title: 'Quiet Evenings Sudoku Collection',
      slug: 'quiet-evenings-sudoku-collection',
      description:
        'Cleanly formatted Sudoku grids progressing from approachable warm-ups to absorbing late-evening challenges.',
      coverImage: 'https://images.unsplash.com/photo-1532012197267-da84d127e765?w=800&q=80',
      categorySlug: 'adult-puzzles',
      ageGroup: 'Adults',
      puzzleCount: 150,
      pageCount: 180,
      bookFormat: 'Paperback',
      published: true,
      featuredChildren: false,
      featuredAdult: true,
      featuredChildrenOrder: null,
      featuredAdultOrder: 3,
    },
    {
      title: 'Foundations of Creative Thinking Workbook',
      slug: 'foundations-of-creative-thinking-workbook',
      description:
        'An educational companion packed with structured prompts, observation exercises, and practical learning challenges.',
      coverImage: 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?w=800&q=80',
      categorySlug: 'educational-and-learning',
      ageGroup: '12+ & Adults',
      puzzleCount: 60,
      pageCount: 128,
      bookFormat: 'Paperback',
      published: true,
      featuredChildren: false,
      featuredAdult: true,
      featuredChildrenOrder: null,
      featuredAdultOrder: 4,
    },
  ]

  for (const item of sampleBooks) {
    const existing = await prisma.book.findUnique({ where: { slug: item.slug } })
    if (!existing) {
      await prisma.book.create({
        data: {
          title: item.title,
          slug: item.slug,
          description: item.description,
          coverImage: item.coverImage,
          author: 'EpiKrafts Publications',
          categoryId: categoryMap.get(item.categorySlug) ?? null,
          ageGroup: item.ageGroup,
          puzzleCount: item.puzzleCount,
          pageCount: item.pageCount,
          bookFormat: item.bookFormat,
          published: item.published,
          featuredChildren: item.featuredChildren,
          featuredAdult: item.featuredAdult,
          featuredOrder: item.featuredChildrenOrder ?? item.featuredAdultOrder,
          featuredChildrenOrder: item.featuredChildrenOrder,
          featuredAdultOrder: item.featuredAdultOrder,
          amazonLinks: {
            create: [
              { marketplace: 'US', url: 'https://www.amazon.com' },
              { marketplace: 'UK', url: 'https://www.amazon.co.uk' },
            ],
          },
        },
      })
    }
  }
  console.log(`Ensured ${sampleBooks.length} sample books (replace Amazon URLs from /admin).`)
}

main()
  .catch((e) => {
    console.error('Seed failed:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
