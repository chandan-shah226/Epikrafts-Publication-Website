import type { Metadata } from 'next'
import { Mail, ExternalLink } from 'lucide-react'

export const metadata: Metadata = {
  title: 'Contact Us',
  description: 'Get in touch with EpiKrafts Publications.',
}

export default function ContactPage() {
  return (
    <div className="min-h-screen bg-white">
      <div className="bg-black text-white py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1
            className="text-3xl sm:text-5xl font-black"
            style={{ fontFamily: 'Poppins, sans-serif' }}
          >
            Contact Us
          </h1>
          <p className="mt-3 text-gray-400 max-w-lg mx-auto">
            Have a question about our books or publications? We&apos;d love to hear from you.
          </p>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-16">
        <div className="bg-gray-50 rounded-2xl p-8 text-center border border-gray-100">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-yellow-400 mb-5">
            <Mail className="w-7 h-7 text-black" />
          </div>
          <h2 className="text-xl font-bold text-black mb-3">Reach Out on Amazon</h2>
          <p className="text-gray-600 text-sm mb-6 leading-relaxed">
            For product enquiries or feedback about a specific book, the best way to reach us is 
            through the Amazon product listing for that title. You&apos;ll find a &quot;Contact Seller&quot; 
            option on each listing page.
          </p>
          <a
            href="https://www.amazon.com"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-6 py-3 bg-yellow-400 text-black font-bold rounded-full hover:bg-yellow-300 transition-all"
          >
            <ExternalLink className="w-4 h-4" />
            Visit Amazon
          </a>
        </div>
      </div>
    </div>
  )
}

