import { WalmartNavbar } from "@/components/walmart-navbar"
import { Footer } from "@/components/footer"

export default function CategoryLoading() {
  return (
    <div className="flex flex-col min-h-screen bg-gray-50">
      <WalmartNavbar cartCount={0} />
      <main className="flex-grow">
        <div className="container mx-auto px-4 py-4">
          {/* Breadcrumb навигация (скелетон) */}
          <div className="flex items-center gap-4 mb-4 overflow-x-auto">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-4 bg-gray-200 rounded w-20 animate-pulse"></div>
            ))}
          </div>

          {/* Заглавие на категорията (скелетон) */}
          <div className="flex items-baseline mb-6">
            <div className="h-8 bg-gray-200 rounded w-48 mr-3 animate-pulse"></div>
            <div className="h-5 bg-gray-200 rounded w-20 animate-pulse"></div>
          </div>

          {/* Бутони за връщане (скелетон) */}
          <div className="flex gap-2 overflow-x-auto mb-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-10 bg-gray-200 rounded-full w-32 animate-pulse"></div>
            ))}
          </div>

          {/* Контроли (скелетон) */}
          <div className="flex justify-between items-center mb-4">
            <div className="h-8 w-8 bg-gray-200 rounded animate-pulse"></div>
            <div className="h-8 w-36 bg-gray-200 rounded animate-pulse"></div>
            <div className="h-8 w-8 bg-gray-200 rounded animate-pulse"></div>
          </div>

          {/* Секция за разпродажба (скелетон) */}
          <div className="bg-gray-200 rounded-lg p-4 mb-6 h-14 animate-pulse"></div>

          {/* Филтри (скелетон) */}
          <div className="flex gap-2 overflow-x-auto mb-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-10 bg-gray-200 rounded-full w-28 animate-pulse"></div>
            ))}
          </div>

          {/* Продукти (скелетон) */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            {Array.from({ length: 10 }).map((_, index) => (
              <div key={index} className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden p-2">
                <div className="aspect-square bg-gray-200 rounded-lg mb-2 animate-pulse"></div>
                <div className="h-4 bg-gray-200 rounded w-full mb-2 animate-pulse"></div>
                <div className="h-4 bg-gray-200 rounded w-1/2 mb-2 animate-pulse"></div>
                <div className="h-8 bg-gray-200 rounded w-full mt-2 animate-pulse"></div>
              </div>
            ))}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  )
}
