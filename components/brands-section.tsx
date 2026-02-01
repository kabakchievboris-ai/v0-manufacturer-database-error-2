import { Button } from "@/components/ui/button"
import Image from "next/image"

const brands = [
  { name: "ZIEL Lighting", logo: "/images/brands/ziel-lighting.png" },
  { name: "My Garden", logo: "/images/brands/my-garden.png" },
  { name: "MAKENA", logo: "/images/brands/makena.png" },
  { name: "CAT", logo: "/images/brands/cat.png" },
  { name: "ZIEL", logo: "/images/brands/ziel.png" },
  { name: "AGT", logo: "/images/brands/agt.png" },
  { name: "CASCADA", logo: "/images/brands/cascada.png" },
  { name: "effector", logo: "/images/brands/effector.png" },
  { name: "WORX", logo: "/images/brands/worx.png" },
  { name: "TESY", logo: "/images/brands/tesy.png" },
  { name: "cersanit", logo: "/images/brands/cersanit.png" },
  { name: "INTEX", logo: "/images/brands/intex.png" },
  { name: "dura-tiles", logo: "/images/brands/dura-tiles.png" },
  { name: "ROCK", logo: "/images/brands/rock.png" },
  { name: "ЕЛДОМ", logo: "/images/brands/eldom.png" },
  { name: "RAIDER", logo: "/images/brands/raider.png" },
  { name: "WESCO", logo: "/images/brands/wesco.png" },
  { name: "BERGDECK", logo: "/images/brands/bergdeck.png" },
  { name: "KÄRCHER", logo: "/images/brands/karcher.png" },
  { name: "BOSCH", logo: "/images/brands/bosch.png" },
  { name: "GROHE", logo: "/images/brands/grohe.png" },
  { name: "KAI", logo: "/images/brands/kai.png" },
  { name: "ZIEL Cooling", logo: "/images/brands/ziel-cooling.png" },
  { name: "VARIOCLIC", logo: "/images/brands/varioclic.png" },
]

export function BrandsSection() {
  return (
    <section className="py-8 md:py-16 px-4 bg-[#f3f3f3]">
      <div className="container mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-6 md:mb-12 gap-4">
          <h2 className="text-xl md:text-3xl font-bold">
            <span className="text-foreground">Марките.</span>{" "}
            <span className="text-muted-foreground font-normal text-sm md:text-3xl">
              Предлагаме голяма гама висококачествени продукти.
            </span>
          </h2>
          <Button
            variant="outline"
            className="bg-white hover:bg-gray-50 rounded-full px-6 md:px-8 text-sm whitespace-nowrap"
          >
            ВСИЧКИ МАРКИ
          </Button>
        </div>

        {/* Brands Grid */}
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-10 gap-2 md:gap-4">
          {brands.map((brand, index) => (
            <div
              key={index}
              className="bg-white rounded-lg p-3 md:p-6 flex items-center justify-center hover:shadow-lg transition-shadow cursor-pointer aspect-square"
            >
              <div className="w-full h-full relative flex items-center justify-center">
                <Image
                  src={`/.jpg?height=60&width=120&query=${encodeURIComponent(brand.name + " logo")}`}
                  alt={brand.name}
                  width={120}
                  height={60}
                  className="object-contain"
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
