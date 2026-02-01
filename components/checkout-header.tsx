"use client"

import Link from "next/link"
import Image from "next/image"

export default function CheckoutHeader() {
  return (
    <header className="bg-gradient-to-br from-[#5cb85c] via-[#4a9d4a] to-[#3d8b3d] py-4 px-8">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center">
          <Image
            src="/images/spados-20logo-01-20-282-29-photoroom.png"
            alt="SPADOS Logo"
            width={220}
            height={60}
            className="h-12 w-auto"
          />
        </Link>

        {/* Back to Site Button */}
        <Link
          href="/"
          className="relative bg-black text-white px-8 py-3 rounded-full font-medium tracking-wide uppercase text-sm overflow-hidden group transition-all duration-300 hover:shadow-xl hover:scale-105"
        >
          <span className="relative z-10">ОБРАТНО КЪМ САЙТА</span>
          <div className="absolute inset-0 bg-gradient-to-r from-gray-900 via-black to-gray-900 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        </Link>
      </div>
    </header>
  )
}
