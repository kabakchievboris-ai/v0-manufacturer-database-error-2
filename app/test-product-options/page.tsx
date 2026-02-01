"use client"

import { useState, useEffect } from "react"
import { parseProductOptions, calculateTotalPrice, type ProductOption } from "@/lib/product-options"
import { ProductOptions } from "@/components/product-options"

export default function TestProductOptions() {
  const [optionsString, setOptionsString] = useState<string>(
    "select:Дължина, м:1.60 м:=33.9000:8:1:=0.50000000:1:5297-01|select:Дължина, м:1.80 м:=36.9000:0:1:=0.50000000:1:437-5297-01|select:Дължина, м:2.10 м:=45.8000:21:1:=0.50000000:1:440-5297-01",
  )
  const [parsedOptions, setParsedOptions] = useState<ProductOption[]>([])
  const [selectedOptions, setSelectedOptions] = useState<Record<number, number>>({})
  const [basePrice, setBasePrice] = useState<number>(30)
  const [calculatedPrice, setCalculatedPrice] = useState<number>(basePrice)

  // Parse options when the string changes
  useEffect(() => {
    try {
      const options = parseProductOptions(optionsString)
      setParsedOptions(options)

      // Initialize selected options
      const initialSelectedOptions: Record<number, number> = {}
      options.forEach((option) => {
        if (option.values && option.values.length > 0) {
          initialSelectedOptions[option.option_id] = option.values[0].option_value_id
        }
      })
      setSelectedOptions(initialSelectedOptions)

      // Calculate initial price
      const initialPrice = calculateTotalPrice(basePrice, initialSelectedOptions, options)
      setCalculatedPrice(initialPrice)
    } catch (error) {
      console.error("Error parsing options:", error)
    }
  }, [optionsString, basePrice])

  // Handle option change
  const handleOptionChange = (optionId: number, valueId: number) => {
    const newSelectedOptions = {
      ...selectedOptions,
      [optionId]: valueId,
    }
    setSelectedOptions(newSelectedOptions)

    // Recalculate price
    const newPrice = calculateTotalPrice(basePrice, newSelectedOptions, parsedOptions)
    setCalculatedPrice(newPrice)
  }

  // Format price
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("bg-BG", {
      style: "currency",
      currency: "BGN",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(price)
  }

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-2xl font-bold mb-4">Test Product Options</h1>

      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-1">Options String</label>
        <textarea
          value={optionsString}
          onChange={(e) => setOptionsString(e.target.value)}
          className="w-full p-2 border border-gray-300 rounded-md"
          rows={4}
        />
      </div>

      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-1">Base Price</label>
        <input
          type="number"
          value={basePrice}
          onChange={(e) => setBasePrice(Number(e.target.value))}
          className="p-2 border border-gray-300 rounded-md"
        />
      </div>

      <div className="bg-gray-100 p-4 rounded-md mb-4">
        <h2 className="text-lg font-medium mb-2">Parsed Options</h2>
        <pre className="bg-white p-2 rounded-md overflow-auto text-xs">{JSON.stringify(parsedOptions, null, 2)}</pre>
      </div>

      <div className="bg-gray-100 p-4 rounded-md mb-4">
        <h2 className="text-lg font-medium mb-2">Selected Options</h2>
        <pre className="bg-white p-2 rounded-md overflow-auto text-xs">{JSON.stringify(selectedOptions, null, 2)}</pre>
      </div>

      <div className="mb-4">
        <h2 className="text-lg font-medium mb-2">Product Options Component</h2>
        {parsedOptions.length > 0 ? (
          <div className="bg-white p-4 rounded-md shadow-sm">
            <ProductOptions
              options={parsedOptions}
              selectedOptions={selectedOptions}
              onOptionChange={handleOptionChange}
            />
          </div>
        ) : (
          <p className="text-red-500">No options parsed</p>
        )}
      </div>

      <div className="bg-blue-50 p-4 rounded-md mb-4">
        <h2 className="text-lg font-medium mb-2">Price Calculation</h2>
        <div className="flex items-center space-x-4">
          <div>
            <span className="text-sm text-gray-500">Base Price:</span>
            <div className="text-lg font-bold">{formatPrice(basePrice)}</div>
          </div>
          <div className="text-2xl">→</div>
          <div>
            <span className="text-sm text-gray-500">Calculated Price:</span>
            <div className="text-lg font-bold text-blue-600">{formatPrice(calculatedPrice)}</div>
          </div>
        </div>
      </div>
    </div>
  )
}
