import Image from "next/image"
import Link from "next/link"
import { ArrowRight, Search } from "lucide-react"
import type { Metadata } from "next"

export const dynamic = "force-dynamic"
export const revalidate = 3600 // Revalidate at most once per hour

export const metadata: Metadata = {
  title: "Всички Марки - Наслука | Shimano, Daiwa, Rapala | Риболовни Брандове",
  description:
    "Разгледайте всички водещи марки риболовно оборудване в Наслука. Shimano, Daiwa, Mepps, Rapala, Fox, Filstar, Mikado и още. Автентични продукти, конкурентни цени, бърза доставка. Над 50 световноизвестни брандове.",
  keywords: [
    "марки риболов",
    "брандове риболовно оборудване",
    "shimano българия",
    "daiwa българия",
    "rapala българия",
    "mepps българия",
    "fox риболов",
    "filstar",
    "mikado",
    "ryuji",
    "fishpro",
    "hunter риболов",
    "световни марки риболов",
    "автентични продукти",
    "оригинални брандове",
  ].join(", "),
  openGraph: {
    title: "Всички Марки Риболовно Оборудване | 50+ Световни Брандове",
    description:
      "Открийте над 50 водещи марки за риболов. Shimano, Daiwa, Rapala и повече. Автентични продукти с гаранция.",
    type: "website",
    url: "https://nasluka-shop.com/brands",
    siteName: "Наслука",
    locale: "bg_BG",
  },
  alternates: {
    canonical: "https://nasluka-shop.com/brands",
  },
  robots: {
    index: true,
    follow: true,
  },
}

async function getBrands() {
  try {
    // Add a cache-control header and timeout
    const res = await fetch(`/api/brands`, {
      cache: "no-store",
      next: { revalidate: 3600 }, // Cache for 1 hour
      headers: {
        "Cache-Control": "max-age=3600",
      },
    })

    if (!res.ok) {
      const errorText = await res.text()
      console.error(`Error response: ${res.status} ${res.statusText}`, errorText)
      throw new Error(`Failed to fetch brands: ${res.status} ${res.statusText}`)
    }

    const data = await res.json()
    return data.brands || []
  } catch (error) {
    console.error("Error loading brands:", error)
    return []
  }
}

export default async function BrandsPage() {
  const brands = await getBrands()

  const collectionPageSchema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Всички Марки Риболовно Оборудване",
    description: "Пълна колекция от световноизвестни марки за риболов налични в Наслука",
    url: "https://nasluka-shop.com/brands",
    numberOfItems: brands.length,
  }

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionPageSchema) }} />
      <div className="container mx-auto py-8 px-4">
        <h1 className="text-3xl font-bold mb-8 text-center">Всички Брандове</h1>

        <div className="relative mb-8 max-w-md mx-auto">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-gray-400" />
          </div>
          <input
            type="text"
            className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
            placeholder="Търсене на бранд..."
            id="brandSearch"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6" id="brandsContainer">
          {brands.length > 0 ? (
            brands.map((brand, index) => (
              <Link
                href={`/brand/${encodeURIComponent(brand.name || brand.name_bg)}`}
                key={index}
                className="bg-white rounded-lg shadow-md p-6 flex flex-col items-center hover:shadow-lg transition-shadow duration-300"
              >
                <div className="h-24 w-24 relative mb-4 rounded-full overflow-hidden bg-gray-100 flex items-center justify-center">
                  {brand.image ? (
                    <Image
                      src={brand.image || "/placeholder.svg"}
                      alt={brand.name_bg || brand.name}
                      fill
                      className="object-contain p-2"
                    />
                  ) : (
                    <span className="text-2xl font-bold text-gray-400">
                      {(brand.name_bg || brand.name || "").substring(0, 2).toUpperCase()}
                    </span>
                  )}
                </div>
                <h2 className="text-xl font-semibold text-center mb-2">{brand.name_bg || brand.name}</h2>
                <p className="text-sm text-gray-500 mb-4">{brand.productCount} продукта</p>
                <button className="mt-auto w-full py-2 px-4 bg-yellow-400 hover:bg-yellow-500 text-gray-800 rounded-md flex items-center justify-center">
                  Разгледай <ArrowRight className="ml-2 h-4 w-4" />
                </button>
              </Link>
            ))
          ) : (
            <div className="col-span-full text-center py-12">
              <p className="text-xl text-gray-500">Няма намерени брандове</p>
              <p className="mt-2 text-gray-400">Моля, опитайте отново по-късно</p>
            </div>
          )}
        </div>

        <script
          dangerouslySetInnerHTML={{
            __html: `
            document.addEventListener('DOMContentLoaded', function() {
              const searchInput = document.getElementById('brandSearch');
              const brandsContainer = document.getElementById('brandsContainer');
              const brandCards = brandsContainer.querySelectorAll('a');
              
              searchInput.addEventListener('input', function(e) {
                const searchTerm = e.target.value.toLowerCase();
                
                brandCards.forEach(card => {
                  const brandName = card.querySelector('h2').textContent.toLowerCase();
                  if (brandName.includes(searchTerm)) {
                    card.style.display = 'flex';
                  } else {
                    card.style.display = 'none';
                  }
                });
              });
            });
          `,
          }}
        />
      </div>
    </>
  )
}
