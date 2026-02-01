"use client"

import { useState } from "react"
import { parseProductOptions, calculateTotalPrice } from "@/lib/product-options"

export default function TestOptionsPage() {
  const [productId, setProductId] = useState("39370")
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<any>(null)
  const [testOption, setTestOption] = useState("")
  const [parsedOptions, setParsedOptions] = useState<any[]>([])
  const [selectedOptions, setSelectedOptions] = useState<Record<number, number>>({})
  const [basePrice, setBasePrice] = useState(0)
  const [calculatedPrice, setCalculatedPrice] = useState(0)

  const fetchOptions = async () => {
    setLoading(true)
    try {
      const response = await fetch(`/api/test-product-options?productId=${productId}`)
      const data = await response.json()
      setResult(data)
      setParsedOptions(data.parsedOptions || [])
      setBasePrice(data.product?.price || 0)

      // Initialize selected options
      const initialOptions: Record<number, number> = {}
      if (data.parsedOptions && data.parsedOptions.length > 0) {
        data.parsedOptions.forEach((option: any) => {
          if (option.values && option.values.length > 0) {
            initialOptions[option.option_id] = option.values[0].option_value_id
          }
        })
      }
      setSelectedOptions(initialOptions)

      // Calculate initial price
      const initialPrice = calculateTotalPrice(data.product?.price || 0, initialOptions, data.parsedOptions || [])
      setCalculatedPrice(initialPrice)
    } catch (error) {
      console.error("Error fetching options:", error)
    } finally {
      setLoading(false)
    }
  }

  const testParseOption = () => {
    try {
      const parsed = parseProductOptions(testOption)
      setParsedOptions(parsed)
    } catch (error) {
      console.error("Error parsing test option:", error)
    }
  }

  const handleOptionChange = (optionId: number, valueId: number) => {
    const newSelectedOptions = {
      ...selectedOptions,
      [optionId]: valueId,
    }
    setSelectedOptions(newSelectedOptions)

    const newPrice = calculateTotalPrice(basePrice, newSelectedOptions, parsedOptions)
    setCalculatedPrice(newPrice)
  }

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-2xl font-bold mb-4">Test Product Options</h1>

      <div className="mb-6 p-4 border rounded-lg">
        <h2 className="text-lg font-semibold mb-2">Fetch Product Options</h2>
        <div className="flex gap-2 mb-4">
          <input
            type="text"
            value={productId}
            onChange={(e) => setProductId(e.target.value)}
            placeholder="Product ID"
            className="border p-2 rounded"
          />
          <button onClick={fetchOptions} disabled={loading} className="bg-blue-500 text-white px-4 py-2 rounded">
            {loading ? "Loading..." : "Fetch Options"}
          </button>
        </div>

        {result && (
          <div className="mt-4">
            <h3 className="font-medium">Product: {result.product?.name}</h3>
            <p>Base Price: {result.product?.price} лв</p>
            <p>Calculated Price: {calculatedPrice.toFixed(2)} лв</p>

            <div className="mt-4">
              <h3 className="font-medium mb-2">Raw Options:</h3>
              <pre className="bg-gray-100 p-2 rounded overflow-auto max-h-40">
                {JSON.stringify(result.rawOptions, null, 2)}
              </pre>
            </div>

            <div className="mt-4">
              <h3 className="font-medium mb-2">Parsed Options:</h3>
              <pre className="bg-gray-100 p-2 rounded overflow-auto max-h-40">
                {JSON.stringify(result.parsedOptions, null, 2)}
              </pre>
            </div>

            <div className="mt-4">
              <h3 className="font-medium mb-2">Option Selection:</h3>
              {parsedOptions.map((option) => (
                <div key={option.option_id} className="mb-4">
                  <p className="font-medium">{option.name}</p>
                  <div className="flex flex-wrap gap-2 mt-1">
                    {option.values.map((value: any) => (
                      <button
                        key={value.option_value_id}
                        onClick={() => handleOptionChange(option.option_id, value.option_value_id)}
                        className={`px-3 py-1 border rounded ${
                          selectedOptions[option.option_id] === value.option_value_id
                            ? "bg-green-100 border-green-500"
                            : "bg-white"
                        }`}
                      >
                        {value.name}
                        {value.price_modifier !== undefined &&
                          ` (${value.price_modifier > 0 ? "+" : ""}${value.price_modifier} лв)`}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="p-4 border rounded-lg">
        <h2 className="text-lg font-semibold mb-2">Test Option Parser</h2>
        <div className="flex gap-2 mb-4">
          <textarea
            value={testOption}
            onChange={(e) => setTestOption(e.target.value)}
            placeholder="Enter option string to test"
            className="border p-2 rounded w-full"
            rows={3}
          />
        </div>
        <button onClick={testParseOption} className="bg-green-500 text-white px-4 py-2 rounded">
          Parse Option
        </button>

        {parsedOptions.length > 0 && (
          <div className="mt-4">
            <h3 className="font-medium mb-2">Parsed Result:</h3>
            <pre className="bg-gray-100 p-2 rounded overflow-auto max-h-40">
              {JSON.stringify(parsedOptions, null, 2)}
            </pre>
          </div>
        )}
      </div>
    </div>
  )
}
