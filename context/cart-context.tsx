"use client"

import { createContext, useContext, useState, useEffect, type ReactNode } from "react"

// Type for the cart item
export interface CartItem {
  id: number
  name: string
  price: number
  image?: string
  quantity: number
  color?: string
  length?: string
  options?: string // Текстово представяне на опциите
  selectedOptions?: string // JSON string of selected options
}

// Type for the cart context
interface CartContextType {
  items: CartItem[]
  totalItems: number
  totalPrice: number
  addItem: (item: CartItem) => void
  removeItem: (id: number) => void
  updateQuantity: (id: number, quantity: number) => void
  clearCart: () => void
}

// Create a cart context with default values
const CartContext = createContext<CartContextType>({
  items: [],
  totalItems: 0,
  totalPrice: 0,
  addItem: () => {},
  removeItem: () => {},
  updateQuantity: () => {},
  clearCart: () => {},
})

// Custom hook to use the cart context
export const useCart = () => useContext(CartContext)

// Props for the CartProvider component
interface CartProviderProps {
  children: ReactNode
}

// CartProvider component
export const CartProvider = ({ children }: CartProviderProps) => {
  const [items, setItems] = useState<CartItem[]>([])
  const [totalItems, setTotalItems] = useState(0)
  const [totalPrice, setTotalPrice] = useState(0)

  // Load cart items from localStorage on component mount
  useEffect(() => {
    try {
      const storedItems = localStorage.getItem("cart")
      if (storedItems) {
        const parsedItems = JSON.parse(storedItems)
        setItems(parsedItems)
      }
    } catch (error) {
      console.error("Failed to load cart from localStorage:", error)
    }
  }, [])

  // Update localStorage and calculate totals when items change
  useEffect(() => {
    try {
      localStorage.setItem("cart", JSON.stringify(items))
    } catch (error) {
      console.error("Failed to save cart to localStorage:", error)
    }

    // Calculate total items
    const itemCount = items.reduce((acc, item) => acc + item.quantity, 0)
    setTotalItems(itemCount)

    // Calculate total price
    const totalCost = items.reduce((acc, item) => {
      // Уверяваме се, че цената е валидно число
      let price = typeof item.price === "string" ? Number.parseFloat(item.price) : item.price
      if (isNaN(price)) price = 0
      return acc + price * item.quantity
    }, 0)
    setTotalPrice(totalCost)
  }, [items])

  // Променям функцията addItem, за да премахна фиксираната стойност
  const addItem = (newItem: CartItem) => {
    // Уверяваме се, че цената е валидна
    if (typeof newItem.price !== "number" || isNaN(newItem.price)) {
      console.warn("Invalid price for item:", newItem)
      // Опитваме се да преобразуваме цената, ако е възможно
      if (typeof newItem.price === "string") {
        const parsedPrice = Number.parseFloat(newItem.price)
        if (!isNaN(parsedPrice)) {
          newItem.price = parsedPrice
        }
      }
    }

    setItems((prevItems) => {
      // Проверяваме дали елемент със същия id и опции вече съществува
      const existingItemIndex = prevItems.findIndex(
        (item) => item.id === newItem.id && item.selectedOptions === newItem.selectedOptions,
      )

      if (existingItemIndex !== -1) {
        // Елемент със същия ID и опции съществува, актуализираме количеството му
        const updatedItems = [...prevItems]
        updatedItems[existingItemIndex].quantity += newItem.quantity

        console.log("Updated existing item:", updatedItems[existingItemIndex])
        return updatedItems
      } else {
        // Елементът не съществува, добавяме го в кошницата
        return [...prevItems, newItem]
      }
    })
  }

  // Remove an item from the cart
  const removeItem = (id: number) => {
    setItems((prevItems) => prevItems.filter((item) => item.id !== id))
  }

  // Update the quantity of an item in the cart
  const updateQuantity = (id: number, quantity: number) => {
    setItems((prevItems) => prevItems.map((item) => (item.id === id ? { ...item, quantity: quantity } : item)))
  }

  // Clear the cart
  const clearCart = () => {
    setItems([])
  }

  return (
    <CartContext.Provider
      value={{
        items,
        totalItems,
        totalPrice,
        addItem,
        removeItem,
        updateQuantity,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  )
}
