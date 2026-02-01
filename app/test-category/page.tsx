"use client"

import { useState } from "react"

export default function TestCategoryPage() {
  const [category, setCategory] = useState("")
  const [results, setResults] = useState<any>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const testCategory = async () => {
    if (!category) {
      setError("Моля, въведете категория")
      return
    }

    setLoading(true)
    setError(null)

    try {
      const response = await fetch(`/api/test-category?category=${encodeURIComponent(category)}`)
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || "Грешка при тестване на категорията")
      }

      setResults(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Неочаквана грешка")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-2xl font-bold mb-4">Тест на категория</h1>

      <div className="mb-4">
        <label className="block mb-2">Категория:</label>
        <input
          type="text"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="border p-2 w-full rounded"
          placeholder="Въведете път на категория, напр. 'Риболов > Въдици'"
        />
      </div>

      <button
        onClick={testCategory}
        disabled={loading}
        className="bg-blue-500 text-white px-4 py-2 rounded disabled:bg-blue-300"
      >
        {loading ? "Тестване..." : "Тествай категория"}
      </button>

      {error && <div className="mt-4 p-3 bg-red-100 text-red-700 rounded">{error}</div>}

      {results && (
        <div className="mt-4">
          <h2 className="text-xl font-semibold mb-2">Резултати:</h2>
          <div className="bg-gray-100 p-4 rounded">
            <p>
              <strong>Категория:</strong> {results.category}
            </p>
            <p>
              <strong>Брой продукти:</strong> {results.count}
            </p>

            {results.sample && (
              <div className="mt-2">
                <p>
                  <strong>Примерен продукт:</strong>
                </p>
                <pre className="bg-white p-2 rounded text-sm overflow-auto max-h-40">
                  {JSON.stringify(results.sample, null, 2)}
                </pre>
              </div>
            )}

            {results.data && results.data.length > 0 && (
              <div className="mt-4">
                <p>
                  <strong>Първите {results.data.length} продукта:</strong>
                </p>
                <ul className="list-disc pl-5">
                  {results.data.map((product: any, index: number) => (
                    <li key={index} className="mb-1">
                      {product.name_bg || product.name} (ID: {product.product_id})
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
