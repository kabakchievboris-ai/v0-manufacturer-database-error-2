import { sql } from "@/lib/db"
import Link from "next/link"

async function getDatabaseStats() {
  try {
    // Test connection
    const connectionTest = await sql`SELECT NOW() as current_time`

    // Get table counts
    const categoriesCount = await sql`SELECT COUNT(*) as count FROM categories`
    const productsCount = await sql`SELECT COUNT(*) as count FROM product`

    // Get recent products
    const recentProducts = await sql`
      SELECT product_id, name_bg, price, date_added 
      FROM product 
      ORDER BY date_added DESC 
      LIMIT 5
    `

    return {
      success: true,
      connectionTime: connectionTest[0]?.current_time,
      categoriesCount: categoriesCount[0]?.count || 0,
      productsCount: productsCount[0]?.count || 0,
      recentProducts,
      error: null,
    }
  } catch (error: any) {
    console.error("Database error:", error)
    return {
      success: false,
      error: error.message,
    }
  }
}

export default async function DatabaseDashboardPage() {
  const stats = await getDatabaseStats()

  return (
    <div className="container mx-auto p-6">
      <h1 className="text-3xl font-bold mb-6">Database Dashboard</h1>

      {stats.success ? (
        <div className="space-y-8">
          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <h2 className="text-lg font-medium text-green-800 flex items-center">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
                <path
                  fillRule="evenodd"
                  d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                  clipRule="evenodd"
                />
              </svg>
              Connection Successful
            </h2>
            <p className="text-green-700 mt-1">Database time: {stats.connectionTime?.toString()}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white border rounded-lg shadow-sm p-6">
              <h2 className="text-xl font-semibold mb-4">Database Statistics</h2>
              <div className="space-y-4">
                <div className="flex justify-between items-center pb-2 border-b">
                  <span className="text-gray-600">Categories</span>
                  <span className="font-medium">{stats.categoriesCount}</span>
                </div>
                <div className="flex justify-between items-center pb-2 border-b">
                  <span className="text-gray-600">Products</span>
                  <span className="font-medium">{stats.productsCount}</span>
                </div>
              </div>
            </div>

            <div className="bg-white border rounded-lg shadow-sm p-6">
              <h2 className="text-xl font-semibold mb-4">Recent Products</h2>
              {stats.recentProducts && stats.recentProducts.length > 0 ? (
                <ul className="space-y-3">
                  {stats.recentProducts.map((product: any) => (
                    <li key={product.product_id} className="pb-2 border-b">
                      <div className="font-medium">{product.name_bg}</div>
                      <div className="flex justify-between text-sm text-gray-500">
                        <span>${product.price}</span>
                        <span>{new Date(product.date_added).toLocaleDateString()}</span>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-gray-500">No products found</p>
              )}
            </div>
          </div>

          <div className="bg-white border rounded-lg shadow-sm p-6">
            <h2 className="text-xl font-semibold mb-4">Database Management</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Link
                href="/setup-database"
                className="flex items-center justify-center p-4 bg-blue-50 border border-blue-200 rounded-lg hover:bg-blue-100 transition-colors"
              >
                <span className="font-medium text-blue-700">Setup Database</span>
              </Link>
              <Link
                href="/admin/categories"
                className="flex items-center justify-center p-4 bg-purple-50 border border-purple-200 rounded-lg hover:bg-purple-100 transition-colors"
              >
                <span className="font-medium text-purple-700">Manage Categories</span>
              </Link>
              <Link
                href="/admin/products"
                className="flex items-center justify-center p-4 bg-amber-50 border border-amber-200 rounded-lg hover:bg-amber-100 transition-colors"
              >
                <span className="font-medium text-amber-700">Manage Products</span>
              </Link>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-red-50 border border-red-200 rounded-lg p-6">
          <h2 className="text-lg font-medium text-red-800 flex items-center">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
              <path
                fillRule="evenodd"
                d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                clipRule="evenodd"
              />
            </svg>
            Connection Failed
          </h2>
          <p className="text-red-700 mt-1">Error: {stats.error}</p>
          <div className="mt-4">
            <h3 className="font-medium text-red-800">Troubleshooting Steps:</h3>
            <ul className="list-disc pl-5 mt-2 text-red-700 space-y-1">
              <li>Verify your DATABASE_URL environment variable is set correctly</li>
              <li>Check if your IP is allowed in the database firewall settings</li>
              <li>Ensure your database server is running</li>
              <li>Try the connection test pages below</li>
            </ul>
          </div>
          <div className="mt-6 flex flex-wrap gap-4">
            <Link
              href="/test-db-connection"
              className="px-4 py-2 bg-white border border-red-300 rounded-md text-red-700 hover:bg-red-50"
            >
              Test Connection
            </Link>
            <Link
              href="/neon-test"
              className="px-4 py-2 bg-white border border-red-300 rounded-md text-red-700 hover:bg-red-50"
            >
              Neon Test
            </Link>
          </div>
        </div>
      )}
    </div>
  )
}
