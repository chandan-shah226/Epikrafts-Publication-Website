'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import type { CarouselSlide } from '@/types'

interface HeroCarouselProps {
  slides: CarouselSlide[]
}

// Default slides shown when no DB slides exist yet
const DEFAULT_SLIDES: Omit<CarouselSlide, 'id' | 'createdAt' | 'updatedAt'>[] = [
  {
    heading: 'Welcome to EpiKrafts',
    subheading: 'Independent Publishing House',
    highlightedText: 'Books That Inspire Curiosity',
    description:
      'Carefully crafted publications for children and adults — from activity books to brain-challenging puzzles.',
    backgroundImage: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?w=1920&q=80',
    primaryBtnText: 'Explore Our Books',
    primaryBtnUrl: '/categories',
    secondaryBtnText: 'Top Picks',
    secondaryBtnUrl: '/top-picks/children',
    order: 0,
    active: true,
  },
  {
    heading: "Children's Activity Books",
    subheading: 'Fun & Educational',
    highlightedText: 'Screen-Free Entertainment',
    description:
      'Engaging activity books designed to spark creativity, encourage discovery, and make learning enjoyable.',
    backgroundImage: 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=1920&q=80',
    primaryBtnText: 'View Children\'s Books',
    primaryBtnUrl: '/top-picks/children',
    secondaryBtnText: 'All Categories',
    secondaryBtnUrl: '/categories',
    order: 1,
    active: true,
  },
  {
    heading: 'Adult Puzzles & Brain Games',
    subheading: 'Challenge Your Mind',
    highlightedText: 'Hours of Enjoyment',
    description:
      'Thoughtfully organized puzzle collections for adults — from word searches to Sudoku and beyond.',
    backgroundImage: 'https://images.unsplash.com/photo-1457369804613-52c61a468e7d?w=1920&q=80',
    primaryBtnText: 'Explore Adult Picks',
    primaryBtnUrl: '/top-picks/adults',
    secondaryBtnText: 'All Categories',
    secondaryBtnUrl: '/categories',
    order: 2,
    active: true,
  },
  {
    heading: 'Seasonal & Educational Collections',
    subheading: 'For Every Occasion',
    highlightedText: 'Geography, Holidays & More',
    description:
      'Seasonal books, geography discovery publications, and educational resources for the whole family.',
    backgroundImage: 'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=1920&q=80',
    primaryBtnText: 'Browse Collections',
    primaryBtnUrl: '/categories',
    secondaryBtnText: 'About EpiKrafts',
    secondaryBtnUrl: '/about',
    order: 3,
    active: true,
  },
]

export default function HeroCarousel({ slides }: HeroCarouselProps) {
  const displaySlides = slides.length > 0 ? slides : (DEFAULT_SLIDES as CarouselSlide[])
  const prefersReducedMotion = useReducedMotion()
  const [current, setCurrent] = useState(0)
  const [isAnimating, setIsAnimating] = useState(false)
  const [isPaused, setIsPaused] = useState(false)
  const touchStartX = useRef<number | null>(null)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const goTo = useCallback(
    (index: number) => {
      if (isAnimating) return
      setIsAnimating(true)
      setCurrent(index)
      setTimeout(() => setIsAnimating(false), 600)
    },
    [isAnimating]
  )

  const goNext = useCallback(() => {
    goTo((current + 1) % displaySlides.length)
  }, [current, displaySlides.length, goTo])

  const goPrev = useCallback(() => {
    goTo((current - 1 + displaySlides.length) % displaySlides.length)
  }, [current, displaySlides.length, goTo])

  // Auto-advance
  useEffect(() => {
    if (!isPaused) {
      intervalRef.current = setInterval(goNext, 5500)
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current)
    }
  }, [isPaused, goNext])

  // Touch swipe support
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX
  }
  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return
    const diff = touchStartX.current - e.changedTouches[0].clientX
    if (Math.abs(diff) > 50) {
      if (diff > 0) {
        goNext()
      } else {
        goPrev()
      }
    }
    touchStartX.current = null
  }

  const slide = displaySlides[current]

  return (
    <section
      className="relative w-full overflow-hidden bg-black"
      style={{ height: 'clamp(520px, 85vh, 720px)' }}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      aria-label="Featured publications carousel"
    >
      {/* Slides */}
      {displaySlides.map((s, i) => (
        <div
          key={s.id ?? i}
          className={`absolute inset-0 transition-opacity duration-700 ${
            i === current ? 'opacity-100 z-10' : 'opacity-0 z-0'
          }`}
          aria-hidden={i !== current}
        >
          {/* Background Image */}
          {s.backgroundImage && (
            <motion.div
              className="absolute inset-0"
              initial={false}
              animate={{
                scale: !prefersReducedMotion && i === current ? 1.05 : 1,
              }}
              transition={{ duration: 6, ease: 'easeOut' }}
            >
              <Image
                src={s.backgroundImage}
                alt={s.heading}
                fill
                className="object-cover"
                priority={i === 0}
                sizes="100vw"
                unoptimized
              />
              {/* Dark overlay gradient */}
              <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/50 to-black/20" />
            </motion.div>
          )}
          {!s.backgroundImage && (
            <div className="absolute inset-0 bg-gradient-to-br from-gray-900 via-black to-gray-800" />
          )}
        </div>
      ))}

      {/* Content */}
      <div className="absolute inset-0 z-20 flex items-center">
        <div className="max-w-7xl mx-auto w-full px-6 sm:px-10 lg:px-16">
          <AnimatePresence mode="wait">
            <motion.div
              key={`slide-content-${current}`}
              className="max-w-2xl"
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, x: -20 }}
              transition={{ duration: prefersReducedMotion ? 0.15 : 0.45, ease: 'easeOut' }}
            >
              {/* Subheading */}
              {slide.subheading && (
                <motion.div
                  className="mb-3"
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: 0.05 }}
                >
                  <span className="inline-flex items-center gap-2 text-yellow-400 text-sm font-semibold tracking-widest uppercase">
                    <span className="w-6 h-px bg-yellow-400 inline-block" />
                    {slide.subheading}
                  </span>
                </motion.div>
              )}

              {/* Main Heading */}
              <motion.h1
                className="text-4xl sm:text-5xl lg:text-6xl font-black text-white leading-tight mb-3 font-heading"
                initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.1 }}
              >
                {slide.heading}
              </motion.h1>

              {/* Highlighted text */}
              {slide.highlightedText && (
                <motion.div
                  className="mb-4"
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45, delay: 0.16 }}
                >
                  <span className="text-xl sm:text-2xl font-semibold font-accent text-[#f5c518]">
                    {slide.highlightedText}
                  </span>
                </motion.div>
              )}

              {/* Description */}
              {slide.description && (
                <motion.p
                  className="text-base sm:text-lg text-gray-300 leading-relaxed mb-8 max-w-lg"
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45, delay: 0.22 }}
                >
                  {slide.description}
                </motion.p>
              )}

              {/* CTA Buttons */}
              <motion.div
                className="flex flex-wrap gap-3"
                initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.28 }}
              >
                {slide.primaryBtnText && slide.primaryBtnUrl && (
                  <Link
                    href={slide.primaryBtnUrl}
                    className="inline-flex items-center gap-2 px-6 py-3 bg-yellow-400 text-black font-bold text-sm rounded-full hover:bg-yellow-300 transition-all duration-200 hover:shadow-lg hover:shadow-yellow-400/25 hover:-translate-y-0.5"
                  >
                    {slide.primaryBtnText}
                  </Link>
                )}
                {slide.secondaryBtnText && slide.secondaryBtnUrl && (
                  <Link
                    href={slide.secondaryBtnUrl}
                    className="inline-flex items-center gap-2 px-6 py-3 border-2 border-white/40 text-white font-semibold text-sm rounded-full hover:border-white hover:bg-white/10 transition-all duration-200"
                  >
                    {slide.secondaryBtnText}
                  </Link>
                )}
              </motion.div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Navigation Arrows */}
      <button
        onClick={goPrev}
        className="absolute left-4 sm:left-6 top-1/2 -translate-y-1/2 z-30 w-11 h-11 flex items-center justify-center rounded-full bg-black/40 backdrop-blur-sm border border-white/20 text-white hover:bg-black/70 hover:border-white/40 transition-all duration-200 hover:scale-110"
        aria-label="Previous slide"
      >
        <ChevronLeft className="w-5 h-5" />
      </button>
      <button
        onClick={goNext}
        className="absolute right-4 sm:right-6 top-1/2 -translate-y-1/2 z-30 w-11 h-11 flex items-center justify-center rounded-full bg-black/40 backdrop-blur-sm border border-white/20 text-white hover:bg-black/70 hover:border-white/40 transition-all duration-200 hover:scale-110"
        aria-label="Next slide"
      >
        <ChevronRight className="w-5 h-5" />
      </button>

      {/* Slide Indicators */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-30 flex gap-2">
        {displaySlides.map((_, i) => (
          <button
            key={i}
            onClick={() => goTo(i)}
            aria-label={`Go to slide ${i + 1}`}
            className={`transition-all duration-300 rounded-full ${
              i === current
                ? 'w-8 h-2 bg-yellow-400'
                : 'w-2 h-2 bg-white/40 hover:bg-white/70'
            }`}
          />
        ))}
      </div>

      {/* Slide counter */}
      <div className="absolute bottom-6 right-6 z-30 text-white/50 text-xs font-mono">
        {String(current + 1).padStart(2, '0')} / {String(displaySlides.length).padStart(2, '0')}
      </div>
    </section>
  )
}

