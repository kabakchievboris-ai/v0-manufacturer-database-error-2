import { searchProducts } from "@/lib/db"
import { NextResponse } from "next/server"

// Създаваме мап за кеширане на резултати
const CACHE_DURATION = 5 * 60 * 1000 // 5 минути в милисекунди
const cache = new Map<string, { data: any; timestamp: number }>()

export async function GET(request: Request) {
  try {
    const url = new URL(request.url)
    const query = url.searchParams.get("q")

    if (!query || query.length < 2) {
      return NextResponse.json({ suggestions: [] })
    }

    // Проверка за кеширани резултати
    const cacheKey = query.toLowerCase()
    const now = Date.now()
    const cachedResult = cache.get(cacheKey)

    if (cachedResult && now - cachedResult.timestamp < CACHE_DURATION) {
      console.log(`Cache hit for query: ${query}`)
      return NextResponse.json({ suggestions: cachedResult.data })
    }

    // Ако няма кеширани резултати, изпълняваме заявката
    console.log(`Cache miss for query: ${query}, fetching from DB`)
    const { data, error } = await searchProducts(query, 10)

    if (error) {
      return NextResponse.json({ error: "Failed to fetch suggestions" }, { status: 500 })
    }

    // Форматираме резултатите
    const suggestions = data.map((product: any) => ({
      id: product.product_id,
      name: product.name_bg,
      model: product.model,
      image: product.image,
      price: product.price,
      url: `/product/${product.model}`,
    }))

    // Кеширане на резултатите
    cache.set(cacheKey, { data: suggestions, timestamp: now })

    // Почистване на стари кеширани стойности
    if (cache.size > 100) {
      // Ограничаваме размера на кеша
      const keysToDelete = []
      for (const [key, value] of cache.entries()) {
        if (now - value.timestamp > CACHE_DURATION) {
          keysToDelete.push(key)
        }
      }
      keysToDelete.forEach((key) => cache.delete(key))
    }

    return NextResponse.json({ suggestions })
  } catch (error) {
    console.error("Error in search suggestions API:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
