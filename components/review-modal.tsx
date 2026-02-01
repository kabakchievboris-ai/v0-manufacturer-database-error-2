"use client"

import { useState, useEffect } from "react"
import { X, Star, ThumbsUp, ThumbsDown, Check, ChevronDown, ChevronUp } from "lucide-react"

interface Review {
  review_id: number
  product_id: number
  customer_name: string
  email?: string
  rating: number
  title: string
  comment: string
  created_at: string
  status: number
  updated_at?: string
}

interface ReviewModalProps {
  productId: number
  productName: string
  isOpen: boolean
  onClose: () => void
  averageRating: number
  totalReviews: number
}

export default function ReviewModal({
  productId,
  productName,
  isOpen,
  onClose,
  averageRating,
  totalReviews,
}: ReviewModalProps) {
  const [reviews, setReviews] = useState<Review[]>([])
  const [loading, setLoading] = useState(true)
  const [filterBy, setFilterBy] = useState<number | null>(null)
  const [sortBy, setSortBy] = useState<"newest" | "highest" | "lowest" | "helpful">("newest")
  const [showFilters, setShowFilters] = useState(false)
  const [ratingCounts, setRatingCounts] = useState<Record<number, number>>({})

  useEffect(() => {
    if (isOpen) {
      fetchReviews()
    }
  }, [isOpen, productId])

  const fetchReviews = async () => {
    try {
      setLoading(true)
      const response = await fetch(`/api/reviews?productId=${productId}`)
      if (!response.ok) throw new Error("Failed to fetch reviews")

      const data = await response.json()
      setReviews(data.reviews)

      // Calculate rating counts
      const counts: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 }
      data.reviews.forEach((review: Review) => {
        counts[review.rating] = (counts[review.rating] || 0) + 1
      })
      setRatingCounts(counts)

      setLoading(false)
    } catch (error) {
      console.error("Error fetching reviews:", error)
      setLoading(false)
    }
  }

  // Calculate percentage for each rating
  const calculatePercentage = (rating: number) => {
    const count = ratingCounts[rating] || 0
    const total = reviews.length
    return total > 0 ? Math.round((count / total) * 100) : 0
  }

  // Sort reviews
  const sortedReviews = [...reviews].sort((a, b) => {
    switch (sortBy) {
      case "newest":
        return new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      case "highest":
        return b.rating - a.rating
      case "lowest":
        return a.rating - b.rating
      case "helpful":
        // If we had a helpful count, we would use it here
        return new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      default:
        return 0
    }
  })

  // Filter reviews
  const filteredReviews = filterBy ? sortedReviews.filter((review) => review.rating === filterBy) : sortedReviews

  // Render stars
  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }).map((_, index) => (
      <Star
        key={index}
        size={16}
        className={`${index < rating ? "text-yellow-400 fill-yellow-400" : "text-gray-300"}`}
      />
    ))
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-[100] flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
        <div className="flex items-center justify-between p-4 border-b">
          <h2 className="text-xl font-semibold">Отзиви за {productName}</h2>
          <button onClick={onClose} className="p-1 rounded-full hover:bg-gray-100">
            <X size={24} />
          </button>
        </div>

        <div className="overflow-y-auto flex-grow p-4">
          {loading ? (
            <div className="animate-pulse">
              <div className="h-8 bg-gray-200 rounded w-1/4 mb-4"></div>
              <div className="h-24 bg-gray-200 rounded mb-4"></div>
              <div className="h-40 bg-gray-200 rounded mb-4"></div>
              <div className="h-40 bg-gray-200 rounded"></div>
            </div>
          ) : (
            <>
              {/* Rating Summary */}
              <div className="flex flex-col lg:flex-row gap-6 lg:gap-8 mb-8 pb-8 border-b">
                {/* Average Rating */}
                <div className="w-full lg:w-1/3">
                  <div className="text-center">
                    <div className="text-5xl font-bold text-gray-900 mb-2">{averageRating.toFixed(1)}</div>
                    <div className="flex justify-center mb-2">{renderStars(Math.round(averageRating))}</div>
                    <div className="text-sm text-gray-500">Базирано на {totalReviews} отзива</div>
                  </div>
                </div>

                {/* Rating Distribution */}
                <div className="w-full lg:w-2/3">
                  <div className="space-y-2">
                    {[5, 4, 3, 2, 1].map((rating) => (
                      <div key={rating} className="flex items-center">
                        <div className="w-16 text-sm text-gray-600 flex items-center">
                          {rating} <Star size={12} className="ml-1 text-yellow-400 fill-yellow-400" />
                        </div>
                        <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-yellow-400 rounded-full"
                            style={{ width: `${calculatePercentage(rating)}%` }}
                          ></div>
                        </div>
                        <div className="w-16 text-right text-sm text-gray-600">{ratingCounts[rating] || 0} отзива</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Filters and Sorting */}
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 pb-4 border-b gap-2">
                <div className="mb-4 sm:mb-0">
                  <button
                    onClick={() => setShowFilters(!showFilters)}
                    className="flex items-center text-sm font-medium text-gray-700 hover:text-red-600"
                  >
                    Филтри
                    {showFilters ? (
                      <ChevronUp size={16} className="ml-1" />
                    ) : (
                      <ChevronDown size={16} className="ml-1" />
                    )}
                  </button>

                  {showFilters && (
                    <div className="mt-2 flex flex-wrap gap-2">
                      <button
                        onClick={() => setFilterBy(null)}
                        className={`px-3 py-1 text-xs rounded-full ${
                          filterBy === null ? "bg-red-600 text-white" : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                        }`}
                      >
                        Всички
                      </button>
                      {[5, 4, 3, 2, 1].map((rating) => (
                        <button
                          key={rating}
                          onClick={() => setFilterBy(rating)}
                          className={`px-3 py-1 text-xs rounded-full flex items-center ${
                            filterBy === rating
                              ? "bg-red-600 text-white"
                              : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                          }`}
                        >
                          {rating} <Star size={10} className="ml-1" />
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex items-center">
                  <span className="text-sm text-gray-600 mr-2">Сортирай по:</span>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as any)}
                    className="text-sm border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-red-500 focus:border-red-500"
                  >
                    <option value="newest">Най-нови</option>
                    <option value="highest">Най-висока оценка</option>
                    <option value="lowest">Най-ниска оценка</option>
                    <option value="helpful">Най-полезни</option>
                  </select>
                </div>
              </div>

              {/* Reviews List */}
              {filteredReviews.length > 0 ? (
                <div className="space-y-6">
                  {filteredReviews.map((review) => (
                    <div key={review.review_id} className="border-b pb-6 last:border-b-0">
                      <div className="flex items-center mb-2">
                        <div className="mr-3">
                          <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center text-gray-600 font-medium">
                            {review.customer_name.substring(0, 2).toUpperCase()}
                          </div>
                        </div>
                        <div>
                          <div className="font-medium text-gray-900">{review.customer_name}</div>
                          <div className="text-xs text-gray-500">
                            {new Date(review.created_at).toLocaleDateString("bg-BG", {
                              year: "numeric",
                              month: "long",
                              day: "numeric",
                            })}
                          </div>
                        </div>
                        {review.status === 1 && (
                          <div className="ml-auto px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full flex items-center">
                            <Check size={12} className="mr-1" />
                            Потвърдена покупка
                          </div>
                        )}
                      </div>

                      <div className="flex items-center mb-2">
                        {renderStars(review.rating)}
                        <span className="ml-2 text-sm font-medium text-gray-900">{review.title}</span>
                      </div>

                      <div className="text-gray-700 mb-4">{review.comment}</div>

                      <div className="flex items-center text-sm">
                        <span className="text-gray-500 mr-2">Беше ли полезен този отзив?</span>
                        <button className="flex items-center mr-4 text-gray-600 hover:text-green-600">
                          <ThumbsUp size={14} className="mr-1" />
                          <span>0</span>
                        </button>
                        <button className="flex items-center text-gray-600 hover:text-red-600">
                          <ThumbsDown size={14} className="mr-1" />
                          <span>0</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <div className="text-gray-500 mb-2">Няма отзиви, отговарящи на избрания филтър.</div>
                  <button onClick={() => setFilterBy(null)} className="text-red-600 hover:underline">
                    Покажи всички отзиви
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}
