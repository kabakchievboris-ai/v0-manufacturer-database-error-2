import { Plus, Phone, MapPin } from "lucide-react"
import Image from "next/image"
import { BreadcrumbNav } from "@/components/breadcrumb-nav"

export default function ShopsPage() {
  const shops = [
    {
      id: 1,
      name: "SPADOS София MEGA",
      address: "бул. Ботевградско шосе 527",
      phones: ["02 / 439 2188", "+35989 419 8088", "+35989 385 8090"],
      image: "/images/screenshot-202026-01-07-20at-2012.png",
    },
    {
      id: 2,
      name: "SPADOS-Пловдив8",
      address: "бул. България № 310",
      phones: ["+35989 682 5195"],
      image: "/images/screenshot-202026-01-07-20at-2012.png",
    },
    {
      id: 3,
      name: "SPADOS - Хасково",
      address: 'бул. "Съединение" 110',
      phones: ["+35989 227 7389", "038/ 590 999"],
      image: "/images/screenshot-202026-01-07-20at-2012.png",
    },
  ]

  return (
    <div className="min-h-screen bg-[#f3f3f3] py-6">
      {/* Breadcrumb Section */}
      <BreadcrumbNav currentPage="Магазини" />

      {/* Main Content Section */}
      <div className="w-full max-w-[1400px] mx-auto px-4 lg:px-8">
        <div className="bg-white rounded-2xl p-8 lg:p-12">
          {/* Header */}
          <div className="mb-12">
            <h1 className="text-4xl lg:text-5xl font-bold text-gray-900 mb-6">Нашите магазини</h1>
            <p className="text-gray-600 text-lg max-w-4xl">
              Посетете един от нашите хипермаркети SPADOS, където ще намерите всичко необходимо за Вашите проекти.
              Нашият екип е готов да Ви помогне и консултира.
            </p>
          </div>

          {/* Shops Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {shops.map((shop) => (
              <div
                key={shop.id}
                className="rounded-2xl overflow-hidden shadow-lg hover:shadow-xl transition-shadow relative"
              >
                {/* Shop Image */}
                <div className="relative h-96 bg-gray-200">
                  <Image
                    src={`/.jpg?height=400&width=400&query=${shop.name}`}
                    alt={shop.name}
                    fill
                    className="object-cover"
                  />
                </div>

                <div className="absolute bottom-4 left-4 right-4 bg-white rounded-2xl p-6 shadow-xl">
                  {/* Shop Name */}
                  <div className="flex items-center gap-2 mb-3">
                    <span className="text-green-600 font-semibold text-sm">SPADOS</span>
                  </div>

                  <h3 className="text-xl font-bold text-gray-900 mb-3">{shop.name}</h3>

                  {/* Address */}
                  <div className="flex items-start gap-2 mb-3">
                    <MapPin className="w-4 h-4 text-gray-500 mt-0.5 flex-shrink-0" />
                    <p className="text-gray-600 text-sm">{shop.address}</p>
                  </div>

                  {/* Phone Numbers */}
                  <div className="flex items-end justify-between gap-4">
                    <div className="flex items-start gap-2">
                      <Phone className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                      <div className="flex flex-col gap-1">
                        {shop.phones.map((phone, index) => (
                          <a
                            key={index}
                            href={`tel:${phone.replace(/\s/g, "")}`}
                            className="text-green-600 text-sm font-semibold hover:underline"
                          >
                            {phone}
                          </a>
                        ))}
                      </div>
                    </div>

                    <button className="w-12 h-12 rounded-full bg-green-600 hover:bg-green-700 transition-colors flex items-center justify-center flex-shrink-0">
                      <Plus className="w-6 h-6 text-white" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
