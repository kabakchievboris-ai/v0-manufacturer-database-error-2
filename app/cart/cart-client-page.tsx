"use client"

import { useState, useEffect } from "react"
import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useCart } from "@/context/cart-context"
import { ShoppingCart, Minus, Plus, X } from "lucide-react"
import { BreadcrumbNav } from "@/components/breadcrumb-nav"

export default function CartClientPage() {
  const { items, removeItem, updateQuantity, totalItems, totalPrice } = useCart()
  const [cartTotal, setCartTotal] = useState(0)
  const [promoCode, setPromoCode] = useState("")
  const router = useRouter()

  // Ensure price values are numbers
  const ensureNumber = (value: any) => {
    if (typeof value === "string") {
      const parsed = Number.parseFloat(value)
      return isNaN(parsed) ? 0 : parsed
    }
    return typeof value === "number" && !isNaN(value) ? value : 0
  }

  const formatPrice = (price: number) => {
    const eurPrice = (price / 1.95583).toFixed(2)
    const bgnPrice = price.toFixed(2)
    return { eur: eurPrice, bgn: bgnPrice }
  }

  useEffect(() => {
    setCartTotal(totalPrice)
  }, [totalPrice])

  const handleQuantityChange = (id: number, newQuantity: number) => {
    if (newQuantity < 1) return
    updateQuantity(id, newQuantity)
  }

  const handleRemoveItem = (id: number) => {
    removeItem(id)
  }

  const handleCheckout = () => {
    router.push("/checkout")
  }

  if (items.length === 0) {
    return (
      <>
        <div className="min-h-screen bg-[#f3f3f3] py-6">
          <BreadcrumbNav currentPage="Кошница" />
          <div className="container mx-auto px-4">
            <div className="bg-white rounded-lg shadow-md p-6 text-center">
              <div className="flex justify-center mb-4">
                <ShoppingCart size={64} className="text-gray-300" />
              </div>
              <h2 className="text-xl font-medium mb-4">Вашата кошница е празна</h2>
              <p className="text-gray-600 mb-6">Добавете продукти в кошницата, за да продължите с поръчката</p>
              <Link
                href="/home"
                className="inline-block bg-green-600 hover:bg-green-700 text-white font-medium py-2 px-6 rounded-full"
              >
                Разгледайте продуктите
              </Link>
            </div>
          </div>
        </div>
      </>
    )
  }

  const totalPrices = formatPrice(cartTotal)

  return (
    <div className="min-h-screen bg-[#f3f3f3] py-6">
      <BreadcrumbNav currentPage="Кошница" />

      <div className="w-full max-w-[1400px] mx-auto px-4 lg:px-8">
        <div className="bg-white rounded-2xl overflow-hidden shadow-sm">
          <div className="bg-gradient-to-br from-blue-500 via-blue-600 to-blue-700 text-white grid grid-cols-12 gap-4 px-6 py-5 font-medium text-lg rounded-t-3xl">
            <div className="col-span-5 pr-4">Продукт</div>
            <div className="col-span-2 text-center border-l border-white/20 pl-4">Единична цена</div>
            <div className="col-span-2 text-center border-l border-white/20 pl-4">Количество</div>
            <div className="col-span-3 text-center border-l border-white/20 pl-4">Междинна цена</div>
          </div>

          <div className="px-6">
            {items.map((item) => {
              const itemPrice = ensureNumber(item.price) > 0 ? ensureNumber(item.price) : 99.99
              const itemTotal = itemPrice * item.quantity
              const unitPrices = formatPrice(itemPrice)
              const totalPrices = formatPrice(itemTotal)

              return (
                <div key={item.id} className="grid grid-cols-12 gap-4 py-6 border-b items-center">
                  {/* Product info */}
                  <div className="col-span-5 flex items-center gap-4">
                    <div className="w-16 h-16 relative flex-shrink-0 bg-gray-50 rounded">
                      <Image
                        src={item.image || "/placeholder.svg?height=64&width=64&text=No+Image"}
                        alt={item.name}
                        fill
                        className="object-contain p-1"
                      />
                    </div>
                    <div>
                      <h3 className="font-medium text-gray-900 mb-1">{item.name}</h3>
                      {item.code && <p className="text-sm text-gray-500">Прод. код: {item.code}</p>}
                    </div>
                  </div>

                  {/* Unit price */}
                  <div className="col-span-2 text-center">
                    <div className="font-bold text-gray-900">
                      {unitPrices.eur} <span className="text-sm">€</span>
                    </div>
                    <div className="text-gray-600">
                      {unitPrices.bgn} <span className="text-sm">лв</span>
                    </div>
                    <div className="text-sm text-gray-500 mt-1">/ бр</div>
                  </div>

                  {/* Quantity */}
                  <div className="col-span-2 flex items-center justify-center gap-3">
                    <button
                      onClick={() => handleQuantityChange(item.id, item.quantity - 1)}
                      className="w-8 h-8 rounded-full border-2 border-gray-300 flex items-center justify-center hover:border-gray-400 transition-colors"
                      aria-label="Decrease quantity"
                    >
                      <Minus className="w-4 h-4 text-gray-600" />
                    </button>
                    <span className="text-lg font-medium min-w-[2ch] text-center">{item.quantity}</span>
                    <button
                      onClick={() => handleQuantityChange(item.id, item.quantity + 1)}
                      className="w-8 h-8 rounded-full border-2 border-gray-300 flex items-center justify-center hover:border-gray-400 transition-colors"
                      aria-label="Increase quantity"
                    >
                      <Plus className="w-4 h-4 text-gray-600" />
                    </button>
                  </div>

                  {/* Subtotal and remove */}
                  <div className="col-span-3 text-center">
                    <div className="flex items-center justify-center gap-4">
                      <div>
                        <div className="font-bold text-gray-900">
                          {totalPrices.eur} <span className="text-sm">€</span>
                        </div>
                        <div className="text-gray-600">
                          {totalPrices.bgn} <span className="text-sm">лв</span>
                        </div>
                      </div>
                      <button
                        onClick={() => handleRemoveItem(item.id)}
                        className="w-8 h-8 rounded-full border-2 border-gray-300 flex items-center justify-center hover:border-red-500 hover:bg-red-50 transition-colors"
                        aria-label="Remove item"
                      >
                        <X className="w-4 h-4 text-gray-600" />
                      </button>
                    </div>
                  </div>
                </div>
              )
            })}

            <div className="flex justify-end mt-8 pb-6">
              <div className="bg-gray-100 rounded-2xl shadow-sm p-8 w-full max-w-md">
                <div className="space-y-6">
                  {/* Total sum */}
                  <div className="flex justify-between items-center text-lg">
                    <span className="text-gray-700">Обща сума</span>
                    <div className="text-right">
                      <span className="font-bold">
                        {totalPrices.eur} <span className="text-sm">€</span>
                      </span>
                      <span className="mx-2 text-gray-400">/</span>
                      <span className="font-bold">
                        {totalPrices.bgn} <span className="text-sm">лв</span>
                      </span>
                    </div>
                  </div>

                  {/* Promo code */}
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <label className="text-gray-700">Промо код:</label>
                    </div>
                    <div className="relative">
                      <input
                        type="text"
                        value={promoCode}
                        onChange={(e) => setPromoCode(e.target.value)}
                        className="w-full px-4 py-3 border border-gray-300 rounded-full bg-white focus:outline-none focus:ring-2 focus:ring-orange-500"
                        placeholder=""
                      />
                      <button className="absolute right-4 top-1/2 -translate-y-1/2 text-[#e88c3d] hover:text-[#d47b30]">
                        <Plus className="w-5 h-5" />
                      </button>
                    </div>
                  </div>

                  {/* Final total */}
                  <div className="flex justify-between items-center text-xl pt-4 pb-4 px-4 -mx-4 bg-gradient-to-br from-[#5cb85c] via-[#4a9d4a] to-[#3d8b3d] rounded-xl">
                    <span className="font-bold text-white">Крайна сума:</span>
                    <div className="text-right">
                      <span className="font-bold text-white">
                        {totalPrices.eur} <span className="text-sm">€</span>
                      </span>
                      <span className="mx-2 text-white/60">/</span>
                      <span className="font-bold text-white">
                        {totalPrices.bgn} <span className="text-sm">лв</span>
                      </span>
                    </div>
                  </div>

                  {/* Final checkout button */}
                  <button
                    onClick={handleCheckout}
                    className="w-full bg-gradient-to-br from-[#5cb85c] via-[#4a9d4a] to-[#3d8b3d] hover:from-[#4a9d4a] hover:via-[#3d8b3d] hover:to-[#2d7a2d] text-white font-bold py-3.5 px-6 rounded-full transition-all text-base tracking-wider shadow-md"
                  >
                    ЗАВЪРШЕТЕ ПОРЪЧКАТА
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
