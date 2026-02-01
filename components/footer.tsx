"use client"

import type React from "react"

import Image from "next/image"
import Link from "next/link"
import { Facebook, Twitter, Instagram, Youtube, Paintbrush as Pinterest, ArrowRight, ChevronUp } from "lucide-react"
import { useState } from "react"
import { useRouter } from "next/navigation"

export function Footer() {
  const [hoveredSection, setHoveredSection] = useState<string | null>(null)
  const [expandedSection, setExpandedSection] = useState<string | null>("about")
  const [email, setEmail] = useState("")
  const router = useRouter()

  const toggleSection = (section: string) => {
    if (expandedSection === section) {
      setExpandedSection(null)
    } else {
      setExpandedSection(section)
    }
  }

  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    console.log("[v0] Newsletter subscription:", email)
    // Handle newsletter subscription logic here
    setEmail("")
  }

  return (
    <footer className="mt-0 bg-white text-green-600 border-t-4 border-green-600 footer-container">
      <div className="py-12 px-4 bg-gradient-to-r from-blue-500 via-blue-600 to-blue-500 rounded-3xl mx-4 mt-8 mb-8">
        <div className="container mx-auto">
          <div className="flex flex-col lg:flex-row items-center gap-8">
            {/* Newsletter Icon */}
            <div className="flex-shrink-0">
              <Image
                src="/images/newsletter-icon.svg"
                alt="Newsletter"
                width={120}
                height={95}
                className="w-24 h-auto lg:w-32"
              />
            </div>

            {/* Newsletter Content */}
            <div className="flex-1 text-white text-center lg:text-left">
              <h2 className="text-xl md:text-2xl lg:text-3xl font-bold mb-3">
                Абонирайте се за нашите специални предложения:
              </h2>
              <p className="text-sm md:text-base leading-relaxed">
                В Практис ще откриеш страхотни предложения и може да си първият, който научава за нашите промоции като
                се запишеш за нашия електронен бюлетин.
              </p>
            </div>

            {/* Newsletter Form */}
            <div className="flex-shrink-0 w-full lg:w-auto">
              <form onSubmit={handleNewsletterSubmit} className="flex flex-col sm:flex-row gap-2 items-center">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Вашият e-mail"
                  required
                  className="w-full sm:w-80 px-6 py-3 rounded-full text-gray-800 focus:outline-none focus:ring-2 focus:ring-white"
                />
                <button
                  type="submit"
                  className="w-full sm:w-auto px-8 py-3 bg-gradient-to-r from-green-500 via-green-600 to-green-500 text-white rounded-full font-bold uppercase tracking-wider hover:from-green-600 hover:via-green-700 hover:to-green-600 transition-all transform hover:scale-105 whitespace-nowrap"
                >
                  Абонирайте се
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>

      {/* About Column */}
      <div className="py-10 bg-white">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div
              className={`transition-all duration-300 ${hoveredSection === "about" ? "transform scale-105" : ""}`}
              onMouseEnter={() => setHoveredSection("about")}
              onMouseLeave={() => setHoveredSection(null)}
            >
              <div
                className="flex items-center justify-between cursor-pointer mb-4"
                onClick={() => toggleSection("about")}
              >
                <h3 className="font-black text-lg uppercase tracking-wider">За нас</h3>
                <ChevronUp
                  className={`transition-transform duration-300 ${expandedSection === "about" ? "" : "rotate-180"}`}
                />
              </div>
              <div
                className={`overflow-hidden transition-all duration-500 ${expandedSection === "about" ? "max-h-[500px]" : "max-h-0 md:max-h-[500px]"}`}
              >
                <ul className="space-y-3">
                  {[
                    { label: "За нас", href: "/about-us" },
                    { label: "Контакти", href: "/contact-us" },
                    { label: "Магазини", href: "/stores" },
                    { label: "Всички категории", href: "/categories" },
                    { label: "Всички марки", href: "/brands" },
                  ].map((item) => (
                    <li key={item.label}>
                      <Link href={item.href} className="text-sm font-medium flex items-center group hover:font-bold">
                        <ArrowRight className="mr-2 h-0 w-0 group-hover:h-4 group-hover:w-4 transition-all duration-300" />
                        <span className="border-b-2 border-transparent group-hover:border-green-600 transition-all">
                          {item.label}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Stores & Services Column */}
            <div
              className={`transition-all duration-300 ${hoveredSection === "stores" ? "transform scale-105" : ""}`}
              onMouseEnter={() => setHoveredSection("stores")}
              onMouseLeave={() => setHoveredSection(null)}
            >
              <div
                className="flex items-center justify-between cursor-pointer mb-4"
                onClick={() => toggleSection("stores")}
              >
                <h3 className="font-black text-lg uppercase tracking-wider">Обслужване на клиенти</h3>
                <ChevronUp
                  className={`transition-transform duration-300 ${expandedSection === "stores" ? "" : "rotate-180"}`}
                />
              </div>
              <div
                className={`overflow-hidden transition-all duration-500 ${expandedSection === "stores" ? "max-h-[500px]" : "max-h-0 md:max-h-[500px]"}`}
              >
                <ul className="space-y-3">
                  {[
                    { label: "История на поръчките", href: "/istoriya-na-poruchki" },
                    { label: "Връщане на стока", href: "/vrashtane-na-stoka" },
                    { label: "Условия за доставка", href: "/delivery" },
                    { label: "Промоции", href: "/promotions" },
                    { label: "За клиенти на едро", href: "/forma-za-klienti-na-edro" },
                  ].map((item) => (
                    <li key={item.label}>
                      <Link href={item.href} className="text-sm font-medium flex items-center group hover:font-bold">
                        <ArrowRight className="mr-2 h-0 w-0 group-hover:h-4 group-hover:w-4 transition-all duration-300" />
                        <span className="border-b-2 border-transparent group-hover:border-green-600 transition-all">
                          {item.label}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Customer Service Column */}
            <div
              className={`transition-all duration-300 ${hoveredSection === "customer" ? "transform scale-105" : ""}`}
              onMouseEnter={() => setHoveredSection("customer")}
              onMouseLeave={() => setHoveredSection(null)}
            >
              <div
                className="flex items-center justify-between cursor-pointer mb-4"
                onClick={() => toggleSection("customer")}
              >
                <h3 className="font-black text-lg uppercase tracking-wider">Информация</h3>
                <ChevronUp
                  className={`transition-transform duration-300 ${expandedSection === "customer" ? "" : "rotate-180"}`}
                />
              </div>
              <div
                className={`overflow-hidden transition-all duration-500 ${expandedSection === "customer" ? "max-h-[500px]" : "max-h-0 md:max-h-[500px]"}`}
              >
                <ul className="space-y-3">
                  {[
                    { label: "Профил", href: "/account" },
                    { label: "Любими", href: "/wishlist" },
                    { label: "Количка", href: "/cart" },
                    { label: "Сравни продукти", href: "/compare" },
                    { label: "Каталог", href: "/catalog" },
                  ].map((item) => (
                    <li key={item.label}>
                      <Link href={item.href} className="text-sm font-medium flex items-center group hover:font-bold">
                        <ArrowRight className="mr-2 h-0 w-0 group-hover:h-4 group-hover:w-4 transition-all duration-300" />
                        <span className="border-b-2 border-transparent group-hover:border-green-600 transition-all">
                          {item.label}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Privacy & Use Column */}
            <div
              className={`transition-all duration-300 ${hoveredSection === "privacy" ? "transform scale-105" : ""}`}
              onMouseEnter={() => setHoveredSection("privacy")}
              onMouseLeave={() => setHoveredSection(null)}
            >
              <div
                className="flex items-center justify-between cursor-pointer mb-4"
                onClick={() => toggleSection("privacy")}
              >
                <h3 className="font-black text-lg uppercase tracking-wider">Полезно</h3>
                <ChevronUp
                  className={`transition-transform duration-300 ${expandedSection === "privacy" ? "" : "rotate-180"}`}
                />
              </div>
              <div
                className={`overflow-hidden transition-all duration-500 ${expandedSection === "privacy" ? "max-h-[500px]" : "max-h-0 md:max-h-[500px]"}`}
              >
                <ul className="space-y-3">
                  <li>
                    <Link href="/copyright" className="text-sm font-medium flex items-center group hover:font-bold">
                      <ArrowRight className="mr-2 h-0 w-0 group-hover:h-4 group-hover:w-4 transition-all duration-300" />
                      <span className="border-b-2 border-transparent group-hover:border-green-600 transition-all">
                        Авторски права
                      </span>
                    </Link>
                  </li>
                  <li>
                    <Link href="/cookies" className="text-sm font-medium flex items-center group hover:font-bold">
                      <ArrowRight className="mr-2 h-0 w-0 group-hover:h-4 group-hover:w-4 transition-all duration-300" />
                      <span className="border-b-2 border-transparent group-hover:border-green-600 transition-all">
                        Политика за използване на бисквитки
                      </span>
                    </Link>
                  </li>
                  <li>
                    <Link href="/reorder" className="text-sm font-medium flex items-center group hover:font-bold">
                      <ArrowRight className="mr-2 h-0 w-0 group-hover:h-4 group-hover:w-4 transition-all duration-300" />
                      <span className="border-b-2 border-transparent group-hover:border-green-600 transition-all">
                        Повторна поръчка
                      </span>
                    </Link>
                  </li>
                  <li>
                    <Link href="/products" className="text-sm font-medium flex items-center group hover:font-bold">
                      <ArrowRight className="mr-2 h-0 w-0 group-hover:h-4 group-hover:w-4 transition-all duration-300" />
                      <span className="border-b-2 border-transparent group-hover:border-green-600 transition-all">
                        Всички продукти
                      </span>
                    </Link>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Payment and Delivery Methods */}
      <div className="py-8 bg-gradient-to-r from-blue-500 via-blue-600 to-blue-500 text-white">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-8">
            {/* Payment Methods */}
            <div>
              <h3 className="text-2xl font-bold mb-6 uppercase">МЕТОДИ НА ПЛАЩАНЕ</h3>
              <div className="flex flex-wrap gap-6 items-center">
                <Image src="/images/borika.webp" alt="Borika" width={150} height={50} className="object-contain h-10" />
                <Image
                  src="/images/unicredir.webp"
                  alt="UniCredit Bulbank"
                  width={150}
                  height={40}
                  className="object-contain h-10"
                />
                <Image src="/images/visa1.webp" alt="VISA" width={80} height={40} className="object-contain h-10" />
                <Image
                  src="/images/mastercard.webp"
                  alt="MasterCard"
                  width={80}
                  height={40}
                  className="object-contain h-10"
                />
                <Image src="/images/tbi.webp" alt="TBI Bank" width={100} height={40} className="object-contain h-10" />
              </div>
            </div>

            {/* Delivery Methods */}
            <div>
              <h3 className="text-2xl font-bold mb-6 uppercase">МЕТОДИ НА ДОСТАВКА</h3>
              <div className="flex flex-wrap gap-6 items-center">
                <Image
                  src="/images/speedy-econt.webp"
                  alt="Speedy and Econt"
                  width={200}
                  height={40}
                  className="object-contain h-10"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Copyright Section */}
      <div className="py-6 border-t-2 border-green-100 bg-white">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-sm text-green-800 mb-4 md:mb-0">
              © 2023 <span className="font-bold">FISHPRO</span>. Всички права запазени. Всички търговски марки са
              регистрирани търговски марки на съответните им собственици.
            </p>

            <div className="flex space-x-3">
              {[
                { icon: Facebook, name: "Facebook" },
                { icon: Twitter, name: "Twitter" },
                { icon: Pinterest, name: "Pinterest" },
                { icon: Instagram, name: "Instagram" },
                { icon: Youtube, name: "Youtube" },
              ].map((social) => (
                <Link
                  key={social.name}
                  href="#"
                  className="text-green-600 hover:text-white bg-white hover:bg-green-600 p-2 rounded-full border-2 border-green-600 transition-all duration-300 transform hover:scale-110 hover:rotate-6"
                  aria-label={social.name}
                >
                  <social.icon size={18} />
                </Link>
              ))}
            </div>

            <button
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
              className="flex items-center space-x-2 bg-green-600 text-white px-4 py-2 rounded-full hover:bg-green-700 transition-all transform hover:scale-105 group"
            >
              <span className="font-bold uppercase tracking-wider">Back to Top</span>
              <ChevronUp className="transition-transform group-hover:-translate-y-1" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  )
}

export default Footer
