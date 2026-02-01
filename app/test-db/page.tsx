import { testConnection, getProducts } from "@/lib/db"

export default async function TestDbPage() {
  // Test the database connection
  const { success, data: connectionData, error: connectionError } = await testConnection()

  // Try to fetch some products
  const { data: products, error: productsError } = await getProducts(10, 0)

  return (
    <div className="container mx-auto p-8">
      <h1 className="text-2xl font-bold mb-6">Database Connection Test</h1>

      <div className="mb-8 p-4 rounded-lg border">
        <h2 className="text-xl font-semibold mb-2">Connection Status</h2>
        {success ? (
          <div className="bg-green-100 text-green-800 p-3 rounded">
            <p className="font-medium">Connection successful!</p>
            <p className="text-sm mt-1">Server time: {JSON.stringify(connectionData)}</p>
          </div>
        ) : (
          <div className="bg-red-100 text-red-800 p-3 rounded">
            <p className="font-medium">Connection failed</p>
            <p className="text-sm mt-1">Error: {connectionError ? String(connectionError) : "Unknown error"}</p>
          </div>
        )}
      </div>

      <div className="mb-8">
        <h2 className="text-xl font-semibold mb-2">Products Test</h2>
        {productsError ? (
          <div className="bg-red-100 text-red-800 p-3 rounded">
            <p className="font-medium">Error fetching products</p>
            <p className="text-sm mt-1">Error: {String(productsError)}</p>
          </div>
        ) : (
          <div>
            <p className="mb-2">Found {products?.length || 0} products</p>
            <div className="bg-gray-50 p-4 rounded-lg border overflow-auto max-h-96">
              <pre className="text-sm">{JSON.stringify(products, null, 2)}</pre>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
