"use client"

import React from "react"
import { useState, useEffect, useRef } from "react"
import Image from "next/image"
import Link from "next/link"
import { useRouter, usePathname } from "next/navigation"
import { useCart } from "@/context/cart-context"
import {
  Heart,
  Share2,
  ShoppingCart,
  Truck,
  Shield,
  Check,
  Plus,
  Minus,
  ArrowLeft,
  Search,
  ChevronRight,
  Star,
  X,
  ChevronLeft,
  Maximize2,
  Zap,
  Play,
  Pause,
  Sparkles,
  SplitSquareVertical,
} from "lucide-react"
import "./product-mobile.css"
import "./product-spacing-fix.css" // Added import for spacing fixes
import "./product-pulse.css" // Import the new CSS file for pulsing animation
import { DescriptionModal } from "@/components/description-modal"
import ProductReviews from "@/components/product-reviews"
import ReviewModal from "@/components/review-modal"
import { useDebounce } from "use-debounce"
// Make sure these imports are at the top of the file
import {
  parseProductOptions,
  type ProductOption,
  formatSelectedOptions,
  calculateTotalPrice,
} from "@/lib/product-options"
import { ProductOptions } from "@/components/product-options"
import RandomRecommendations from "@/components/random-recommendations"
import { useCompare } from "@/context/compare-context"
import { LeasingModal } from "@/components/leasing-modal"

interface Product {
  product_id: number
  name_bg: string
  description_bg: string
  price: number
  image: string
  additional_images?: string // Pipe-separated list of additional image URLs
  video_url?: string // YouTube video URL
  quantity: number
  manufacturer: string
  model: string
  sku: string
  product_category: string
  category_id: number
  date_added: string
  date_modified: string
  viewed: number
  sort_order: number
  status: number
  price_old?: number
  weight?: number
  length?: number
  product_attribute?: string // Add this line
  price_special?: number
  name?: string
  product_option?: string
}

interface SearchSuggestion {
  id: number
  name: string
  model: string
  image: string
  price: number
  url: string
}

interface ProductPageClientProps {
  product: Product
  similarProducts?: any[]
}

// Function to format price
const formatPrice = (price: number) => {
  return new Intl.NumberFormat("bg-BG", {
    style: "currency",
    currency: "BGN",
    currencyDisplay: "symbol",
  }).format(price)
}

// Function to format other props
const formatOtherProps = (value: number, unit: string) => {
  const unitDisplay = "narrow" // Define unitDisplay
  return (
    new Intl.NumberFormat("bg-BG", {
      style: "decimal",
      unitDisplay: unitDisplay,
    }).format(value) + unit
  )
}

// Function to extract YouTube video ID from URL
const getYouTubeVideoId = (url: string): string | null => {
  if (!url) return null

  // Handle different YouTube URL formats
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/
  const match = url.match(regExp)

  return match && match[2].length === 11 ? match[2] : null
}

// Function to extract YouTube videos from description HTML
const extractYouTubeVideosFromDescription = (description: string): string[] => {
  if (!description) return []

  const videoIds: string[] = []

  // Look for YouTube iframe embeds
  const iframeRegex =
    /<iframe[^>]*src=["'](?:https?:)?\/\/(?:www\.)?youtube\.com\/embed\/([a-zA-Z0-9_-]{11})["'][^>]*>/g
  let match = iframeRegex.exec(description)
  while (match) {
    if (match[1] && !videoIds.includes(match[1])) {
      videoIds.push(match[1])
    }
    match = iframeRegex.exec(description)
  }

  // Also look for YouTube URLs in the text
  const urlRegex = /(?:https?:)?\/\/(?:www\.)?(?:youtube\.com\/watch\?v=|youtu\.be\/)([a-zA-Z0-9_-]{11})/g
  match = urlRegex.exec(description)
  while (match) {
    if (match[1] && !videoIds.includes(match[1])) {
      videoIds.push(match[1])
    }
    match = urlRegex.exec(description)
  }

  // Also look for YouTube URLs with src="//www.youtube.com format
  const shortUrlRegex = /src=["'](?:\/\/|https?:\/\/)(?:www\.)?youtube\.com\/embed\/([a-zA-Z0-9_-]{11})["']/g
  match = shortUrlRegex.exec(description)
  while (match) {
    if (match[1] && !videoIds.includes(match[1])) {
      videoIds.push(match[1])
    }
    match = shortUrlRegex.exec(description)
  }

  return videoIds
}

// Update the parseProductAttributes function to use pipe (|) as the delimiter
const parseProductAttributes = (attributesJson: string | null | undefined): Record<string, string> => {
  if (!attributesJson) return {}

  try {
    // Try to parse as JSON
    const attributes = JSON.parse(attributesJson)
    return attributes
  } catch (error) {
    // If not valid JSON, try to parse as key-value pairs with pipe delimiter
    const result: Record<string, string> = {}
    const pairs = attributesJson.split("|").filter(Boolean)

    pairs.forEach((pair) => {
      const [key, value] = pair.split(":").map((item) => item.trim())
      if (key && value) {
        result[key] = value
      }
    })

    return result
  }
}

// Add this CSS class near the top of the component, after the imports
const zoomCursorStyle = `
  @media (min-width: 768px) {
    .product-image-zoom {
      cursor: zoom-in;
    }
  }
`

export function ProductPageClient({ product, similarProducts }: ProductPageClientProps) {
  const { addItem } = useCart()
  const [quantity, setQuantity] = useState(1)
  const [isWishlisted, setIsWishlisted] = useState(false)
  const [addedToCart, setAddedToCart] = useState(false)
  const [selectedImageIndex, setSelectedImageIndex] = useState(0)
  const [allImages, setAllImages] = useState<string[]>([])
  const [hasVideo, setHasVideo] = useState(false)
  const [videoIds, setVideoIds] = useState<string[]>([])
  const [selectedVideoId, setSelectedVideoId] = useState<string | null>(null)
  const [isVideoSelected, setIsVideoSelected] = useState(false)
  const [isVideoPlaying, setIsVideoPlaying] = useState(false)
  const [activeTab, setActiveTab] = useState<"description" | "specifications">("description")
  const router = useRouter()
  const pathname = usePathname()

  // Handle back navigation
  const handleBackNavigation = () => {
    // Check if there's history to go back to
    if (window.history.length > 1) {
      window.history.back()
    } else {
      // Fallback to category page or catalog if no history
      if (product?.category_id) {
        router.push(`/category/${product.category_id}`)
      } else {
        router.push("/catalog")
      }
    }
  }

  const [relatedProducts, setRelatedProducts] = useState<Product[]>([])
  const [loadingCategoryProducts, setLoadingCategoryProducts] = useState(false)
  const [loadingRelated, setLoadingRelated] = useState(false)
  const [categoryName, setCategoryName] = useState<string>("")
  // State for desciption modal
  const [isDescriptionModalOpen, setIsDescriptionModalOpen] = useState(false)
  const [showReviewModal, setShowReviewModal] = useState(false)
  const [averageRating, setAverageRating] = useState(0)
  const [totalReviews, setTotalReviews] = useState(0)
  const [showImageModal, setShowImageModal] = useState(false)
  const [shareUrl, setShareUrl] = useState("")
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [customerId, setCustomerId] = useState<number | null>(null)
  const [wishlistLoading, setWishlistLoading] = useState(false)
  const [wishlistError, setWishlistError] = useState<string | null>(null)
  // Make sure these state variables are defined in the component
  const [productOptions, setProductOptions] = useState<ProductOption[]>([])
  const [selectedOptions, setSelectedOptions] = useState<Record<number, number>>({})
  const [optionsError, setOptionsError] = useState<string | null>(null)
  const [calculatedPrice, setCalculatedPrice] = useState<number>(
    product.price_special && product.price_special > 0 ? product.price_special : product.price,
  )
  // Добавяме състояние за известия
  const [notification, setNotification] = useState<{
    message: string
    type: "success" | "error"
    visible: boolean
  } | null>(null)
  const [manufacturerLogo, setManufacturerLogo] = useState<string | null>(null)
  const [categoryProducts, setCategoryProducts] = useState<Product[]>([])
  // Add these state variables near the other useState declarations
  const [similarProductsPage, setSimilarProductsPage] = useState(1)
  const [isLoadingMoreSimilar, setIsLoadingMoreSimilar] = useState(false)
  const [allSimilarProducts, setAllSimilarProducts] = useState<any[]>(similarProducts || [])
  // Add state for leasing modal
  const [isLeasingModalOpen, setIsLeasingModalOpen] = useState(false)

  // Search functionality
  const [showSearch, setShowSearch] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [debouncedSearchQuery] = useDebounce(searchQuery, 300)
  const [searchResults, setSearchResults] = useState<SearchSuggestion[]>([])
  const [isSearching, setIsSearching] = useState(false)
  const searchInputRef = useRef<HTMLInputElement>(null)
  const videoRef = useRef<HTMLIFrameElement>(null)

  // Add compare functionality
  const { toggleProductSelection, selectedProducts, addCompareProduct } = useCompare()
  const [isInCompare, setIsInCompare] = useState(false)

  // Check if product is in compare list
  useEffect(() => {
    if (product && product.product_id) {
      setIsInCompare(selectedProducts.includes(product.product_id))
    }
  }, [product, selectedProducts])

  // Function to handle adding to compare
  const handleAddToCompare = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()

    if (product && product.product_id) {
      toggleProductSelection(product.product_id)

      // Also add the full product data to compare products
      if (!isInCompare) {
        addCompareProduct({
          id: product.product_id,
          name: product.name_bg || product.name || "",
          description: product.description_bg || "",
          price: product.price,
          originalPrice: product.price_special ? product.price : null,
          rating: averageRating,
          reviews: totalReviews,
          image: product.image,
          specs: parseProductAttributes(product.product_attribute || ""),
        })

        showNotification("Продуктът е добавен за сравнение", "success")
      } else {
        showNotification("Продуктът е премахнат от сравнение", "success")
      }
    }
  }

  // Fetch the average rating and total reviews count
  const fetchRatingData = async () => {
    try {
      const response = await fetch(`/api/reviews?productId=${product.product_id}`)
      if (response.ok) {
        const data = await response.json()
        setAverageRating(data.averageRating || 0)
        setTotalReviews(data.totalReviews || 0)
      } else {
        console.log("Failed to fetch rating data:", await response.text())
      }
    } catch (error) {
      console.error("Error fetching rating data:", error)
      // Don't update state on error, keep default values
    }
  }

  // Проверка дали потребителят е логнат и извличане на customerId
  useEffect(() => {
    const checkLoginStatus = async () => {
      try {
        console.log("Checking login status...")
        // Тук можете да добавите логика за проверка на логин статуса
        // За демонстрация ще използваме localStorage
        const storedCustomerId = localStorage.getItem("customerId")

        if (storedCustomerId) {
          console.log(`User is logged in with ID: ${storedCustomerId}`)
          setIsLoggedIn(true)
          setCustomerId(Number.parseInt(storedCustomerId))
        } else {
          console.log("User is not logged in")
          // За демонстрационни цели - създаваме временен потребител
          const tempCustomerId = 999
          localStorage.setItem("customerId", tempCustomerId.toString())
          setIsLoggedIn(true)
          setCustomerId(tempCustomerId)
        }
      } catch (error) {
        console.error("Error checking login status:", error)
      }
    }

    checkLoginStatus()
  }, [])

  // Проверка дали продуктът е в списъка с желания
  useEffect(() => {
    const checkWishlistStatus = async () => {
      if (!customerId || !product.product_id) return

      try {
        const response = await fetch(`/api/wishlist?customerId=${customerId}&productId=${product.product_id}`)
        if (response.ok) {
          const data = await response.json()
          setIsWishlisted(data.isWishlisted)
        }
      } catch (error) {
        console.error("Error checking wishlist status:", error)
      }
    }

    checkWishlistStatus()
  }, [customerId, product.product_id])

  // Call this function when component mounts
  useEffect(() => {
    fetchRatingData()
  }, [product.product_id])

  // Parse all product images and extract videos from description on component mount
  useEffect(() => {
    const images: string[] = []

    // Add main product image first
    if (product.image) {
      images.push(product.image)
    }

    // Add additional images if they exist
    if (product.additional_images) {
      console.log("Additional images string:", product.additional_images)
      const additionalImages = product.additional_images.split("|").filter((img) => img.trim() !== "")
      console.log("Parsed additional images:", additionalImages)
      images.push(...additionalImages)
    }

    console.log("All images array:", images)
    setAllImages(images)

    // Extract videos from description
    if (product.description_bg) {
      const extractedVideoIds = extractYouTubeVideosFromDescription(product.description_bg)
      if (extractedVideoIds.length > 0) {
        setHasVideo(true)
        setVideoIds(extractedVideoIds)
        setSelectedVideoId(extractedVideoIds[0])
        console.log("Extracted videos from description:", extractedVideoIds)
      } else {
        setHasVideo(false)
        setVideoIds([])
        setSelectedVideoId(null)
      }
    } else {
      setHasVideo(false)
      setVideoIds([])
      setSelectedVideoId(null)
    }

    // Also check for video_url if it exists (as a fallback)
    if (!hasVideo && product.video_url) {
      const extractedVideoId = getYouTubeVideoId(product.video_url)
      if (extractedVideoId) {
        setHasVideo(true)
        setVideoIds([extractedVideoId])
        setSelectedVideoId(extractedVideoId)
        console.log("Product has video from video_url:", extractedVideoId)
      }
    }

    // Reset video selection when product changes
    setIsVideoSelected(false)
    setIsVideoPlaying(false)

    // Extract category name from product_category
    if (product.product_category) {
      const categories = product.product_category.split(">")
      if (categories.length > 0) {
        setCategoryName(categories[categories.length - 1].trim())
      }
    }
  }, [product])

  // Add this useEffect to set the share URL when the component mounts
  useEffect(() => {
    if (typeof window !== "undefined") {
      setShareUrl(window.location.href)
    }
  }, [])

  // Search functionality
  useEffect(() => {
    const handleSearchResults = async () => {
      if (debouncedSearchQuery.length < 2) {
        setSearchResults([])
        setIsSearching(false)
        return
      }

      setIsSearching(true)
      try {
        const response = await fetch(`/api/search-suggestions?q=${encodeURIComponent(debouncedSearchQuery)}`)
        if (response.ok) {
          const data = await response.json()
          setSearchResults(data.suggestions || [])
        }
      } catch (error) {
        console.error("Error fetching search results:", error)
        setSearchResults([])
      } finally {
        setIsSearching(false)
      }
    }

    handleSearchResults()
  }, [debouncedSearchQuery])

  // Focus search input when search is shown
  useEffect(() => {
    if (showSearch && searchInputRef.current) {
      searchInputRef.current.focus()
    }
  }, [showSearch])

  // Function to strip HTML tags from text
  const stripHtmlTags = (html: string) => {
    return html.replace(/<[^>]*>?/gm, "").replace(/&nbsp;/g, " ")
  }

  // Function to extract and format specifications from description
  const extractSpecifications = (description: string) => {
    const specs: { [key: string]: string } = {}

    // Common specification patterns
    const dimensionsPattern = /размери:?\s*([^.]+)/i
    const weightPattern = /тегло:?\s*([^.]+)/i
    const materialPattern = /материал:?\s*([^.]+)/i
    const colorPattern = /цвят:?\s*([^.]+)/i
    const lengthPattern = /дължина:?\s*([^.]+)/i
    const widthPattern = /ширина:?\s*([^.]+)/i
    const heightPattern = /височина:?\s*([^.]+)/i

    const plainText = stripHtmlTags(description)

    // Extract dimensions
    const dimensionsMatch = plainText.match(dimensionsPattern)
    if (dimensionsMatch && dimensionsMatch[1]) {
      specs["Размери"] = dimensionsMatch[1].trim()
    }

    // Extract weight
    const weightMatch = plainText.match(weightPattern)
    if (weightMatch && weightMatch[1]) {
      specs["Тегло"] = weightMatch[1].trim()
    }

    // Extract material
    const materialMatch = plainText.match(materialPattern)
    if (materialMatch && materialMatch[1]) {
      specs["Материал"] = materialMatch[1].trim()
    }

    // Extract color
    const colorMatch = plainText.match(colorPattern)
    if (colorMatch && colorMatch[1]) {
      specs["Цвят"] = colorMatch[1].trim()
    }

    // Extract length
    const lengthMatch = plainText.match(lengthPattern)
    if (lengthMatch && lengthMatch[1]) {
      specs["Дължина"] = lengthMatch[1].trim()
    }

    // Extract width
    const widthMatch = plainText.match(widthPattern)
    if (widthMatch && widthMatch[1]) {
      specs["Ширина"] = widthMatch[1].trim()
    }

    // Extract height
    const heightMatch = plainText.match(heightPattern)
    if (heightMatch && heightMatch[1]) {
      specs["Височина"] = heightMatch[1].trim()
    }

    return specs
  }

  // Format description paragraphs
  const formatDescription = (description: string) => {
    // Remove iframes before processing
    const descriptionWithoutIframes = description.replace(/<iframe[^>]*>.*?<\/iframe>/gs, "")

    const plainText = stripHtmlTags(descriptionWithoutIframes)
    // Split by double newlines or periods followed by space to create paragraphs
    const paragraphs = plainText.split(/\n\n|\.\s+/)
    return paragraphs.filter((p) => p.trim().length > 0)
  }

  const descriptionParagraphs = product.description_bg ? formatDescription(product.description_bg) : []

  // Увеличаване на количеството
  const incrementQuantity = () => {
    setQuantity((prev) => prev + 1)
  }

  // Намаляване на количеството
  const decrementQuantity = () => {
    setQuantity((prev) => (prev > 1 ? prev - 1 : 1))
  }

  // Добавяме функция за показване на известия
  const showNotification = (message: string, type: "success" | "error") => {
    setNotification({
      message,
      type,
      visible: true,
    })

    // Скриваме известието след 3 секунди
    setTimeout(() => {
      setNotification(null)
    }, 3000)
  }

  // Добавяме функция за извличане на логото на производителя
  const fetchManufacturerLogo = async (manufacturerName: string) => {
    if (!manufacturerName) return

    try {
      const response = await fetch(`/api/manufacturer?name=${encodeURIComponent(manufacturerName)}`)
      if (response.ok) {
        const data = await response.json()
        if (data.manufacturer && data.manufacturer.image) {
          setManufacturerLogo(data.manufacturer.image)
        }
      }
    } catch (error) {
      console.error("Error fetching manufacturer logo:", error)
    }
  }

  // Function to handle video selection
  const handleVideoSelect = (videoId: string) => {
    setIsVideoSelected(true)
    setSelectedVideoId(videoId)
    setSelectedImageIndex(-1) // Use -1 to indicate video is selected
    setIsVideoPlaying(true)
  }

  // Function to handle image selection
  const handleImageSelect = (index: number) => {
    setIsVideoSelected(false)
    setSelectedImageIndex(index)
    setIsVideoPlaying(false)
  }

  // Function to toggle video play/pause
  const toggleVideoPlayback = () => {
    setIsVideoPlaying(!isVideoPlaying)

    // If we have a reference to the iframe, we can try to control it
    if (videoRef.current) {
      try {
        const iframe = videoRef.current
        const iframeWindow = iframe.contentWindow

        if (iframeWindow) {
          if (isVideoPlaying) {
            // Pause video
            iframeWindow.postMessage('{"event":"command","func":"pauseVideo","args":""}', "*")
          } else {
            // Play video
            iframeWindow.postMessage('{"event":"command","func":"playVideo","args":""}', "*")
          }
        }
      } catch (error) {
        console.error("Error controlling YouTube iframe:", error)
      }
    }
  }

  // Добавяне към списъка с желания - FIXED VERSION
  const toggleWishlist = async (e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault()
      e.stopPropagation()
    }

    // Create a temporary customer ID if not logged in
    let userCustomerId = customerId
    if (!isLoggedIn || !userCustomerId) {
      const tempCustomerId = Math.floor(Math.random() * 10000) + 1000 // Generate random ID
      localStorage.setItem("customerId", tempCustomerId.toString())
      userCustomerId = tempCustomerId
      setCustomerId(tempCustomerId)
      setIsLoggedIn(true)
      showNotification("Създаден временен потребителски профил за демонстрация.", "success")
    }

    // Validate required parameters
    if (!userCustomerId) {
      setWishlistError("Грешка: Липсва идентификатор на потребител")
      showNotification("Грешка: Липсва идентификатор на потребител", "error")
      return
    }

    if (!product.product_id) {
      setWishlistError("Грешка: Липсва идентификатор на продукт")
      showNotification("Грешка: Липсва идентификатор на продукт", "error")
      return
    }

    const action = isWishlisted ? "remove" : "add"

    setWishlistLoading(true)
    setWishlistError(null)

    try {
      console.log(`Sending wishlist request: ${action} for product ${product.product_id} by customer ${userCustomerId}`)

      const requestHeaders = {
        "Content-Type": "application/json",
      }

      const response = await fetch("/api/wishlist", {
        method: "POST",
        headers: requestHeaders,
        body: JSON.stringify({
          customerId: userCustomerId,
          productId: product.product_id,
          action: action,
        }),
      })

      const data = await response.json()
      console.log("Wishlist response:", data)

      if (response.ok) {
        // Toggle wishlist state
        setIsWishlisted(!isWishlisted)

        // Show success message
        const message = isWishlisted
          ? "Продуктът е премахнат от списъка с желания"
          : "Продуктът е добавен в списъка с желания"

        showNotification(message, "success")
      } else {
        console.error("Грешка при обновяване на списъка с желания:", data.error)
        setWishlistError(data.error || "Възникна грешка при обновяване на списъка с желания")
        showNotification("Възникна грешка при обновяване на списъка с желания", "error")
      }
    } catch (error) {
      console.error("Грешка при обновяване на списъка с желания:", error)
      setWishlistError("Възникна грешка при обновяване на списъка с желания")
      showNotification("Възникна грешка при обновяване на списъка с желания", "error")
    } finally {
      setWishlistLoading(false)
    }
  }

  // Add this function inside the component
  // Make sure this function is in the component to handle option changes
  const handleOptionChange = (optionId: number, valueId: number) => {
    console.log(`Option ${optionId} changed to value ${valueId}`)

    // Update selected options
    const newSelectedOptions = {
      ...selectedOptions,
      [optionId]: valueId,
    }

    // Log the selected option details
    const option = productOptions.find((o) => o.option_id === optionId)
    const value = option?.values.find((v) => v.option_value_id === valueId)
    console.log(`Selected ${option?.name}: ${value?.name} with price: ${value?.price_modifier}`)

    setSelectedOptions(newSelectedOptions)

    // Recalculate price based on the new selection
    const basePrice = product.price_special && product.price_special > 0 ? product.price_special : product.price

    // Make sure basePrice is a valid number
    const validBasePrice = typeof basePrice === "number" && !isNaN(basePrice) ? basePrice : 0

    const newPrice = calculateTotalPrice(validBasePrice, newSelectedOptions, productOptions)
    console.log(`Base price: ${validBasePrice}, New calculated price: ${newPrice}`)

    // Add a visual effect to highlight the price change
    if (calculatedPrice !== newPrice) {
      // Find the price element and add a flash effect
      const priceElement = document.querySelector(".text-2xl.font-bold.text-green-600")
      if (priceElement) {
        priceElement.classList.add("animate-pulse")
        setTimeout(() => {
          priceElement.classList.remove("animate-pulse")
        }, 1000)
      }
    }

    // Update the displayed price
    setCalculatedPrice(newPrice)

    // Clear any previous error
    setOptionsError(null)

    // Reset the "added to cart" state
    setAddedToCart(false)
  }

  // Добавяне в кошницата
  // Make sure the add to cart function checks for required options
  const handleAddToCart = () => {
    console.log("Adding to cart with options:", selectedOptions)
    try {
      // Проверяваме дали всички задължителни опции са избрани
      const missingOptions = productOptions
        .filter((option) => option.required !== false)
        .filter((option) => !selectedOptions[option.option_id])

      if (missingOptions.length > 0) {
        setOptionsError(`Моля, изберете ${missingOptions.map((o) => o.name).join(", ")}`)
        return
      }

      setOptionsError(null) // Изчистваме предишни грешки

      // Уверяваме се, че имаме валидна цена
      const finalPrice = displayPrice > 0 ? displayPrice : calculatedPrice

      console.log("Adding to cart - final:", {
        id: product.product_id,
        name: product.name_bg || product.name,
        price: finalPrice, // Използваме изчислената цена
        image: product.image,
        quantity: quantity,
        selectedOptions: selectedOptions,
      })

      // Форматираме избраните опции за показване
      const optionsText = formatSelectedOptions(selectedOptions, productOptions)

      // Форматираме избраните опции за съхранение
      const selectedOptionsString = JSON.stringify(selectedOptions)

      addItem({
        id: product.product_id,
        name: product.name_bg || product.name,
        price: finalPrice, // Използваме изчислената цена
        image: product.image,
        quantity: quantity,
        options: optionsText, // Добавяме текст на избраните опции
        selectedOptions: selectedOptionsString, // Добавяме необработени избрани опции като JSON низ
      })

      setAddedToCart(true)
      showNotification("Продуктът е добавен в кошницата", "success")

      // Използваме анимация, за да покажем успех и да нулираме след забавяне
      setTimeout(() => setAddedToCart(false), 2000)
    } catch (error) {
      console.error("Error adding item to cart:", error)
      showNotification("Грешка при добавяне в кошницата", "error")
    }
  }

  // Директна покупка
  const handleBuyNow = () => {
    try {
      // Проверяваме дали всички задължителни опции са избрани
      const missingOptions = productOptions
        .filter((option) => option.required !== false)
        .filter((option) => !selectedOptions[option.option_id])

      if (missingOptions.length > 0) {
        setOptionsError(`Моля, изберете ${missingOptions.map((o) => o.name).join(", ")}`)
        return
      }

      setOptionsError(null) // Изчистваме предишни грешки

      // Уверяваме се, че имаме валидна цена
      const finalPrice = displayPrice > 0 ? displayPrice : calculatedPrice

      // Форматираме избраните опции за показване
      const optionsText = formatSelectedOptions(selectedOptions, productOptions)

      // Добавяме в кошницата първо
      addItem({
        id: product.product_id,
        name: product.name_bg || product.name,
        price: finalPrice,
        image: product.image,
        quantity: quantity,
        options: optionsText,
        selectedOptions: JSON.stringify(selectedOptions),
      })

      // След това пренасочваме към страницата на кошницата
      router.push("/cart")
    } catch (error) {
      console.error("Error with Buy Now:", error)
      showNotification("Грешка при обработката на поръчката", "error")
    }
  }

  // Get specifications
  const specifications = {
    ...(product.weight ? { Тегло: `${product.weight} гр` } : {}),
    ...(product.length ? { Дължина: `${product.length} см` } : {}),
  }
  const hasSpecifications = Object.keys(specifications).length > 0

  // Open description modal
  const openDescriptionModal = () => {
    setIsDescriptionModalOpen(true)
  }

  const openReviewModal = () => {
    setShowReviewModal(true)
  }

  // Toggle search bar
  const toggleSearch = () => {
    setShowSearch(!showSearch)
    if (!showSearch) {
      setSearchQuery("")
      setSearchResults([])
    }
  }

  // Handle search input change
  const handleSearchInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value)
  }

  // Handle search form submission
  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      router.push(`/catalog?search=${encodeURIComponent(searchQuery)}`)
      setShowSearch(false)
    }
  }

  // Handle share button click
  const handleShareClick = async () => {
    try {
      if (navigator.share) {
        await navigator.share({
          title: product.name_bg || product.name || "Product",
          text: `Check out this product: ${product.name_bg || product.name}`,
          url: shareUrl,
        })
      } else {
        // Fallback for browsers that don't support the Web Share API
        navigator.clipboard.writeText(shareUrl)
        alert("Линкът е копиран в клипборда!")
      }
    } catch (error) {
      console.error("Error sharing:", error)
    }
  }

  // Function to hide all navigation elements
  const hideNavigationElements = () => {
    // Hide the sticky bottom bar
    const bottomBar = document.querySelector(".sticky-bottom-bar")
    if (bottomBar) {
      bottomBar.classList.add("hidden")
    }

    // Hide the mobile bottom navigation
    const mobileNav = document.querySelector(".md\\:hidden.fixed.bottom-0")
    if (mobileNav) {
      mobileNav.classList.add("hidden")
    }

    // Add a class to the body to prevent scrolling
    document.body.classList.add("modal-open")
  }

  // Function to show all navigation elements
  const showNavigationElements = () => {
    // Show the sticky bottom bar
    const bottomBar = document.querySelector(".sticky-bottom-bar")
    if (bottomBar) {
      bottomBar.classList.remove("hidden")
    }

    // Show the mobile bottom navigation
    const mobileNav = document.querySelector(".md\\:hidden.fixed.bottom-0")
    if (mobileNav) {
      mobileNav.classList.remove("hidden")
    }

    // Remove the class from the body to allow scrolling
    document.body.classList.remove("modal-open")
  }

  // Open image modal
  const openImageModal = () => {
    setShowImageModal(true)
    hideNavigationElements()
  }

  // Close image modal
  const closeImageModal = () => {
    setShowImageModal(false)
    showNavigationElements()
  }

  // Navigate to next image in modal
  const nextImage = () => {
    if (isVideoSelected) {
      // If video is selected, go to first image
      setIsVideoSelected(false)
      setSelectedImageIndex(0)
      setIsVideoPlaying(false)
    } else if (allImages.length > 1) {
      // If we're at the last image and there's a video, show the video
      if (selectedImageIndex === allImages.length - 1 && hasVideo) {
        setIsVideoSelected(true)
        setSelectedImageIndex(-1)
        setIsVideoPlaying(true)
      } else {
        // Otherwise, go to the next image
        setSelectedImageIndex((prevIndex) => (prevIndex + 1) % allImages.length)
      }
    }
  }

  // Navigate to previous image in modal
  const prevImage = () => {
    if (isVideoSelected) {
      // If video is selected, go to last image
      setIsVideoSelected(false)
      setSelectedImageIndex(allImages.length - 1)
      setIsVideoPlaying(false)
    } else if (allImages.length > 0) {
      // If video is selected, go to last image
      setIsVideoSelected(false)
      setSelectedImageIndex(allImages.length - 1)
      setIsVideoPlaying(false)
    } else if (allImages.length > 0) {
      // If we're at the first image and there's a video, show the video
      if (selectedImageIndex === 0 && hasVideo) {
        setIsVideoSelected(true)
        setSelectedImageIndex(-1)
        setIsVideoPlaying(true)
      } else {
        // Otherwise, go to the previous image
        setSelectedImageIndex((prevIndex) => (prevIndex - 1 + allImages.length) % allImages.length)
      }
    }
  }

  // Скролване нагоре при промяна на продукта
  useEffect(() => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    })
  }, [product.product_id]) // Зависимост от product_id, за да се изпълнява при смяна на продукта

  // Add this useEffect to properly initialize options when the product changes
  // Update the useEffect for product options to ensure initial price calculation is correct
  useEffect(() => {
    // Parse product options when product changes
    if (product.product_option) {
      try {
        console.log("Raw product options:", product.product_option)
        const parsedOptions = parseProductOptions(product.product_option)
        console.log("Parsed options:", parsedOptions)

        // Set all options as required by default unless explicitly marked as not required
        const optionsWithRequired = parsedOptions.map((option) => ({
          ...option,
          required: option.required !== false,
        }))

        setProductOptions(optionsWithRequired)

        // Initialize selected options with first value of each option
        const initialSelectedOptions: Record<number, number> = {}
        optionsWithRequired.forEach((option) => {
          if (option.values && option.values.length > 0) {
            initialSelectedOptions[option.option_id] = option.values[0].option_value_id
          }
        })
        setSelectedOptions(initialSelectedOptions)

        // Calculate initial price based on default selections
        const basePrice = product.price_special && product.price_special > 0 ? product.price_special : product.price

        // Make sure basePrice is a valid number
        const validBasePrice = typeof basePrice === "number" && !isNaN(basePrice) ? basePrice : 0

        const initialPrice = calculateTotalPrice(validBasePrice, initialSelectedOptions, optionsWithRequired)
        console.log("Initial price calculation:", {
          basePrice: validBasePrice,
          initialPrice,
          options: initialSelectedOptions,
        })

        // Make sure initialPrice is not NaN
        setCalculatedPrice(isNaN(initialPrice) ? validBasePrice : initialPrice)
      } catch (error) {
        console.error("Error parsing product options:", error)
        setProductOptions([])
        // Set the initial price to the special price if available, otherwise use regular price
        const basePrice = product.price_special && product.price_special > 0 ? product.price_special : product.price
        setCalculatedPrice(typeof basePrice === "number" && !isNaN(basePrice) ? basePrice : 0)
      }
    } else {
      setProductOptions([])
      setSelectedOptions({})
      // Set the initial price to the special price if available, otherwise use regular price
      const basePrice = product.price_special && product.price_special > 0 ? product.price_special : product.price
      setCalculatedPrice(typeof basePrice === "number" && !isNaN(basePrice) ? basePrice : 0)
    }
  }, [product.product_option, product.price, product.price_special])

  // Извличане на логото на производителя при зареждане
  useEffect(() => {
    if (product.manufacturer) {
      fetchManufacturerLogo(product.manufacturer)
    }
  }, [product.manufacturer])

  // Добавяне на функция за навигиране към страницата за бранд
  const navigateToBrandPage = () => {
    if (product.manufacturer) {
      router.push(`/brand/${encodeURIComponent(product.manufacturer)}`)
    }
  }

  // Handle keyboard navigation in image modal
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!showImageModal) return

      if (e.key === "ArrowRight") {
        nextImage()
      } else if (e.key === "ArrowLeft") {
        prevImage()
      } else if (e.key === "Escape") {
        closeImageModal()
      }
    }

    // Add this block to handle showing/hiding the bottom bar when modal is open
    if (showImageModal) {
      hideNavigationElements()
    } else {
      showNavigationElements()
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => {
      window.removeEventListener("keydown", handleKeyDown)
      // Reset overflow and show navigation when component unmounts
      showNavigationElements()
    }
  }, [showImageModal, allImages.length, isVideoSelected])

  // Determine if the product is on sale
  const isOnSale = product.price_special && product.price_special > 0 && product.price_special < product.price

  // Calculate discount percentage if the product is on sale
  const discountPercentage = isOnSale
    ? Math.max(1, Math.round(((product.price - product.price_special!) / product.price) * 100))
    : 0

  // Fetch products from the same category
  useEffect(() => {
    const fetchCategoryProducts = async () => {
      if (!product.category_id) return

      try {
        setLoadingCategoryProducts(true)
        const response = await fetch(
          `/api/category-products?category_id=${product.category_id}&exclude_product_id=${product.product_id}&limit=5`,
        )

        if (!response.ok) {
          throw new Error("Failed to fetch category products")
        }

        const data = await response.json()
        if (data.data && Array.isArray(data.data)) {
          setCategoryProducts(data.data)
        }
      } catch (error) {
        console.error("Error fetching category products:", error)
      } finally {
        setLoadingCategoryProducts(false)
      }
    }

    fetchCategoryProducts()
  }, [product.category_id, product.product_id])

  // Add this function with the other functions in the component
  const loadMoreSimilarProducts = async () => {
    if (!product?.product_id) return

    try {
      setIsLoadingMoreSimilar(true)
      const nextPage = similarProductsPage + 1
      const limit = 5 // Number of products to load per page
      const offset = nextPage * limit

      const response = await fetch(
        `/api/simple-related-products?product_id=${product.product_id}&limit=${limit}&offset=${offset}`,
        { cache: "no-store" },
      )

      if (!response.ok) {
        throw new Error("Failed to fetch more similar products")
      }

      const data = await response.json()

      if (data.data && data.data.length > 0) {
        setAllSimilarProducts((prev) => [...prev, ...data.data])
        setSimilarProductsPage(nextPage)
      }
    } catch (error) {
      console.error("Error loading more similar products:", error)
    } finally {
      setIsLoadingMoreSimilar(false)
    }
  }

  // Проверка дали цената е валидна и не е 0
  const displayPrice =
    calculatedPrice > 0
      ? calculatedPrice
      : product.price_special && product.price_special > 0
        ? product.price_special
        : product.price

  // Проверка дали има опции
  const hasOptions = productOptions.length > 0

  return (
    <div className="relative">
      <style jsx global>{`${zoomCursorStyle}`}</style>
      {/* Notification component */}
      {notification && (
        <div
          className={`fixed top-4 right-4 z-50 rounded-md shadow-lg overflow-hidden ${notification.type === "success" ? "bg-green-100 border-green-500 text-green-700" : "bg-red-100 border-red-500 text-red-700"}`}
        >
          <div className="p-4">
            <p className="text-sm font-medium">{notification.message}</p>
          </div>
        </div>
      )}

      {/* Показване на грешка, ако има такава */}
      {wishlistError && (
        <div
          className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative mb-4 animate-fade-in"
          role="alert"
        >
          <strong className="font-bold">Грешка!</strong>
          <span className="block sm:inline"> {wishlistError}</span>
          <button className="absolute top-0 bottom-0 right-0 px-4 py-3" onClick={() => setWishlistError(null)}>
            <X size={16} />
          </button>
        </div>
      )}

      {/* Floating Compare Button - Only show when products are selected */}
      {selectedProducts.length > 0 && (
        <div className="fixed bottom-[30vh] md:bottom-4 right-4 z-[60]">
          <Link
            href="/compare"
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-3 rounded-full shadow-lg transition-all"
          >
            <SplitSquareVertical size={20} />
            <span className="font-medium">Сравни ({selectedProducts.length})</span>
          </Link>
        </div>
      )}

      {/* Main product layout - properly responsive */}
      <div className="flex flex-col md:flex-row md:space-x-8">
        {/* Изображения на продукта - подобрен мобилен изглед */}
        <div className="w-full md:w-2/5 mb-6 md:mb-0 product-image-gallery">
          <div className="bg-white rounded-lg overflow-hidden shadow-sm mb-4">
            <div className="relative h-[300px] sm:h-[350px] md:h-[400px] lg:h-[450px] cursor-zoom-in touch-manipulation">
              {/* Navigation icons and search bar */}
              <div className="absolute top-0 left-0 right-0 z-20 p-2">
                <div className="flex items-center justify-between">
                  {showSearch ? (
                    <form onSubmit={handleSearchSubmit} className="flex-1 flex items-center">
                      <input
                        ref={searchInputRef}
                        type="text"
                        placeholder="Търсене на продукти..."
                        className="w-full py-1.5 px-3 text-sm border border-gray-300 rounded-l-full focus:outline-none focus:ring-1 focus:ring-green-500"
                        value={searchQuery}
                        onChange={handleSearchInputChange}
                      />
                      <button type="submit" className="bg-green-600 text-white p-1.5 rounded-r-full hover:bg-green-700">
                        <Search size={18} />
                      </button>
                      <button
                        type="button"
                        className="ml-2 p-1.5 text-gray-600 hover:text-gray-800 rounded-full"
                        onClick={toggleSearch}
                      >
                        <X size={18} />
                      </button>
                    </form>
                  ) : (
                    <>
                      <button
                        onClick={handleBackNavigation}
                        className="text-gray-600 hover:text-gray-800 p-1.5 bg-white bg-opacity-80 rounded-full shadow-sm z-30"
                        aria-label="Назад"
                      >
                        <ArrowLeft size={20} />
                      </button>
                      <div className="flex space-x-2">
                        <button
                          className="text-gray-600 hover:text-gray-800 p-1.5 bg-white bg-opacity-80 rounded-full shadow-sm"
                          onClick={toggleSearch}
                          aria-label="Search products"
                        >
                          <Search size={20} />
                        </button>
                        {/* Актуализираме бутона за добавяне в любими с по-добра визуална индикация */}
                        <div className="flex items-center space-x-2">
                          <button
                            className={`p-2 rounded-full ${isWishlisted ? "bg-green-50 text-green-600" : "bg-gray-100 text-gray-600"} ${wishlistLoading ? "opacity-50 cursor-not-allowed" : ""}`}
                            onClick={toggleWishlist}
                            disabled={wishlistLoading}
                            aria-label="Добави в любими"
                          >
                            {wishlistLoading ? (
                              <div className="h-5 w-5 animate-spin rounded-full border-2 border-green-600 border-t-transparent"></div>
                            ) : (
                              <Heart size={20} className={isWishlisted ? "fill-green-600 text-green-600" : ""} />
                            )}
                          </button>
                          <button
                            className={`p-2 rounded-full ${isInCompare ? "bg-blue-50 text-blue-600" : "bg-gray-100 text-gray-600"}`}
                            onClick={handleAddToCompare}
                            aria-label={isInCompare ? "Премахни от сравнение" : "Добави за сравнение"}
                            title={isInCompare ? "Премахни от сравнение" : "Добави за сравнение"}
                          >
                            <SplitSquareVertical
                              size={20}
                              className={isInCompare ? "fill-blue-100 text-blue-600" : ""}
                            />
                          </button>
                          <button
                            className="p-2 rounded-full bg-gray-100 text-gray-600"
                            aria-label="Сподели"
                            onClick={handleShareClick}
                          >
                            <Share2 size={20} />
                          </button>
                        </div>
                      </div>
                    </>
                  )}
                </div>

                {/* Search results dropdown */}
                {showSearch && searchResults.length > 0 && (
                  <div className="absolute top-full left-0 right-0 mt-1 bg-white rounded-b-lg shadow-lg max-h-[60vh] overflow-y-auto z-20">
                    <div className="p-2">
                      <h3 className="text-sm font-medium text-gray-500 mb-2">Резултати от търсенето</h3>
                      <div className="space-y-2">
                        {searchResults.map((result) => (
                          <Link href={result.url} key={result.id} className="product-search-result">
                            <div className="flex items-center p-2 hover:bg-gray-100 cursor-pointer rounded-lg transition-colors">
                              <div className="relative h-12 w-12 flex-shrink-0 bg-gray-100 rounded-md overflow-hidden mr-3">
                                {result.image ? (
                                  <Image
                                    src={result.image || "/placeholder.svg"}
                                    alt={result.name}
                                    fill
                                    className="object-contain p-1"
                                    sizes="48px"
                                  />
                                ) : (
                                  <div className="w-full h-full flex items-center justify-center bg-gray-200">
                                    <span className="text-gray-400 text-xs">No img</span>
                                  </div>
                                )}
                              </div>
                              <div className="flex-grow min-w-0">
                                <p className="text-sm font-medium text-gray-800 truncate">{result.name}</p>
                                <div className="flex justify-between items-center">
                                  <span className="text-xs text-gray-500">Model: {result.model}</span>
                                  {result.price && (
                                    <span className="text-sm font-bold text-green-600">
                                      {formatPrice(result.price)}
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>
                          </Link>
                        ))}
                      </div>
                      <div className="mt-2 text-center border-t pt-2">
                        <button
                          onClick={handleSearchSubmit}
                          className="text-green-600 hover:text-green-700 text-sm font-medium"
                        >
                          Вижте всички резултати
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Display discount badge only if product is on sale and discount is greater than 0 */}
              {isOnSale && discountPercentage > 0 && (
                <div className="absolute top-3 left-12 bg-red-500 text-white px-2 py-1 rounded-md text-sm font-bold z-10">
                  -{discountPercentage}%
                </div>
              )}

              {/* Magnifying glass icon in bottom right corner - only on desktop */}
              {window.innerWidth >= 768 && (
                <button
                  className="absolute bottom-3 right-3 bg-white bg-opacity-80 p-2 rounded-full shadow-md hover:bg-opacity-100 transition-all z-10 hidden md:flex"
                  onClick={(e) => {
                    e.stopPropagation()
                    openImageModal()
                  }}
                  aria-label="Увеличи изображението"
                >
                  <Maximize2 size={20} className="text-gray-700" />
                </button>
              )}

              {/* Show video or image based on selection */}
              {isVideoSelected && selectedVideoId ? (
                <div className="w-full h-full flex items-center justify-center bg-black">
                  <iframe
                    ref={videoRef}
                    width="100%"
                    height="100%"
                    src={`https://www.youtube.com/embed/${selectedVideoId}?enablejsapi=1&autoplay=${isVideoPlaying ? "1" : "0"}`}
                    title="Product Video"
                    frameBorder="0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    className="w-full h-full"
                  ></iframe>

                  {/* Video play/pause overlay */}
                  <div
                    className="absolute inset-0 bg-black bg-opacity-30 flex items-center justify-center cursor-pointer z-10"
                    onClick={toggleVideoPlayback}
                    style={{ display: "none" }} // Hidden by default, can be shown on hover
                  >
                    {isVideoPlaying ? (
                      <Pause size={48} className="text-white opacity-80 hover:opacity-100" />
                    ) : (
                      <Play size={48} className="text-white opacity-80 hover:opacity-100" />
                    )}
                  </div>
                </div>
              ) : (
                <div
                  onClick={(e) => {
                    // Only open modal on desktop (screen width >= 768px)
                    if (window.innerWidth >= 768) {
                      e.stopPropagation()
                      openImageModal()
                    }
                  }}
                  className="w-full h-full relative cursor-zoom-in"
                >
                  <Image
                    src={allImages[selectedImageIndex] || "/placeholder.svg?height=600&width=600&text=No+Image"}
                    alt={`${product.name_bg} - изображение ${selectedImageIndex + 1}`}
                    fill
                    className="object-contain p-2"
                    priority
                  />
                </div>
              )}
            </div>
          </div>

          {/* Thumbnails gallery with video thumbnail */}
          <div className="grid grid-cols-5 gap-2 product-thumbnails mt-2">
            {/* Video thumbnails if available */}
            {videoIds.map((videoId, idx) => (
              <div
                key={`video-${videoId}`}
                className={`relative h-14 sm:h-16 md:h-20 cursor-pointer border-2 rounded overflow-hidden ${
                  isVideoSelected && selectedVideoId === videoId ? "border-green-600" : "border-gray-200"
                } hover:border-green-400 transition-colors`}
                onClick={() => handleVideoSelect(videoId)}
              >
                <div className="relative w-full h-full">
                  <Image
                    src={`https://img.youtube.com/vi/${videoId}/mqdefault.jpg`}
                    alt="Video thumbnail"
                    fill
                    className="object-cover"
                    sizes="(max-width: 640px) 20vw, (max-width: 768px) 10vw, 80px"
                  />
                  <div className="absolute inset-0 bg-black bg-opacity-30 flex items-center justify-center">
                    <Play size={24} className="text-white" />
                  </div>
                </div>
              </div>
            ))}

            {/* Image thumbnails */}
            {allImages.map((img, index) => (
              <div
                key={`image-${index}`}
                className={`relative h-14 sm:h-16 md:h-20 cursor-pointer border-2 rounded overflow-hidden ${
                  !isVideoSelected && selectedImageIndex === index ? "border-green-600" : "border-gray-200"
                } hover:border-green-400 transition-colors`}
                onClick={() => handleImageSelect(index)}
              >
                <Image
                  src={img || "/placeholder.svg?height=100&width=100&text=No+Image"}
                  alt={`${product.name_bg} - миниатюра ${index + 1}`}
                  fill
                  className="object-contain p-1"
                  sizes="(max-width: 640px) 20vw, (max-width: 768px) 10vw, 80px"
                />
              </div>
            ))}
          </div>
        </div>

        {/* Информация за продукта */}
        <div className="w-full md:w-3/5">
          {/* Заглавие на продукта */}
          <h1 className="text-xl sm:text-2xl font-medium text-gray-900 mb-2 pl-4">{product.name_bg}</h1>

          {/* Добавете новата секция с рейтинг и характеристики */}
          <div className="bg-gray-50 rounded-lg p-4 mb-4">
            {/* Горна част с рейтинг */}
            <div className="flex flex-wrap mb-4">
              <div className="flex items-center">
                {/* Product Rating - Only show if there are reviews */}
                {totalReviews > 0 && (
                  <div
                    className="flex items-center mb-4 cursor-pointer hover:opacity-80"
                    onClick={openReviewModal}
                    title="Вижте всички отзиви"
                  >
                    <div className="flex">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          size={18}
                          className={
                            star <= Math.round(averageRating) ? "text-yellow-400 fill-yellow-400" : "text-gray-300"
                          }
                        />
                      ))}
                    </div>
                    <span className="ml-2 text-sm text-gray-600">{totalReviews} отзива</span>
                  </div>
                )}
              </div>
            </div>

            {/* Информация за продавача и марката */}
            <div className="flex flex-wrap items-center justify-between mb-4">
              <div className="flex items-center cursor-pointer" onClick={navigateToBrandPage}>
                <div className="w-12 h-12 bg-white border border-gray-200 rounded-full flex items-center justify-center mr-3 overflow-hidden">
                  {manufacturerLogo ? (
                    <Image
                      src={manufacturerLogo || "/placeholder.svg"}
                      alt={product.manufacturer || "Бранд"}
                      width={40}
                      height={40}
                      className="object-contain"
                    />
                  ) : product.manufacturer ? (
                    <div className="w-full h-full flex items-center justify-center bg-gray-100">
                      <span className="text-gray-500 font-medium">{product.manufacturer.substring(0, 2)}</span>
                    </div>
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gray-100">
                      <span className="text-gray-500 font-medium">BR</span>
                    </div>
                  )}
                </div>
                <div className="flex flex-col">
                  <div className="flex items-center">
                    <span className="text-gray-800 font-medium text-lg">{product.manufacturer || "Бранд"}</span>
                    <ChevronRight className="text-gray-400 ml-1" size={18} />
                  </div>
                  <span className="text-gray-500 text-sm">Бранд</span>
                </div>
              </div>

              <div className="bg-yellow-100 text-yellow-800 px-3 py-1 rounded-full text-sm font-medium mt-2 sm:mt-0">
                Хит продажби
              </div>
            </div>

            {/* Характеристики и описание - сега е кликаем и отваря модал */}
            <div className="border-t border-gray-200 pt-4">
              <button
                onClick={openDescriptionModal}
                className="w-full flex items-center justify-between mb-3 text-left"
              >
                <h3 className="text-lg font-medium text-gray-800">Характеристики и описание</h3>
                <ChevronRight className="text-gray-400" size={20} />
              </button>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-y-2">
                {product.sku && (
                  <>
                    <div className="text-gray-500">SKU</div>
                    <div className="text-gray-800 font-medium">{product.sku}</div>
                  </>
                )}

                {product.manufacturer && (
                  <>
                    <div className="text-gray-500">Производител</div>
                    <div className="text-gray-800 font-medium">{product.manufacturer}</div>
                  </>
                )}

                {/* Display product attributes */}
                {product.product_attribute &&
                  Object.entries(parseProductAttributes(product.product_attribute)).map(([key, value]) => (
                    <React.Fragment key={key}>
                      <div className="text-gray-500">{key}</div>
                      <div className="text-gray-800 font-medium">{value}</div>
                    </React.Fragment>
                  ))}
              </div>
            </div>
          </div>

          {/* Цена и наличност - подобрен дизайн */}
          <div className="flex items-center justify-between mb-4 bg-gray-50 p-4 rounded-lg shadow-sm">
            <div className="flex flex-col">
              {isOnSale ? (
                <>
                  <div className="text-3xl font-bold text-blue-600">{formatPrice(displayPrice)}</div>
                  <div className="text-sm line-through text-gray-500">{formatPrice(product.price)}</div>
                </>
              ) : (
                <div className="text-3xl font-bold text-blue-600">{formatPrice(displayPrice)}</div>
              )}
            </div>
            <div className="flex items-center">
              <div
                className={`w-3 h-3 rounded-full ${product.quantity > 0 ? "bg-green-500" : "bg-red-500"} mr-2`}
              ></div>
              <span className="text-sm font-medium">
                {product.quantity > 0 ? "В наличност" : "Не е наличен"}
                {product.quantity > 0 && ` (${product.quantity} бр.)`}
              </span>
            </div>
          </div>

          {/* Опции на продукта */}
          {productOptions.length > 0 && (
            <div className="mb-4 bg-gray-50 p-4 rounded-lg shadow-sm">
              <h3 className="text-lg font-medium text-gray-800 mb-3">Изберете опции</h3>
              <ProductOptions
                options={productOptions}
                selectedOptions={selectedOptions}
                onOptionChange={handleOptionChange}
                error={optionsError}
              />
            </div>
          )}

          {/* Количество и бутони за действие - подобрен дизайн */}
          <div className="mb-4">
            <div className="flex flex-col sm:flex-row sm:items-center gap-4 mb-4">
              {/* Improved quantity selector */}
              <div className="bg-gray-50 p-3 rounded-lg flex items-center">
                <span className="text-sm font-medium text-gray-700 mr-3">Количество:</span>
                <div className="flex items-center">
                  <button
                    className="w-9 h-9 flex items-center justify-center rounded-l-md bg-gray-200 hover:bg-gray-300 text-gray-700 transition-colors"
                    onClick={decrementQuantity}
                    disabled={quantity <= 1}
                  >
                    <Minus size={16} />
                  </button>
                  <span className="w-12 h-9 flex items-center justify-center bg-white border-y border-gray-200 text-gray-800 font-medium">
                    {quantity}
                  </span>
                  <button
                    className="w-9 h-9 flex items-center justify-center rounded-r-md bg-gray-200 hover:bg-gray-300 text-gray-700 transition-colors"
                    onClick={incrementQuantity}
                    disabled={quantity >= product.quantity}
                  >
                    <Plus size={16} />
                  </button>
                </div>
                <span className="ml-3 text-sm text-gray-500">
                  {product.quantity > 0 && `Налични: ${product.quantity} бр.`}
                </span>
              </div>
            </div>

            {/* Improved action buttons */}
            <div className="flex flex-col space-y-4">
              {/* Action buttons with improved layout */}
              <div className="flex space-x-3">
                <button
                  className="flex-1 h-14 px-6 rounded-full font-medium text-blue-700 border-2 border-blue-600 hover:bg-blue-50 transition-colors duration-200 flex items-center justify-center text-lg"
                  onClick={handleBuyNow}
                  disabled={product.quantity <= 0}
                >
                  <Zap size={20} className="mr-2" />
                  Купи сега
                </button>
                <button
                  className={`flex-1 h-14 px-6 rounded-full font-medium text-white text-lg ${
                    addedToCart
                      ? "bg-green-700"
                      : "bg-gradient-to-r from-green-500 via-green-600 to-green-700 hover:from-green-600 hover:via-green-700 hover:to-green-800"
                  } transition-colors duration-200 flex items-center justify-center shadow-md`}
                  onClick={handleAddToCart}
                  disabled={product.quantity <= 0}
                >
                  {addedToCart ? (
                    <>
                      <Check size={20} className="mr-2" />
                      Добавено
                    </>
                  ) : (
                    <>
                      <ShoppingCart size={20} className="mr-2" />В кошницата
                    </>
                  )}
                </button>
              </div>
              {/* Button to open Leasing Modal */}
              <button
                className="w-full h-14 px-6 rounded-full font-medium text-gray-700 border-2 border-gray-300 bg-white hover:bg-black hover:text-white hover:border-black transition-colors duration-200 flex items-center justify-center text-lg"
                onClick={() => setIsLeasingModalOpen(true)}
              >
                <Sparkles size={20} className="mr-2" />
                Разгледай лизинг
              </button>
            </div>
          </div>

          {/* Доставка и гаранция - обединени в една карта */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div className="flex items-center bg-blue-50 p-3 rounded-md">
              <Truck size={18} className="text-blue-600 mr-2" />
              <div>
                <p className="text-sm font-medium text-blue-600">Безплатна доставка над 100 лв.</p>
                <p className="text-xs text-gray-600">Доставка до 2-3 работни дни</p>
              </div>
            </div>
            <div className="flex items-start bg-green-50 p-3 rounded-md">
              <Shield size={18} className="text-green-600 mt-0.5 mr-2 flex-shrink-0" />
              <div>
                <p className="text-sm font-medium text-green-600">Гаранция за качество</p>
                <p className="text-xs text-gray-600">Право на връщане до 14 дни</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Product Reviews */}
      <div className="mt-0 mb-0">
        <ProductReviews
          productId={product.product_id}
          productName={product.name_bg || product.name}
          onOpenReviewModal={() => setShowReviewModal(true)}
        />
      </div>

      {/* Random Products Recommendations - MODIFIED WITH BLUE PULSING TEXT */}
      <div className="mt-6 mb-0 pb-0 random-recommendations-container">
        <div className="border-t pt-6 pb-0 mb-0">
          <div className="flex items-center mb-4">
            <div className="bg-blue-100 p-2 rounded-full mr-3">
              <Sparkles size={20} className="text-blue-600" />
            </div>
            <h2 className="text-xl font-bold text-blue-600 relative pulse-blue-text">
              Продукти които може да харесате
              <span className="blue-underline"></span>
            </h2>
          </div>
          <div className="mb-0 pb-0">
            <RandomRecommendations productId={product.product_id} title="" />
          </div>
        </div>
      </div>

      {/* Sticky bottom bar with price and action buttons */}
      <div
        className="sticky-bottom-bar fixed bottom-16 z-50 md:hidden rounded-2xl bg-white/70 backdrop-blur-xl border border-white/20 shadow-lg py-3 px-4"
        style={{ left: "2rem", width: "calc(100% - 4rem)" }}
      >
        <div className="flex items-center justify-between">
          <div className="flex flex-col">
            {isOnSale ? (
              <>
                <span className="text-xl font-bold text-blue-600">{formatPrice(displayPrice)}</span>
                <span className="text-xs line-through text-gray-500">{formatPrice(product.price)}</span>
              </>
            ) : (
              <span className="text-xl font-bold text-blue-600">{formatPrice(displayPrice)}</span>
            )}
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              className="h-10 px-3 rounded-full border-2 border-blue-600 text-blue-700 font-medium text-sm whitespace-nowrap bg-white/50"
              onClick={handleBuyNow}
              disabled={product.quantity <= 0}
            >
              Купи сега
            </button>
            <button
              className={`h-10 px-3 rounded-full font-medium text-white text-sm whitespace-nowrap ${
                addedToCart
                  ? "bg-green-700"
                  : "bg-gradient-to-r from-green-500 via-green-600 to-green-700 hover:from-green-600 hover:via-green-700 hover:to-green-800"
              }`}
              onClick={handleAddToCart}
              disabled={product.quantity <= 0}
            >
              {addedToCart ? "Добавено" : "В кошницата"}
            </button>
          </div>
        </div>
      </div>

      {/* Similar Products Section */}
      <div className="mt-6">
        {allSimilarProducts.length > 0 && (
          <div className="border-t pt-6">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">Подобни продукти</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {allSimilarProducts.map((similarProduct: any) => (
                <div key={similarProduct.product_id} className="bg-white rounded-lg shadow-md overflow-hidden">
                  <Link href={`/product/${similarProduct.name}`}>
                    <div className="relative h-40">
                      <Image
                        src={similarProduct.image || "/placeholder.svg"}
                        alt={similarProduct.name}
                        fill
                        className="object-contain p-2"
                        sizes="(max-width: 640px) 50vw, (max-width: 768px) 33vw, 25vw"
                      />
                    </div>
                    <div className="p-4">
                      <h3 className="text-sm font-medium text-gray-800 truncate">{similarProduct.name}</h3>
                      <p className="text-gray-600 text-xs mt-1">{similarProduct.model}</p>
                      <div className="mt-2 flex items-center justify-between">
                        <span className="text-green-600 font-bold text-sm">{formatPrice(similarProduct.price)}</span>
                      </div>
                    </div>
                  </Link>
                </div>
              ))}
            </div>
            {allSimilarProducts.length > 0 && (
              <div className="text-center mt-6 mb-8">
                <button
                  onClick={loadMoreSimilarProducts}
                  disabled={isLoadingMoreSimilar}
                  className="px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-green-600 hover:bg-green-700 transition-colors duration-200 disabled:opacity-70 shadow-md"
                >
                  {isLoadingMoreSimilar ? "Зареждане..." : "Виж повече"}
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {showImageModal && (
        <div className="fixed inset-0 bg-black bg-opacity-90 z-[99999] flex items-center justify-center p-4">
          <div className="relative w-full max-w-4xl max-h-[90vh]">
            <button
              className="absolute top-4 right-4 bg-white rounded-full p-2 text-gray-800 hover:text-gray-600 z-[100000]"
              onClick={closeImageModal}
              aria-label="Close image view"
            >
              <X size={24} />
            </button>

            {/* Navigation buttons */}
            <button
              className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-white bg-opacity-80 p-2 rounded-full shadow-lg hover:bg-opacity-100 z-[100000]"
              onClick={(e) => {
                e.stopPropagation()
                prevImage()
              }}
              aria-label="Previous image"
            >
              <ChevronLeft size={24} className="text-gray-800" />
            </button>
            <button
              className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-white bg-opacity-80 p-2 rounded-full shadow-lg hover:bg-opacity-100 z-[100000]"
              onClick={(e) => {
                e.stopPropagation()
                nextImage()
              }}
              aria-label="Next image"
            >
              <ChevronRight size={24} className="text-gray-800" />
            </button>

            <div className="relative h-[80vh] bg-transparent rounded-lg overflow-hidden">
              {/* Show video or image in modal based on selection */}
              {isVideoSelected && selectedVideoId ? (
                <div className="w-full h-full flex items-center justify-center bg-black">
                  <iframe
                    width="100%"
                    height="100%"
                    src={`https://www.youtube.com/embed/${selectedVideoId}?autoplay=1`}
                    title="Product Video"
                    frameBorder="0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    className="w-full h-full"
                  ></iframe>
                </div>
              ) : (
                <Image
                  src={allImages[selectedImageIndex] || "/placeholder.svg?height=800&width=800&text=No+Image"}
                  alt={`${product.name_bg || product.name} - large view`}
                  fill
                  className="object-contain"
                  sizes="(max-width: 768px) 100vw, 80vw"
                />
              )}
            </div>

            {/* Thumbnails for navigation in modal */}
            <div className="flex justify-center mt-4 space-x-2 overflow-x-auto">
              {/* Video thumbnails in modal */}
              {videoIds.map((videoId) => (
                <div
                  key={`modal-video-${videoId}`}
                  className={`relative h-16 w-16 cursor-pointer border-2 rounded overflow-hidden ${
                    isVideoSelected && selectedVideoId === videoId ? "border-green-600" : "border-gray-200"
                  } hover:border-green-400 transition-colors`}
                  onClick={() => {
                    setIsVideoSelected(true)
                    setSelectedVideoId(videoId)
                    setSelectedImageIndex(-1)
                  }}
                >
                  <div className="relative w-full h-full">
                    <Image
                      src={`https://img.youtube.com/vi/${videoId}/mqdefault.jpg`}
                      alt="Video thumbnail"
                      fill
                      className="object-cover"
                      sizes="64px"
                    />
                    <div className="absolute inset-0 bg-black bg-opacity-30 flex items-center justify-center">
                      <Play size={20} className="text-white" />
                    </div>
                  </div>
                </div>
              ))}

              {/* Image thumbnails in modal */}
              {allImages.map((img, index) => (
                <div
                  key={`modal-image-${index}`}
                  className={`relative h-16 w-16 cursor-pointer border-2 rounded overflow-hidden ${
                    !isVideoSelected && selectedImageIndex === index ? "border-green-600" : "border-gray-200"
                  } hover:border-green-400 transition-colors`}
                  onClick={() => {
                    setIsVideoSelected(false)
                    setSelectedImageIndex(index)
                  }}
                >
                  <Image
                    src={img || "/placeholder.svg?height=64&width=64&text=No+Image"}
                    alt={`${product.name_bg || product.name} - thumbnail ${index + 1}`}
                    fill
                    className="object-contain"
                    sizes="64px"
                  />
                </div>
              ))}
            </div>

            {/* Image/video counter */}
            <div className="absolute bottom-4 left-4 bg-black bg-opacity-70 text-white px-3 py-1 rounded-full text-sm">
              {isVideoSelected ? "Video" : `${selectedImageIndex + 1} / ${allImages.length}`}
            </div>
          </div>
        </div>
      )}

      {/* Description Modal */}
      <DescriptionModal
        isOpen={isDescriptionModalOpen}
        onClose={() => setIsDescriptionModalOpen(false)}
        title={product.name_bg}
        description={product.description_bg ? product.description_bg.replace(/<iframe[^>]*>.*?<\/iframe>/gs, "") : ""}
        productAttributes={product.product_attribute}
      />

      {/* Review Modal */}
      <ReviewModal
        productId={product.product_id}
        productName={product.name_bg || product.name}
        isOpen={showReviewModal}
        onClose={() => setShowReviewModal(false)}
        averageRating={averageRating}
        totalReviews={totalReviews}
      />
      {notification && (
        <div
          className={`fixed top-4 right-4 z-50 rounded-md shadow-lg overflow-hidden ${notification.type === "success" ? "bg-green-100 border-green-500 text-green-700" : "bg-red-100 border-red-500 text-red-700"}`}
        >
          <div className="p-4">
            <p className="text-sm font-medium">{notification.message}</p>
          </div>
        </div>
      )}
      {/* Leasing Modal */}
      <LeasingModal
        isOpen={isLeasingModalOpen}
        onClose={() => setIsLeasingModalOpen(false)}
        productName={product.name_bg || product.name}
        productPrice={displayPrice}
      />
    </div>
  )
}
