import { getCategoriesWithProductCount } from "@/lib/db-connection"
import { WalmartNavbar } from "@/components/walmart-navbar"
import { Footer } from "@/components/footer"
import Link from "next/link"
import { ChevronLeft, Grid2X2, SlidersHorizontal } from "lucide-react"

export const dynamic = "force-dynamic"

export default async function CategoriesPage() {
  // Извличаме категориите от базата данни с брой продукти
  const { success, data: categories, error } = await getCategoriesWithProductCount()

  console.log(`Categories page: Got ${categories?.length || 0} categories, success: ${success}`)
  if (error) {
    console.error("Categories page error:", error)
  }

  // За демонстрация използваме първата категория като текуща
  const currentCategory = categories && categories.length > 0 ? categories[0] : null
  const productCount = currentCategory?.product_count || 0

  // Извличаме родителските категории за навигация
  const parentCategories = [
    { name: "Начало", slug: "/" },
    { name: "Експрес", slug: "/express" },
    { name: "Дом", slug: "/home" },
    { name: "Кухня", slug: "/kitchen" },
  ]

  return (
    <div className="flex flex-col min-h-screen bg-gray-50">
      <WalmartNavbar />
      <main className="flex-grow">
        <div className="container mx-auto px-4 py-4">
          {/* Breadcrumb навигация */}
          <div className="flex items-center gap-4 text-gray-500 mb-4 overflow-x-auto">
            {parentCategories.map((cat, index) => (
              <Link key={index} href={cat.slug} className="text-gray-500 hover:text-gray-700 whitespace-nowrap">
                {cat.name}
              </Link>
            ))}
          </div>

          {/* Заглавие на категорията с брой продукти */}
          <div className="flex items-baseline mb-6">
            <h1 className="text-2xl font-bold mr-3">{currentCategory?.name_bg || "Аксесоари за подправки"}</h1>
            <span className="text-gray-500">{productCount} продукта</span>
          </div>

          {/* Бутони за връщане към родителски категории */}
          <div className="flex gap-2 overflow-x-auto mb-6">
            {parentCategories.slice(1).map((cat, index) => (
              <Link
                key={index}
                href={cat.slug}
                className="flex items-center gap-1 bg-gray-100 hover:bg-gray-200 px-4 py-2 rounded-full whitespace-nowrap"
              >
                <ChevronLeft size={16} />
                <span>{cat.name}</span>
              </Link>
            ))}
            <div className="flex items-center gap-1 bg-gray-100 px-4 py-2 rounded-full whitespace-nowrap">
              <span>Аксесоари за подправки</span>
            </div>
          </div>

          {/* Контроли за сортиране и изглед */}
          <div className="flex justify-between items-center mb-4">
            <button className="p-2">
              <Grid2X2 size={24} />
            </button>

            <div className="relative">
              <select className="appearance-none bg-transparent pr-8 py-2 font-medium">
                <option>По популярност</option>
                <option>По цена (възх.)</option>
                <option>По цена (низх.)</option>
                <option>По новост</option>
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2">
                <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
                  <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" />
                </svg>
              </div>
            </div>

            <button className="p-2">
              <SlidersHorizontal size={24} />
            </button>
          </div>

          {/* Секция за разпродажба */}
          <div className="bg-purple-500 text-white rounded-lg p-4 mb-6 flex justify-between items-center">
            <span className="font-bold text-lg">РАЗПРОДАЖБА</span>
            <div className="w-12 h-6 bg-gray-200 rounded-full p-1 flex">
              <div className="w-4 h-4 bg-white rounded-full ml-auto"></div>
            </div>
          </div>

          {/* Филтри */}
          <div className="flex gap-2 overflow-x-auto mb-6">
            <button className="flex items-center gap-1 bg-gray-100 hover:bg-gray-200 px-4 py-2 rounded-full whitespace-nowrap">
              <span>Категория</span>
              <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
                <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" />
              </svg>
            </button>
            <button className="flex items-center gap-1 bg-gray-100 hover:bg-gray-200 px-4 py-2 rounded-full whitespace-nowrap">
              <span>Цена</span>
              <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
                <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" />
              </svg>
            </button>
            <button className="flex items-center gap-1 bg-gray-100 hover:bg-gray-200 px-4 py-2 rounded-full whitespace-nowrap">
              <span>Срок на доставка</span>
              <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
                <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" />
              </svg>
            </button>
          </div>

          {/* Списък с продукти от категорията */}
          {!success || !categories || categories.length === 0 ? (
            <div className="bg-white p-8 rounded-lg shadow-sm text-center">
              <p className="text-gray-500">Няма намерени категории.</p>
              <p className="mt-2 text-sm text-gray-400">
                {error ? `Грешка: ${String(error)}` : "Моля, проверете връзката с базата данни или добавете категории."}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
              {categories.map((category: any) => (
                <div
                  key={category.category_id}
                  className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden"
                >
                  <div className="p-2">
                    <div className="aspect-square bg-gray-100 rounded-lg mb-2 flex items-center justify-center">
                      <span className="text-gray-400 text-xs">Изображение</span>
                    </div>
                    <h3 className="text-sm font-medium line-clamp-2 mb-1">{category.name_bg || "Category Name"}</h3>
                    <p className="text-green-600 font-medium text-sm">{Math.floor(Math.random() * 1000) + 100} лв.</p>
                    <button className="w-full mt-2 bg-green-600 hover:bg-green-700 text-white py-1 px-2 rounded text-sm">
                      Добави в кошницата
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  )
}
