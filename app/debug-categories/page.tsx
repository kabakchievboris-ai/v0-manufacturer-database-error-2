import { sql } from "@/lib/db"

export default async function DebugCategoriesPage() {
  // Fetch a sample of products with their categories
  const products = await sql`
    SELECT product_id, name_bg, product_category 
    FROM product 
    WHERE product_category IS NOT NULL AND product_category != '' 
    LIMIT 20
  `

  // Fetch all unique category values
  const uniqueCategories = await sql`
    SELECT DISTINCT product_category 
    FROM product 
    WHERE product_category IS NOT NULL AND product_category != '' 
    LIMIT 50
  `

  return (
    <div className="container mx-auto p-6">
      <h1 className="text-2xl font-bold mb-6">Debug Categories</h1>

      <div className="mb-8">
        <h2 className="text-xl font-semibold mb-4">Sample Products with Categories</h2>
        <div className="overflow-x-auto">
          <table className="min-w-full bg-white border border-gray-300">
            <thead>
              <tr>
                <th className="py-2 px-4 border-b">ID</th>
                <th className="py-2 px-4 border-b">Name</th>
                <th className="py-2 px-4 border-b">Category</th>
              </tr>
            </thead>
            <tbody>
              {products.map((product: any) => (
                <tr key={product.product_id}>
                  <td className="py-2 px-4 border-b">{product.product_id}</td>
                  <td className="py-2 px-4 border-b">{product.name_bg}</td>
                  <td className="py-2 px-4 border-b font-mono text-sm">{product.product_category}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div>
        <h2 className="text-xl font-semibold mb-4">Unique Category Values</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {uniqueCategories.map((cat: any, index: number) => (
            <div key={index} className="bg-gray-100 p-3 rounded font-mono text-sm">
              {cat.product_category}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
