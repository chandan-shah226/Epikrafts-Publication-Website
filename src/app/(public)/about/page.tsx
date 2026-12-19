import type { Metadata } from 'next'
import { BookOpen, Lightbulb, Heart, Globe, Users } from 'lucide-react'

export const metadata: Metadata = {
  title: 'About Us',
  description: 'Learn about EpiKrafts Publications — our mission, philosophy, and the books we create.',
}

const values = [
  {
    icon: Lightbulb,
    title: 'Curiosity First',
    text: 'Every book we publish is designed to spark questions, encourage exploration, and inspire a love of discovery.',
  },
  {
    icon: Heart,
    title: 'Crafted with Care',
    text: 'From content to layout, each publication is thoughtfully organized to offer a genuinely enjoyable experience.',
  },
  {
    icon: Globe,
    title: 'Wide Range of Topics',
    text: 'We cover children\'s activities, adult puzzles, geography, seasonal themes, educational content and more.',
  },
  {
    icon: Users,
    title: 'For All Ages',
    text: 'Whether it\'s a child discovering the world or an adult seeking a mindful challenge, we have a book for you.',
  },
]

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Hero */}
      <div className="bg-black text-white py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-yellow-400 mb-6">
            <BookOpen className="w-7 h-7 text-black" />
          </div>
          <h1
            className="text-3xl sm:text-5xl font-black mb-5"
            style={{ fontFamily: 'Poppins, sans-serif' }}
          >
            About EpiKrafts Publications
          </h1>
          <p className="text-gray-300 text-lg leading-relaxed max-w-2xl mx-auto">
            An independent publishing house dedicated to creating books that go beyond mere pages — 
            books that encourage curiosity, creativity, discovery and enjoyable learning.
          </p>
        </div>
      </div>

      {/* Story */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid md:grid-cols-2 gap-12 items-center mb-16">
          <div>
            <span
              className="text-3xl text-yellow-400 block mb-4"
              style={{ fontFamily: 'Caveat, cursive' }}
            >
              Our Story
            </span>
            <h2 className="text-2xl font-black text-black mb-4" style={{ fontFamily: 'Poppins, sans-serif' }}>
              Books Should Offer More Than Just Pages
            </h2>
            <p className="text-gray-600 leading-relaxed mb-4">
              EpiKrafts Publications was founded with a clear belief: a truly great book does more than fill time. 
              It engages the mind, encourages participation, and leaves readers with something new — an idea, 
              a skill, a sense of achievement.
            </p>
            <p className="text-gray-600 leading-relaxed">
              Our publications span children&apos;s activity books, adult puzzle collections, geography-based 
              discovery books, seasonal titles, and educational resources — each one carefully crafted to 
              provide a meaningful, screen-free experience.
            </p>
          </div>
          <div className="bg-black rounded-2xl p-8 text-white">
            <div className="space-y-4">
              {[
                'Children\'s Activity Books',
                'Adult Puzzles & Brain Games',
                'Geography & Discovery',
                'Seasonal & Holiday Books',
                'Educational Resources',
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-3">
                  <div className="w-1.5 h-1.5 rounded-full bg-yellow-400 flex-shrink-0" />
                  <span className="text-gray-200 text-sm">{item}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Values */}
        <div>
          <h2
            className="text-2xl font-black text-black text-center mb-10"
            style={{ fontFamily: 'Poppins, sans-serif' }}
          >
            What We Stand For
          </h2>
          <div className="grid sm:grid-cols-2 gap-6">
            {values.map((v, i) => {
              const Icon = v.icon
              return (
                <div
                  key={i}
                  className="bg-gray-50 rounded-2xl p-6 border border-gray-100 hover:border-yellow-300 transition-colors"
                >
                  <div className="w-10 h-10 rounded-xl bg-yellow-400 flex items-center justify-center mb-4">
                    <Icon className="w-5 h-5 text-black" />
                  </div>
                  <h3 className="font-bold text-gray-900 mb-2">{v.title}</h3>
                  <p className="text-gray-600 text-sm leading-relaxed">{v.text}</p>
                </div>
              )
            })}
          </div>
        </div>

        {/* Amazon Note */}
        <div className="mt-16 bg-black rounded-2xl p-8 text-center text-white">
          <h3 className="text-xl font-bold mb-3" style={{ fontFamily: 'Poppins, sans-serif' }}>
            Available Exclusively on Amazon
          </h3>
          <p className="text-gray-400 text-sm max-w-md mx-auto">
            All EpiKrafts publications are available through Amazon marketplaces worldwide. 
            Browse our books and use the yellow buttons to visit the product listing on Amazon.
          </p>
        </div>
      </div>
    </div>
  )
}

