import { getProducts } from "@/lib/db"
import Image from "next/image"

export default async function ProductsPage() {
  const products = await getProducts()

  return (
    <div className="container mx-auto py-8">
      <h1 className="text-3xl font-bold mb-6">Products from Database</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {Array.isArray(products) && products.length > 0 ? (
          products.map((product: any) => (
            <div key={product.product_id} className="border rounded-lg overflow-hidden shadow-md">
              {product.image_url ? (
                <div className="aspect-square relative">
                  <Image
                    src={product.image_url || "/placeholder.svg"}
                    alt={product.name}
                    fill
                    className="object-cover"
                  />
                </div>
              ) : (
                <div className="aspect-square bg-gray-200 flex items-center justify-center">
                  <span className="text-gray-500">No image</span>
                </div>
              )}

              <div className="p-4">
                <h2 className="text-lg font-semibold">{product.name}</h2>
                <p className="text-gray-600 line-clamp-2 text-sm mt-1">{product.description}</p>
                <div className="mt-2 flex justify-between items-center">
                  <span className="font-bold text-lg">${Number.parseFloat(product.price).toFixed(2)}</span>
                  <span className="text-sm text-gray-500">Stock: {product.stock}</span>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="col-span-full text-center py-12">
            <p className="text-gray-500">No products found in the database.</p>
          </div>
        )}
      </div>
    </div>
  )
}
