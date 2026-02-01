import type { Metadata } from "next"
import { BreadcrumbNav } from "@/components/breadcrumb-nav"
import { Plus } from "lucide-react"
import Image from "next/image"
import Link from "next/link"

export const metadata: Metadata = {
  title: "Градинска техника и оборудване | SPADOS",
  description:
    "Открийте нашата гама от градинска техника и оборудване - Мотофрези, Косачки за трева, Тримери и Резачки",
}

const categories = [
  {
    id: 1,
    name: "Мотофрези",
    image: "/green-garden-tiller-cultivator-machine.jpg",
    link: "/category/motofrez",
  },
  {
    id: 2,
    name: "Косачки за трева",
    image: "/black-lawn-mower-grass-cutter.jpg",
    link: "/category/kosachki-za-treva",
  },
  {
    id: 3,
    name: "Тримери за трева",
    image: "/grass-trimmer-string-trimmer-weed-eater.jpg",
    link: "/category/trimeri-za-treva",
  },
  {
    id: 4,
    name: "Резачки",
    image: "/chainsaw-power-saw-cutting-tool.jpg",
    link: "/category/rezachki",
  },
]

export default function GardenEquipmentPage() {
  return (
    <div className="min-h-screen bg-[#f3f3f3] py-8">
      <BreadcrumbNav currentPage="Градинска техника и оборудване" />

      <div className="max-w-[1400px] mx-auto px-4 lg:px-8">
        <h1 className="text-4xl font-bold text-gray-900 mb-12">Градинска техника и оборудване</h1>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {categories.map((category) => (
            <Link key={category.id} href={category.link} className="group">
              <div className="relative w-full h-[340px] rounded-2xl overflow-hidden shadow-md hover:shadow-xl transition-shadow duration-300">
                <Image
                  src={category.image || "/placeholder.svg"}
                  alt={category.name}
                  fill
                  className="object-cover"
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                />

                <div className="absolute inset-0 bg-black opacity-0 group-hover:opacity-40 transition-opacity duration-300" />

                <div className="absolute bottom-8 left-6 right-6 bg-white p-6 rounded-xl transition-all duration-300 group-hover:bg-green-600">
                  <div className="flex items-center justify-between">
                    <h2 className="text-xl font-semibold text-gray-900 transition-colors duration-300 group-hover:text-white">
                      {category.name}
                    </h2>

                    <div
                      className="w-12 h-12 rounded-full bg-green-600 flex items-center justify-center text-white transition-all duration-300 shadow-md group-hover:bg-white group-hover:text-green-600"
                      aria-label={`Виж ${category.name}`}
                    >
                      <Plus className="w-6 h-6" strokeWidth={2.5} />
                    </div>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}
