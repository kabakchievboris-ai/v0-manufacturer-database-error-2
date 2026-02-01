import { type NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest) {
  // This is a fallback endpoint that always returns static data
  // It's used when all other product fetching methods fail

  return NextResponse.json({
    success: true,
    data: [
      {
        product_id: 1,
        name_bg: "Примерен продукт 1",
        price: 19.99,
        image: "/placeholder.svg?height=300&width=300&text=Продукт+1",
        model: "sample1",
      },
      {
        product_id: 2,
        name_bg: "Примерен продукт 2",
        price: 29.99,
        image: "/placeholder.svg?height=300&width=300&text=Продукт+2",
        model: "sample2",
      },
      {
        product_id: 3,
        name_bg: "Примерен продукт 3",
        price: 39.99,
        image: "/placeholder.svg?height=300&width=300&text=Продукт+3",
        model: "sample3",
      },
      {
        product_id: 4,
        name_bg: "Примерен продукт 4",
        price: 49.99,
        image: "/placeholder.svg?height=300&width=300&text=Продукт+4",
        model: "sample4",
      },
      {
        product_id: 5,
        name_bg: "Примерен продукт 5",
        price: 59.99,
        image: "/placeholder.svg?height=300&width=300&text=Продукт+5",
        model: "sample5",
      },
    ],
  })
}
