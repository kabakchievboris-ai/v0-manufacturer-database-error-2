import { NextResponse } from "next/server"
import { parseProductOptions, calculateTotalPrice } from "@/lib/product-options"

export async function POST(request: Request) {
  try {
    const { optionsString, basePrice, selectedOptions } = await request.json()

    // Parse options
    const parsedOptions = parseProductOptions(optionsString)

    // Calculate price
    const calculatedPrice = calculateTotalPrice(basePrice, selectedOptions, parsedOptions)

    return NextResponse.json({
      success: true,
      parsedOptions,
      calculatedPrice,
    })
  } catch (error) {
    console.error("Error in test-product-options API:", error)
    return NextResponse.json({ success: false, error: (error as Error).message }, { status: 500 })
  }
}
