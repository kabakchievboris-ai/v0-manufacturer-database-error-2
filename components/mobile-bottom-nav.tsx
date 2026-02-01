"use client"

import { usePathname, useRouter } from "next/navigation"
import { Home, ShoppingCart, Heart, Layers } from "lucide-react"
import { useCart } from "@/context/cart-context"
import { cn } from "@/lib/utils"
import Link from "next/link"
import { useEffect, useState } from "react"

export function MobileBottomNav() {
  const pathname = usePathname()
  const { totalItems: cartItemsCount } = useCart()
  const router = useRouter()
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)

  useEffect(() => {
    const handleMobileMenuState = (event: CustomEvent) => {
      setIsMobileMenuOpen(event.detail.isOpen)
    }

    window.addEventListener("mobileMenuState" as any, handleMobileMenuState)

    return () => {
      window.removeEventListener("mobileMenuState" as any, handleMobileMenuState)
    }
  }, [])

  const toggleMenu = () => {
    const event = new CustomEvent("menuToggle")
    window.dispatchEvent(event)
    console.log("Menu toggle event dispatched")
  }

  if (isMobileMenuOpen) {
    return null
  }

  return (
    <div className="md:hidden fixed bottom-2 left-8 right-8 z-[9999] bg-white/70 backdrop-blur-lg border border-white/20 shadow-2xl rounded-2xl">
      <div className="flex items-center justify-around">
        <Link
          href="/"
          className={cn(
            "flex flex-col items-center py-2 px-2 cursor-pointer transition-colors",
            pathname === "/" ? "text-[#1a4ba0]" : "text-[#1a4ba0]/60",
          )}
        >
          <div className="relative">
            <Home size={18} />
          </div>
          <span className="text-xs mt-0.5">Начало</span>
        </Link>

        <button
          type="button"
          onClick={toggleMenu}
          className="flex flex-col items-center py-2 px-2 cursor-pointer text-[#1a4ba0]/60 transition-colors hover:text-[#1a4ba0]"
        >
          <div className="relative">
            <Layers size={18} />
          </div>
          <span className="text-xs mt-0.5">Категории</span>
        </button>

        <Link
          href="/wishlist"
          className={cn(
            "flex flex-col items-center py-2 px-2 cursor-pointer transition-colors",
            pathname === "/wishlist" ? "text-[#1a4ba0]" : "text-[#1a4ba0]/60",
          )}
        >
          <div className="relative">
            <Heart size={18} />
          </div>
          <span className="text-xs mt-0.5">Любими</span>
        </Link>

        <Link
          href="/cart"
          className={cn(
            "flex flex-col items-center py-2 px-2 cursor-pointer transition-colors",
            pathname === "/cart" ? "text-[#1a4ba0]" : "text-[#1a4ba0]/60",
          )}
        >
          <div className="relative">
            <ShoppingCart size={18} />
            {cartItemsCount > 0 && (
              <span className="absolute -top-2 -right-2 bg-[#1a4ba0] text-white text-xs rounded-full w-4 h-4 flex items-center justify-center">
                {cartItemsCount > 9 ? "9+" : cartItemsCount}
              </span>
            )}
          </div>
          <span className="text-xs mt-0.5">Кошница</span>
        </Link>
      </div>
    </div>
  )
}
