"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Star, ThumbsUp, ThumbsDown, Filter, ChevronDown, ChevronUp, Send } from "lucide-react"

interface Review {
  id: number
  productId: number
  userName: string
  email?: string
  rating: number
  title?: string
  comment: string
  date: string
  status: number
  helpful: number
  notHelpful: number
  verified: boolean
}

interface ProductReviewsProps {
  productId: number
  productName: string
}

export default function ProductReviews({ productId, productName }: ProductReviewsProps) {
  const [reviews, setReviews] = useState<Review[]>([])
  const [filteredReviews, setFilteredReviews] = useState<Review[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [averageRating, setAverageRating] = useState(0)
  const [totalReviews, setTotalReviews] = useState(0)
  const [ratingFilter, setRatingFilter] = useState<number | null>(null)
  const [showFilters, setShowFilters] = useState(false)
  const [sortOption, setSortOption] = useState<"newest" | "helpful" | "highest" | "lowest">("newest")

  // Review form state
  const [showReviewForm, setShowReviewForm] = useState(false)
  const [reviewName, setReviewName] = useState("")
  const [reviewEmail, setReviewEmail] = useState("")
  const [reviewRating, setReviewRating] = useState(5)
  const [reviewTitle, setReviewTitle] = useState("")
  const [reviewComment, setReviewComment] = useState("")
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [submitSuccess, setSubmitSuccess] = useState(false)

  useEffect(() => {
    const fetchReviews = async () => {
      if (!productId) return

      try {
        setLoading(true)
        const response = await fetch(`/api/reviews?productId=${productId}`)

        if (!response.ok) {
          throw new Error(`Failed to fetch reviews: ${response.status}`)
        }

        const data = await response.json()

        if (data.reviews && Array.isArray(data.reviews)) {
          setReviews(data.reviews)
          setFilteredReviews(data.reviews)
          setAverageRating(data.averageRating || 0)
          setTotalReviews(data.totalReviews || 0)
        } else {
          setReviews([])
          setFilteredReviews([])
        }
      } catch (err) {
        console.error("Error fetching reviews:", err)
        setError("Възникна грешка при зареждане на отзивите.")
      } finally {
        setLoading(false)
      }
    }

    fetchReviews()
  }, [productId])

  useEffect(() => {
    // Apply filters and sorting
    let result = [...reviews]

    // Apply rating filter
    if (ratingFilter !== null) {
      result = result.filter((review) => Math.round(review.rating) === ratingFilter)
    }

    // Apply sorting
    switch (sortOption) {
      case "newest":
        result.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
        break
      case "helpful":
        result.sort((a, b) => b.helpful - a.helpful)
        break
      case "highest":
        result.sort((a, b) => b.rating - a.rating)
        break
      case "lowest":
        result.sort((a, b) => a.rating - b.rating)
        break
    }

    setFilteredReviews(result)
  }, [reviews, ratingFilter, sortOption])

  const handleRatingFilter = (rating: number | null) => {
    setRatingFilter(rating)
  }

  // Update the handleVote function to handle the case where helpful/notHelpful might not be in the database
  const handleVote = (reviewId: number, voteType: "helpful" | "unhelpful") => {
    // In a real app, this would send a request to the server
    setReviews((prevReviews) =>
      prevReviews.map((review) => {
        if (review.id === reviewId) {
          if (voteType === "helpful") {
            // Use nullish coalescing to handle undefined helpful count
            return { ...review, helpful: (review.helpful ?? 0) + 1 }
          } else {
            // Use nullish coalescing to handle undefined notHelpful count
            return { ...review, notHelpful: (review.notHelpful ?? 0) + 1 }
          }
        }
        return review
      }),
    )
  }

  const formatDate = (dateString: string) => {
    const options: Intl.DateTimeFormatOptions = { year: "numeric", month: "long", day: "numeric" }
    return new Date(dateString).toLocaleDateString("bg-BG", options)
  }

  // Handle review form submission
  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault()

    // Validate form
    if (!reviewName.trim()) {
      setSubmitError("Моля, въведете вашето име")
      return
    }

    if (!reviewEmail.trim() || !reviewEmail.includes("@")) {
      setSubmitError("Моля, въведете валиден имейл адрес")
      return
    }

    if (!reviewComment.trim()) {
      setSubmitError("Моля, въведете коментар")
      return
    }

    setSubmitting(true)
    setSubmitError(null)

    try {
      const response = await fetch("/api/reviews", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          productId,
          userName: reviewName,
          email: reviewEmail,
          rating: reviewRating,
          title: reviewTitle,
          comment: reviewComment,
          date: new Date().toISOString(),
          status: 1, // Pending approval
          helpful: 0,
          notHelpful: 0,
          verified: false,
        }),
      })

      if (!response.ok) {
        throw new Error("Failed to submit review")
      }

      // Success - add the new review to the list
      const newReview = {
        id: Date.now(), // Temporary ID until we get the real one from the server
        productId,
        userName: reviewName,
        email: reviewEmail,
        rating: reviewRating,
        title: reviewTitle,
        comment: reviewComment,
        date: new Date().toISOString(),
        status: 1,
        helpful: 0,
        notHelpful: 0,
        verified: false,
      }

      setReviews((prev) => [newReview, ...prev])
      setTotalReviews((prev) => prev + 1)

      // Update average rating
      const totalRating = reviews.reduce((sum, review) => sum + review.rating, 0) + reviewRating
      setAverageRating(totalRating / (reviews.length + 1))

      // Reset form
      setReviewName("")
      setReviewEmail("")
      setReviewRating(5)
      setReviewTitle("")
      setReviewComment("")
      setSubmitSuccess(true)

      // Hide form after successful submission
      setTimeout(() => {
        setShowReviewForm(false)
        setSubmitSuccess(false)
      }, 3000)
    } catch (error) {
      console.error("Error submitting review:", error)
      setSubmitError("Възникна грешка при изпращане на отзива. Моля, опитайте отново.")
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="my-8 animate-pulse">
        <h2 className="text-2xl font-bold mb-4 bg-gray-200 h-8 w-40 rounded"></h2>
        <div className="flex items-center mb-6">
          <div className="bg-gray-200 h-6 w-32 rounded mr-4"></div>
          <div className="bg-gray-200 h-6 w-24 rounded"></div>
        </div>
        {[1, 2, 3].map((i) => (
          <div key={i} className="mb-6 p-4 border border-gray-200 rounded-lg">
            <div className="flex justify-between mb-2">
              <div className="bg-gray-200 h-5 w-32 rounded"></div>
              <div className="bg-gray-200 h-5 w-24 rounded"></div>
            </div>
            <div className="bg-gray-200 h-4 w-full rounded mb-2"></div>
            <div className="bg-gray-200 h-4 w-3/4 rounded mb-2"></div>
            <div className="bg-gray-200 h-4 w-5/6 rounded"></div>
          </div>
        ))}
      </div>
    )
  }

  return (
    <div className="my-8 bg-white p-6 rounded-lg shadow-sm">
      <h2 className="text-2xl font-bold mb-4">Отзиви за {productName}</h2>

      {/* Review Form */}
      {showReviewForm && (
        <div className="mb-8 p-6 bg-blue-50 rounded-lg border border-blue-100">
          <h3 className="text-xl font-semibold mb-4 text-blue-800">Напишете отзив</h3>

          {submitSuccess ? (
            <div className="bg-green-100 text-green-700 p-4 rounded-md mb-4">
              Благодарим ви! Вашият отзив беше изпратен успешно и ще бъде публикуван след преглед.
            </div>
          ) : (
            <form onSubmit={handleSubmitReview}>
              {submitError && <div className="bg-red-100 text-red-700 p-4 rounded-md mb-4">{submitError}</div>}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div>
                  <label htmlFor="reviewName" className="block text-sm font-medium text-gray-700 mb-1">
                    Вашето име *
                  </label>
                  <input
                    type="text"
                    id="reviewName"
                    value={reviewName}
                    onChange={(e) => setReviewName(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>

                <div>
                  <label htmlFor="reviewEmail" className="block text-sm font-medium text-gray-700 mb-1">
                    Имейл адрес * (няма да бъде публикуван)
                  </label>
                  <input
                    type="email"
                    id="reviewEmail"
                    value={reviewEmail}
                    onChange={(e) => setReviewEmail(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">Вашата оценка *</label>
                <div className="flex items-center">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setReviewRating(star)}
                      className="p-1 focus:outline-none"
                    >
                      <Star
                        size={24}
                        className={star <= reviewRating ? "text-yellow-400 fill-yellow-400" : "text-gray-300"}
                      />
                    </button>
                  ))}
                  <span className="ml-2 text-sm text-gray-600">
                    {reviewRating === 5
                      ? "Отлично"
                      : reviewRating === 4
                        ? "Много добро"
                        : reviewRating === 3
                          ? "Добро"
                          : reviewRating === 2
                            ? "Средно"
                            : "Лошо"}
                  </span>
                </div>
              </div>

              <div className="mb-4">
                <label htmlFor="reviewTitle" className="block text-sm font-medium text-gray-700 mb-1">
                  Заглавие на отзива
                </label>
                <input
                  type="text"
                  id="reviewTitle"
                  value={reviewTitle}
                  onChange={(e) => setReviewTitle(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Обобщете отзива си в едно изречение"
                />
              </div>

              <div className="mb-4">
                <label htmlFor="reviewComment" className="block text-sm font-medium text-gray-700 mb-1">
                  Вашият отзив *
                </label>
                <textarea
                  id="reviewComment"
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  rows={4}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Какво ви харесва или не ви харесва? Какво използвахте този продукт за?"
                  required
                ></textarea>
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setShowReviewForm(false)}
                  className="px-4 py-2 mr-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-100"
                >
                  Отказ
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 flex items-center"
                >
                  {submitting ? (
                    <>
                      <span className="mr-2">Изпращане...</span>
                      <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full"></div>
                    </>
                  ) : (
                    <>
                      <Send size={16} className="mr-2" />
                      Изпрати отзив
                    </>
                  )}
                </button>
              </div>
            </form>
          )}
        </div>
      )}

      {totalReviews > 0 ? (
        <>
          <div className="flex flex-wrap items-center justify-between mb-6">
            <div className="flex items-center mb-4 md:mb-0">
              <div className="flex mr-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    size={20}
                    className={star <= Math.round(averageRating) ? "text-yellow-400 fill-yellow-400" : "text-gray-300"}
                  />
                ))}
              </div>
              <span className="text-lg font-medium">{averageRating.toFixed(1)}</span>
              <span className="text-gray-500 ml-2">({totalReviews} отзива)</span>
            </div>

            <div className="flex items-center">
              <button
                onClick={() => setShowFilters(!showFilters)}
                className="flex items-center text-gray-700 hover:text-gray-900 mr-4"
              >
                <Filter size={16} className="mr-1" />
                Филтри
                {showFilters ? <ChevronUp size={16} className="ml-1" /> : <ChevronDown size={16} className="ml-1" />}
              </button>

              <select
                value={sortOption}
                onChange={(e) => setSortOption(e.target.value as any)}
                className="border border-gray-300 rounded px-2 py-1 text-sm"
              >
                <option value="newest">Най-нови</option>
                <option value="helpful">Най-полезни</option>
                <option value="highest">Най-висока оценка</option>
                <option value="lowest">Най-ниска оценка</option>
              </select>
            </div>
          </div>

          {showFilters && (
            <div className="flex flex-wrap gap-2 mb-6 p-4 bg-gray-50 rounded-lg">
              <button
                onClick={() => handleRatingFilter(null)}
                className={`px-3 py-1 rounded-full text-sm ${ratingFilter === null ? "bg-green-600 text-white" : "bg-gray-200 text-gray-700 hover:bg-gray-300"}`}
              >
                Всички
              </button>
              {[5, 4, 3, 2, 1].map((rating) => (
                <button
                  key={rating}
                  onClick={() => handleRatingFilter(rating)}
                  className={`flex items-center px-3 py-1 rounded-full text-sm ${ratingFilter === rating ? "bg-green-600 text-white" : "bg-gray-200 text-gray-700 hover:bg-gray-300"}`}
                >
                  {rating} <Star size={12} className="ml-1 fill-current" />
                </button>
              ))}
            </div>
          )}

          {filteredReviews.length > 0 ? (
            <div>
              {!showReviewForm && (
                <div className="mb-6 flex justify-end">
                  <button
                    onClick={() => setShowReviewForm(true)}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium flex items-center"
                  >
                    <Star size={16} className="mr-2" />
                    Напишете отзив
                  </button>
                </div>
              )}

              {filteredReviews.map((review) => (
                <div key={review.id} className="mb-6 p-4 border border-gray-200 rounded-lg">
                  <div className="flex justify-between mb-2">
                    <div className="font-medium">{review.userName}</div>
                    <div className="text-gray-500 text-sm">{formatDate(review.date)}</div>
                  </div>

                  <div className="flex items-center mb-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        size={16}
                        className={star <= review.rating ? "text-yellow-400 fill-yellow-400" : "text-gray-300"}
                      />
                    ))}
                    {review.verified && (
                      <span className="ml-2 text-xs bg-green-100 text-green-800 px-2 py-0.5 rounded">
                        Потвърдена покупка
                      </span>
                    )}
                  </div>

                  {review.title && <h4 className="font-medium mb-1">{review.title}</h4>}
                  <p className="text-gray-700 mb-3">{review.comment}</p>

                  <div className="flex items-center text-sm text-gray-500">
                    <span className="mr-4">Беше ли полезен този отзив?</span>
                    <button
                      onClick={() => handleVote(review.id, "helpful")}
                      className="flex items-center mr-3 hover:text-gray-700"
                    >
                      <ThumbsUp size={14} className="mr-1" />
                      {review.helpful}
                    </button>
                    <button
                      onClick={() => handleVote(review.id, "unhelpful")}
                      className="flex items-center hover:text-gray-700"
                    >
                      <ThumbsDown size={14} className="mr-1" />
                      {review.notHelpful}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              Няма отзиви, отговарящи на избрания филтър.
              <div className="mt-2">
                <button onClick={() => setRatingFilter(null)} className="text-blue-500 hover:text-blue-700 font-medium">
                  Покажи всички отзиви
                </button>
              </div>
            </div>
          )}
        </>
      ) : (
        <div className="text-center py-8 text-gray-500">
          Все още няма отзиви за този продукт.
          <div className="mt-2">
            {!showReviewForm ? (
              <button
                onClick={() => setShowReviewForm(true)}
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium"
              >
                Напишете първия отзив
              </button>
            ) : (
              <button
                onClick={() => setShowReviewForm(false)}
                className="text-blue-600 hover:text-blue-700 font-medium"
              >
                Скрий формата
              </button>
            )}
          </div>
        </div>
      )}

      {error && (
        <div className="text-center py-4 text-red-500">
          <p>{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="mt-2 text-blue-500 hover:text-blue-700 font-medium"
          >
            Опитайте отново
          </button>
        </div>
      )}
    </div>
  )
}
