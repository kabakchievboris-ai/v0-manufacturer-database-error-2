import Image from "next/image"
import Link from "next/link"
import { Clock, Tag, ChevronRight } from "lucide-react"
import { CountdownTimer } from "./countdown-timer"

interface PromotionCardProps {
  promotion: {
    promotion_id: number
    title: string
    description: string
    discount_type: string
    discount_value: number
    image_url: string
    badge_text: string
    end_date: string
    coupon_code: string
    category_ids?: string
    product_ids?: string
  }
  className?: string
}

export function PromotionCard({ promotion, className = "" }: PromotionCardProps) {
  // Determine the link based on whether we have product_ids or category_ids
  const getPromotionLink = () => {
    if (promotion.product_ids) {
      const firstProductId = promotion.product_ids.split(",")[0]
      return `/product/${firstProductId}?coupon=${promotion.coupon_code}`
    }

    if (promotion.category_ids) {
      const firstCategoryId = promotion.category_ids.split(",")[0]
      return `/catalog?category=${firstCategoryId}&coupon=${promotion.coupon_code}`
    }

    return `/catalog?coupon=${promotion.coupon_code}`
  }

  return (
    <div
      className={`bg-white rounded-xl shadow-md overflow-hidden transition-transform hover:scale-[1.02] ${className}`}
    >
      <div className="relative h-48 bg-gradient-to-r from-blue-100 to-blue-200">
        <div className="absolute top-4 left-4 bg-blue-500 text-white text-xs font-bold py-1 px-3 rounded-full">
          {promotion.badge_text}
        </div>
        <div className="absolute inset-0 flex items-center justify-center">
          <Image
            src={promotion.image_url || "/placeholder.svg?height=200&width=300"}
            alt={promotion.title}
            width={300}
            height={200}
            className="object-contain"
          />
        </div>
      </div>
      <div className="p-5">
        <div className="flex items-center gap-2 text-sm text-gray-500 mb-2">
          <Clock size={16} />
          {promotion.end_date ? (
            <CountdownTimer endDate={promotion.end_date} />
          ) : (
            <span>Офертата е с ограничено време</span>
          )}
        </div>
        <h3 className="text-xl font-bold mb-2">{promotion.title}</h3>
        <p className="text-gray-600 mb-4">{promotion.description}</p>
        {promotion.coupon_code && (
          <div className="flex items-center gap-2 mb-4 bg-blue-50 p-2 rounded">
            <Tag size={16} className="text-blue-600" />
            <span className="text-sm font-medium">Използвайте код: </span>
            <span className="font-bold text-blue-600">{promotion.coupon_code}</span>
          </div>
        )}
        <Link href={getPromotionLink()} className="text-blue-600 font-medium inline-flex items-center">
          Пазарувай сега <ChevronRight size={16} />
        </Link>
      </div>
    </div>
  )
}
