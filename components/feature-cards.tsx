"use client"

import Image from "next/image"
import Link from "next/link"
import { Plus } from "lucide-react"

interface FeatureCard {
  title: string
  image: string
  link: string
}

const features: FeatureCard[] = [
  {
    title: "Отопление",
    image: "/images/heating.jpg",
    link: "/category/heating",
  },
  {
    title: "Есенна градинска техника",
    image: "/images/garden-equipment.jpg",
    link: "/category/garden-equipment",
  },
  {
    title: "Подови и стенни покрития",
    image: "/images/flooring.jpg",
    link: "/category/flooring",
  },
]

export function FeatureCards() {
  return (
    <section className="py-8 bg-[#f3f3f3]">
      <div className="max-w-screen-2xl mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
          {features.map((feature, index) => (
            <Link
              key={index}
              href={feature.link}
              className="group relative min-h-[350px] md:min-h-[600px] rounded-2xl overflow-hidden hover:scale-[1.02] transition-transform duration-300"
            >
              {/* Background Image */}
              <div className="absolute inset-0">
                <Image
                  src={feature.image || "/placeholder.svg"}
                  alt={feature.title}
                  fill
                  className="object-cover"
                  sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                />
                {/* Dark Overlay */}
                <div className="absolute inset-0 bg-black/40 group-hover:bg-black/50 transition-colors duration-300" />
              </div>

              {/* Content */}
              <div className="relative h-full flex flex-col justify-between p-6 md:p-8">
                {/* Title */}
                <h3 className="text-white text-2xl md:text-3xl lg:text-4xl font-bold leading-tight max-w-[70%]">
                  {feature.title}
                </h3>

                {/* Plus Button */}
                <div className="absolute bottom-6 left-6 flex">
                  <div className="bg-white hover:bg-gray-100 group-hover:scale-110 transition-all duration-300 rounded-full p-3 shadow-lg">
                    <Plus className="w-6 h-6 text-green-600" strokeWidth={3} />
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}
