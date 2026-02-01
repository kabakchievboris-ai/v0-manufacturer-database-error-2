"use client"
import { useState, useEffect } from "react"
import { PromotionCard } from "@/components/promotion-card"

interface Promotion {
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

export function PromotionProducts() {
  const [promotions, setPromotions] = useState<Promotion[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchPromotions = async () => {
      try {
        setLoading(true)
        // Simulate fetching promotions data from an API
        const promotionsData = [
          {
            promotion_id: 1,
            title: "До 50% отстъпка на въдици",
            description: "Намаления на избрани модели въдици",
            discount_type: "Percentage",
            discount_value: 50,
            image_url: "/fishing-rods-display.png",
            badge_text: "-50%",
            end_date: "2025-05-31",
            coupon_code: "RODFISHING",
            category_ids: "1,2,3",
          },
          {
            promotion_id: 2,
            title: "Специални летни оферти",
            description: "Вземете страхотни принадлежности за летния риболов",
            discount_type: "Percentage",
            discount_value: 30,
            image_url: "/summer-fishing-deals.png",
            badge_text: "Промоция",
            end_date: "2025-06-15",
            coupon_code: "SUMMERFISH",
            product_ids: "101,102,103",
          },
          {
            promotion_id: 3,
            title: "Оборудване за риболов на шаран",
            description: "Ексклузивни оферти за макари на невероятни цени",
            discount_type: "Flat",
            image_url: "/discounted-fishing-reel-display.png",
            badge_text: "Евтино",
            end_date: "2025-05-10",
            coupon_code: "REELDEALS",
          },
        ]
        setPromotions(promotionsData)
      } catch (err) {
        console.error("Error fetching promotions:", err)
        setError("Неуспешно зареждане на промоции. Моля, опитайте отново по-късно.")
      } finally {
        setLoading(false)
      }
    }

    fetchPromotions()
  }, [])

  if (loading) {
    return <div className="flex justify-center py-12">Зареждане на промоции...</div>
  }

  if (error) {
    return <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative">{error}</div>
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {promotions.map((promotion) => (
        <PromotionCard key={promotion.promotion_id} promotion={promotion} />
      ))}
    </div>
  )
}
