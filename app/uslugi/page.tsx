import Image from "next/image"
import Link from "next/link"
import { Plus } from "lucide-react"

export default function UslugiPage() {
  const services = [
    {
      title: "Машини под наем",
      description: "Вземете машина под наем спрямо Вашите нужди",
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          className="w-12 h-12"
        >
          <rect x="3" y="3" width="18" height="18" rx="2" />
          <path d="M3 9h18" />
          <path d="M9 21V9" />
          <circle cx="6" cy="6" r="1" />
          <circle cx="6" cy="18" r="1" />
        </svg>
      ),
      image: "/images/screenshot-202026-01-06-20at-2019.png",
    },
    {
      title: "Транспорт",
      description: "Доставяме Вашите покупки бързо и сигурно до Вашия дом",
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          className="w-12 h-12"
        >
          <path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2" />
          <path d="M15 18H9" />
          <path d="M19 18h2a1 1 0 0 0 1-1v-3.28a1 1 0 0 0-.684-.948l-1.923-.641a1 1 0 0 1-.578-.579l-1.5-4A1 1 0 0 0 16.382 7H15" />
          <circle cx="7" cy="18" r="2" />
          <path d="M9 18h6" />
          <circle cx="17" cy="18" r="2" />
        </svg>
      ),
      image: "/images/screenshot-202026-01-06-20at-2019.png",
    },
    {
      title: "Машинно тониране",
      description: "Професионално тониране на боя според Вашите предпочитания",
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          className="w-12 h-12"
        >
          <path d="M2 12h20" />
          <path d="M10 18H3a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h7" />
          <path d="M12 12v6" />
          <path d="M12 12l7-7" />
          <path d="M19 5v7" />
          <circle cx="19" cy="19" r="3" />
        </svg>
      ),
      image: "/images/screenshot-202026-01-06-20at-2019.png",
    },
    {
      title: "3D проектиране",
      description: "Визуализирайте Вашите идеи с помощта на нашите специалисти",
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          className="w-12 h-12"
        >
          <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
          <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
          <line x1="12" y1="22.08" x2="12" y2="12" />
        </svg>
      ),
      image: "/images/screenshot-202026-01-06-20at-2019.png",
    },
  ]

  return (
    <div className="min-h-screen bg-[#f3f3f3] py-8">
      {/* Header */}
      <div className="max-w-[1400px] mx-auto px-4 lg:px-8 mb-8">
        <div className="bg-white rounded-2xl shadow-sm overflow-visible border-b border-[#e5e5e5]">
          <div className="flex items-center h-14 relative">
            <Link href="/home" className="group relative h-full flex items-center">
              {/* Arrow background on hover - no animation, always visible on hover */}
              <span
                className="absolute left-0 top-0 bottom-0 w-32 bg-orange-500 rounded-l-2xl opacity-0 group-hover:opacity-100 transition-opacity"
                style={{
                  clipPath: "polygon(0 0, calc(100% - 16px) 0, 100% 50%, calc(100% - 16px) 100%, 0 100%)",
                  borderRight: "1px solid #f3f3f3",
                }}
              />

              {/* Home icon container */}
              <div className="relative z-10 w-16 h-full flex items-center justify-center">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  className="w-6 h-6 group-hover:text-white transition-colors"
                >
                  <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                  <polyline points="9 22 9 12 15 12 15 22" />
                </svg>
              </div>
            </Link>
            <h1 className="text-xl font-bold text-gray-800 px-6 ml-24 relative z-20">
              Професионални услуги от Praktis.bg
            </h1>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-[1400px] mx-auto px-4 lg:px-8">
        <div className="bg-white rounded-2xl shadow-sm p-12">
          <h2 className="text-4xl font-bold text-gray-900 mb-4">Професионални услуги от Praktis.bg</h2>
          <p className="text-lg text-gray-600 leading-relaxed mb-12">
            Голямата гама от услуги, които предлагаме в хипермаркети PRAKTIS, ще Ви помогне още по-бързо и лесно да
            реализирате Вашите проекти. Ние сме тук за всичко, от което имате нужда.
          </p>

          {/* Services Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {services.map((service, index) => (
              <div key={index} className="relative group">
                <div className="relative h-96 rounded-2xl overflow-hidden">
                  <Image
                    src={`/.jpg?key=gj9fm&height=400&width=300&query=${service.title}`}
                    alt={service.title}
                    fill
                    className="object-cover"
                  />
                  <div className="absolute inset-0 bg-black/20" />

                  {/* Content Card */}
                  <div className="absolute bottom-0 left-0 right-0 bg-white rounded-2xl m-4 p-6 flex flex-col">
                    <h3 className="text-2xl font-bold text-gray-900 mb-3 leading-tight">{service.title}</h3>
                    <p className="text-gray-600 text-sm mb-6 leading-relaxed flex-grow">{service.description}</p>

                    {/* Bottom Action */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center text-gray-700">
                        <div className="mr-3">{service.icon}</div>
                        <span className="text-sm font-medium">Виж повече</span>
                      </div>
                      <button className="bg-green-600 hover:bg-green-700 rounded-full p-3 transition-colors shadow-md">
                        <Plus className="w-5 h-5 text-white" />
                      </button>
                    </div>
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
