import { searchProducts } from "@/lib/db"
import { MobileBottomNav } from "@/components/mobile-bottom-nav"
import { ProductCard } from "@/components/product-card"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"

export default async function SearchResultsPage({
  searchParams,
}: {
  searchParams: { [key: string]: string | string[] | undefined }
}) {
  const query = searchParams.q as string | undefined

  if (!query) {
    return (
      <div className="flex flex-col min-h-screen bg-gray-50">
        <main className="flex-grow container mx-auto px-4 py-8">
          <div className="bg-white p-8 rounded-lg shadow text-center">
            <h2 className="text-xl font-bold text-red-600 mb-4">Няма търсене</h2>
            <p className="text-gray-700 mb-4">Моля, въведете дума за търсене.</p>
            <Link href="/" className="inline-flex items-center text-[#0ea5e9] hover:text-[#0284c7] font-medium">
              <ArrowLeft size={16} className="mr-2" />
              Обратно към началната страница
            </Link>
          </div>
        </main>
        <MobileBottomNav />
      </div>
    )
  }

  try {
    // Търсим продукти с по-голям лимит (50 вместо 10)
    const { data: products, error } = await searchProducts(query, 50)

    return (
      <div className="flex flex-col min-h-screen bg-gray-50">
        <main className="flex-grow">
          <div className="container mx-auto px-4 py-8">
            <div className="mb-6">
              <Link href="/" className="inline-flex items-center text-[#0ea5e9] hover:text-[#0284c7] font-medium">
                <ArrowLeft size={16} className="mr-2" />
                Обратно към началната страница
              </Link>
            </div>

            <h1 className="text-2xl font-bold text-gray-800 mb-6">Резултати от търсенето за "{query}"</h1>

            {error ? (
              <div className="bg-white p-8 rounded-lg shadow text-center">
                <h2 className="text-xl font-bold text-red-600 mb-4">Грешка при търсенето</h2>
                <p className="text-gray-700">{String(error)}</p>
              </div>
            ) : products && products.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                {products.map((product: any) => (
                  <ProductCard key={product.product_id} product={product} />
                ))}
              </div>
            ) : (
              <div className="bg-white p-8 rounded-lg shadow text-center">
                <h2 className="text-xl font-bold text-gray-600 mb-4">Няма намерени продукти</h2>
                <p className="text-gray-700">
                  Не бяха намерени продукти, отговарящи на "{query}". Моля, опитайте с друга дума.
                </p>
              </div>
            )}
          </div>
        </main>
        <MobileBottomNav />
      </div>
    )
  } catch (error) {
    console.error("Error in SearchResultsPage:", error)

    return (
      <div className="flex flex-col min-h-screen bg-gray-50">
        <main className="flex-grow container mx-auto px-4 py-8">
          <div className="bg-white p-8 rounded-lg shadow text-center">
            <h2 className="text-xl font-bold text-red-600 mb-4">Грешка при търсенето</h2>
            <p className="text-gray-700 mb-4">Възникна неочаквана грешка. Моля, опитайте отново по-късно.</p>
            <Link href="/" className="inline-flex items-center text-[#0ea5e9] hover:text-[#0284c7] font-medium">
              <ArrowLeft size={16} className="mr-2" />
              Обратно към началната страница
            </Link>
          </div>
        </main>
        <MobileBottomNav />
      </div>
    )
  }
}
