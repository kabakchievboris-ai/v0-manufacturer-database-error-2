"use client"

import { createContext, useState, useContext, type ReactNode } from "react"

type Product = {
  id: number
  name: string
  description: string
  price: number
  originalPrice: number | null
  rating: number
  reviews: number
  image: string
  specs: Record<string, string>
}

interface CompareContextType {
  compareMode: boolean
  setCompareMode: (mode: boolean) => void
  selectedProducts: number[]
  toggleProductSelection: (productId: number) => void
  clearSelectedProducts: () => void
  compareProducts: Product[]
  addCompareProduct: (product: Product) => void
  removeCompareProduct: (productId: number) => void
}

const CompareContext = createContext<CompareContextType | undefined>(undefined)

export function CompareProvider({ children }: { children: ReactNode }) {
  const [compareMode, setCompareMode] = useState(false)
  const [selectedProducts, setSelectedProducts] = useState<number[]>([])
  const [compareProducts, setCompareProducts] = useState<Product[]>([])

  const toggleProductSelection = (productId: number) => {
    if (selectedProducts.includes(productId)) {
      setSelectedProducts(selectedProducts.filter((id) => id !== productId))
    } else {
      if (selectedProducts.length < 3) {
        setSelectedProducts([...selectedProducts, productId])
      } else {
        alert("You can compare up to 3 products at a time")
      }
    }
  }

  const clearSelectedProducts = () => {
    setSelectedProducts([])
  }

  const addCompareProduct = (product: Product) => {
    if (compareProducts.length < 3) {
      if (!compareProducts.some((p) => p.id === product.id)) {
        setCompareProducts([...compareProducts, product])
      }
    } else {
      alert("You can compare up to 3 products at a time")
    }
  }

  const removeCompareProduct = (productId: number) => {
    setCompareProducts(compareProducts.filter((product) => product.id !== productId))
  }

  return (
    <CompareContext.Provider
      value={{
        compareMode,
        setCompareMode,
        selectedProducts,
        toggleProductSelection,
        clearSelectedProducts,
        compareProducts,
        addCompareProduct,
        removeCompareProduct,
      }}
    >
      {children}
    </CompareContext.Provider>
  )
}

export function useCompare() {
  const context = useContext(CompareContext)
  if (context === undefined) {
    throw new Error("useCompare must be used within a CompareProvider")
  }
  return context
}
