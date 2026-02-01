import Image from "next/image"
import Link from "next/link"
import { CountdownTimer } from "./countdown-timer"
import { formatPrice } from "@/lib/utils"

interface LimitedTimeOfferProps {
  product: {
    product_id: number
    name_bg: string
    price: number
    original_price: number
    image: string
    badge_text: string
    end_date: string
  }
}

export function LimitedTimeOffer({ product }: LimitedTimeOfferProps) {
  const discountPercentage = Math.round(((product.original_price - product.price) / product.original_price) * 100)

  return (
    <Link
      href={`/product/${product.product_id}`}
      className="bg-white rounded-lg shadow-sm overflow-hidden border border-gray-100 hover:shadow-md transition-shadow"
    >
      <div className="relative h-40 bg-blue-100 flex items-center justify-center p-4">
        <div className="absolute top-2 left-2 bg-blue-500 text-white text-xs font-bold py-1 px-2 rounded-full">
          {product.badge_text || `-${discountPercentage}%`}
        </div>
        <Image
          src={product.image || `/placeholder.svg?height=150&width=150&text=${encodeURIComponent(product.name_bg)}`}
          alt={product.name_bg}
          width={150}
          height={150}
          className="object-contain max-h-32"
        />
      </div>
      <div className="p-4">
        <h3 className="font-medium text-sm mb-2 line-clamp-2 h-10">{product.name_bg}</h3>
        <div className="flex items-center justify-between">
          <div>
            <div className="text-blue-600 font-bold">{formatPrice(product.price)}</div>
            <div className="text-gray-400 text-xs line-through">{formatPrice(product.original_price)}</div>
          </div>
          <div className="text-xs text-gray-500">
            <CountdownTimer endDate={product.end_date} compact />
          </div>
        </div>
      </div>
    </Link>
  )
}
