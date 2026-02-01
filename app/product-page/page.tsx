"use client"

import { useState, useRef, useEffect } from "react"
import Image from "next/image"
import Link from "next/link"
import {
  Star,
  Heart,
  Share2,
  ShoppingCart,
  Truck,
  Shield,
  Clock,
  Check,
  Plus,
  Minus,
  CreditCard,
  ChevronDown,
  ChevronRight,
  Zap,
  Award,
  ThumbsUp,
  MessageCircle,
  Camera,
  Gift,
  Package,
  Rotate3D,
  Video,
  Smartphone,
  Globe,
  DollarSign,
  AlertCircle,
  X,
} from "lucide-react"
import { useInView } from "react-intersection-observer"
import { useMediaQuery } from "@/hooks/use-media-query"
import { useCart } from "@/context/cart-context"
import { WalmartNavbar } from "@/components/walmart-navbar"
import { Footer } from "@/components/footer"

export default function ProductPage() {
  // State for product details
  const [mainImage, setMainImage] = useState("/placeholder.svg?height=600&width=600&text=Fishing+Rod+Main")
  const [selectedThumbnail, setSelectedThumbnail] = useState(0)
  const [quantity, setQuantity] = useState(1)
  const [selectedColor, setSelectedColor] = useState("Black")
  const [selectedLength, setSelectedLength] = useState("1.8m")
  const [expandedSection, setExpandedSection] = useState("description")
  const [showAllReviews, setShowAllReviews] = useState(false)
  const [showAllQuestions, setShowAllQuestions] = useState(false)
  const [isWishlisted, setIsWishlisted] = useState(false)
  const [addedToCart, setAddedToCart] = useState(false)
  const [showShareOptions, setShowShareOptions] = useState(false)
  const [activeTab, setActiveTab] = useState("description")
  const [showScrollToTop, setShowScrollToTop] = useState(false)
  const [showMobileCartBar, setShowMobileCartBar] = useState(false)
  const [reviewFilter, setReviewFilter] = useState("all")
  const [darkMode, setDarkMode] = useState(false)
  const [stockLevel, setStockLevel] = useState(98)
  const [showZoom, setShowZoom] = useState(false)
  const [zoomPosition, setZoomPosition] = useState({ x: 0, y: 0 })
  const [show360View, setShow360View] = useState(false)
  const [showVideoDemo, setShowVideoDemo] = useState(false)
  const [showARView, setShowARView] = useState(false)
  const [showGiftOptions, setShowGiftOptions] = useState(false)
  const [showShippingCalculator, setShowShippingCalculator] = useState(false)
  const [showBundleSuggestions, setShowBundleSuggestions] = useState(false)
  const [showPriceDropAlert, setShowPriceDropAlert] = useState(false)
  const [emailForPriceDrop, setEmailForPriceDrop] = useState("")
  const [showCompareProducts, setShowCompareProducts] = useState(false)
  const [showReviewForm, setShowReviewForm] = useState(false)
  const [showQuestionForm, setShowQuestionForm] = useState(false)
  const [selectedCurrency, setSelectedCurrency] = useState("USD")
  const [selectedLanguage, setSelectedLanguage] = useState("English")
  const [showLiveChat, setShowLiveChat] = useState(false)
  const [loyaltyPoints, setLoyaltyPoints] = useState(150)
  const [showLoyaltyInfo, setShowLoyaltyInfo] = useState(false)

  // Refs for scroll behavior
  const productInfoRef = useRef(null)
  const reviewsRef = useRef(null)
  const questionsRef = useRef(null)
  const descriptionRef = useRef(null)
  const specificationsRef = useRef(null)
  const imageRef = useRef<HTMLDivElement>(null)
  const [productDescriptionRef, productDescriptionInView] = useInView({ threshold: 0.1 })
  const [productSpecsRef, productSpecsInView] = useInView({ threshold: 0.1 })
  const [productReviewsRef, productReviewsInView] = useInView({ threshold: 0.1 })
  const [productQuestionsRef, productQuestionsInView] = useInView({ threshold: 0.1 })

  // Add this line to use the cart context
  const { addItem } = useCart()

  // Product images
  const productImages = [
    "/placeholder.svg?height=600&width=600&text=Fishing+Rod+Main",
    "/placeholder.svg?height=600&width=600&text=Fishing+Rod+Side",
    "/placeholder.svg?height=600&width=600&text=Fishing+Rod+Detail",
    "/placeholder.svg?height=600&width=600&text=Fishing+Rod+Handle",
    "/placeholder.svg?height=600&width=600&text=Fishing+Rod+Tip",
  ]

  // Product data
  const product = {
    id: 999, // Use a unique ID for this product
    name: "Ultra Light Crappie Panfish Pole",
    price: 29.99,
    image: productImages[0],
    quantity: stockLevel,
  }

  // 360 view images
  const view360Images = Array.from(
    { length: 24 },
    (_, i) => `/placeholder.svg?height=600&width=600&text=360°+View+${i + 1}`,
  )

  const [current360Index, setCurrent360Index] = useState(0)
  const [isRotating, setIsRotating] = useState(false)

  // Product colors
  const colors = [
    { name: "Black", hex: "#000000" },
    { name: "Blue", hex: "#0066cc" },
    { name: "Green", hex: "#006633" },
  ]

  // Product lengths
  const lengths = ["1.8m", "2.1m", "2.4m", "2.7m"]

  // Product specifications
  const specifications = [
    { name: "Brand", value: "ProFisher" },
    { name: "Model", value: "UL-Crappie-X3" },
    { name: "Material", value: "Carbon Fiber" },
    { name: "Length", value: "1.8m / 2.1m / 2.4m / 2.7m" },
    { name: "Weight", value: "85g - 120g (depending on length)" },
    { name: "Sections", value: "2" },
    { name: "Lure Weight", value: "1-5g" },
    { name: "Line Weight", value: "2-6lb" },
    { name: "Handle Material", value: "EVA Foam + Cork" },
    { name: "Action", value: "Ultra Light" },
    { name: "Guides", value: "Stainless Steel with Ceramic Inserts" },
    { name: "Collapsed Length", value: "95cm - 140cm (depending on model)" },
  ]

  // Bundle suggestions
  const bundleSuggestions = [
    {
      id: 1,
      name: "Complete Ultralight Fishing Kit",
      items: [
        { name: "Ultra Light Crappie Panfish Pole", price: 29.99, included: true },
        { name: "Ultralight Spinning Reel 1000 Size", price: 24.99, included: false },
        { name: "Premium Fishing Line 4lb Test 300m", price: 8.99, included: false },
        { name: "Tackle Box with Ultralight Lures", price: 19.99, included: false },
      ],
      discount: 15,
      totalRegular: 83.96,
      totalDiscounted: 71.37,
    },
    {
      id: 2,
      name: "Beginner Panfish Setup",
      items: [
        { name: "Ultra Light Crappie Panfish Pole", price: 29.99, included: true },
        { name: "Basic Spinning Reel", price: 19.99, included: false },
        { name: "Starter Tackle Kit", price: 14.99, included: false },
      ],
      discount: 10,
      totalRegular: 64.97,
      totalDiscounted: 58.47,
    },
  ]

  // Compare products
  const compareProducts = [
    {
      name: "Ultra Light Crappie Panfish Pole",
      price: 29.99,
      rating: 4.7,
      material: "Carbon Fiber",
      action: "Ultra Light",
      weight: "85g - 120g",
      image: "/placeholder.svg?height=100&width=100&text=This+Rod",
    },
    {
      name: "Premium Trout Fishing Rod",
      price: 49.99,
      rating: 4.5,
      material: "Carbon Fiber",
      action: "Light",
      weight: "95g - 130g",
      image: "/placeholder.svg?height=100&width=100&text=Trout+Rod",
    },
    {
      name: "Basic Panfish Rod",
      price: 19.99,
      rating: 4.0,
      material: "Fiberglass/Carbon",
      action: "Medium-Light",
      weight: "110g - 140g",
      image: "/placeholder.svg?height=100&width=100&text=Basic+Rod",
    },
  ]

  // Reviews data
  const reviews = [
    {
      id: 1,
      user: "FishingPro",
      date: "2025-03-15",
      rating: 5,
      text: "This is the best ultralight rod I've ever used! Perfect for panfish and small trout. The sensitivity is amazing and you can feel even the lightest bites. Highly recommended!",
      images: ["/placeholder.svg?height=100&width=100&text=Review+Image+1"],
      helpful: 24,
      verified: true,
      country: "US",
      length: "2.1m",
      color: "Black",
    },
    {
      id: 2,
      user: "CrappieKing",
      date: "2025-03-10",
      rating: 5,
      text: "Great rod for the price. I've caught dozens of crappie with this and it handles them perfectly. The ultralight action makes fishing so much fun even with smaller fish.",
      helpful: 18,
      verified: true,
      country: "CA",
      length: "1.8m",
      color: "Blue",
    },
    {
      id: 3,
      user: "TroutHunter",
      date: "2025-03-05",
      rating: 4,
      text: "Very good rod for small streams. I got the 1.8m version and it's perfect for tight spots. Took away one star because the reel seat could be better quality, but overall great value.",
      images: [
        "/placeholder.svg?height=100&width=100&text=Review+Image+2",
        "/placeholder.svg?height=100&width=100&text=Review+Image+3",
      ],
      helpful: 15,
      verified: true,
      country: "UK",
      length: "1.8m",
      color: "Black",
    },
    {
      id: 4,
      user: "StreamAngler",
      date: "2025-02-28",
      rating: 5,
      text: "Absolutely love this rod! I've been using it for small creek fishing and it's perfect. The sensitivity is incredible and it has just the right amount of backbone for small to medium-sized fish.",
      helpful: 12,
      verified: true,
      country: "US",
      length: "2.1m",
      color: "Green",
    },
    {
      id: 5,
      user: "FlyFisher22",
      date: "2025-02-20",
      rating: 3,
      text: "It's an okay rod for the price. I've had better ultralights but they cost twice as much. The guides are good quality but the handle could be more comfortable for long fishing sessions.",
      helpful: 8,
      verified: true,
      country: "AU",
      length: "2.4m",
      color: "Black",
    },
  ]

  // Questions data
  const questions = [
    {
      id: 1,
      user: "NewAngler",
      date: "2025-03-18",
      question: "Is this rod suitable for beginners?",
      answer:
        "Yes, this ultralight rod is perfect for beginners. It's sensitive enough to feel bites easily and has a forgiving action that makes it easier to learn proper techniques.",
      helpful: 15,
    },
    {
      id: 2,
      user: "GearCollector",
      date: "2025-03-12",
      question: "What reel size would you recommend for this rod?",
      answer:
        "For this ultralight rod, a 1000 or 2000 size spinning reel would be ideal. Anything larger would be too heavy and unbalance the rod.",
      helpful: 12,
    },
    {
      id: 3,
      user: "LakeFisher",
      date: "2025-03-05",
      question: "Can this rod handle larger fish like bass?",
      answer:
        "While this rod is primarily designed for panfish and small trout, it can handle smaller bass (up to 2-3 pounds) with proper technique. However, for consistently targeting bass, we'd recommend a medium or medium-light power rod instead.",
      helpful: 9,
    },
    {
      id: 4,
      user: "TravelAngler",
      date: "2025-02-25",
      question: "Does this rod break down for travel? What's the packed length?",
      answer:
        "Yes, this is a 2-piece rod that breaks down for easy transport. The packed length varies by model: 1.8m rod packs to 95cm, 2.1m to 110cm, 2.4m to 125cm, and 2.7m to 140cm.",
      helpful: 7,
    },
  ]

  // Related products
  const relatedProducts = [
    {
      id: 1,
      name: "Ultralight Spinning Reel 1000 Size",
      price: 24.99,
      originalPrice: 39.99,
      image: "/placeholder.svg?height=200&width=200&text=Spinning+Reel",
      rating: 4.7,
      reviews: 128,
      discount: 38,
      tag: "Best Seller",
    },
    {
      id: 2,
      name: "Premium Fishing Line 4lb Test 300m",
      price: 8.99,
      image: "/placeholder.svg?height=200&width=200&text=Fishing+Line",
      rating: 4.8,
      reviews: 256,
      discount: 31,
      tag: "Hot Deal",
    },
    {
      id: 3,
      name: "Ultralight Tackle Box Kit",
      price: 19.99,
      originalPrice: 29.99,
      image: "/placeholder.svg?height=200&width=200&text=Tackle+Box",
      rating: 4.5,
      reviews: 87,
      discount: 33,
      tag: "Popular",
    },
    {
      id: 4,
      name: "Fishing Net for Panfish",
      price: 12.99,
      originalPrice: 16.99,
      image: "/placeholder.svg?height=200&width=200&text=Fishing+Net",
      rating: 4.6,
      reviews: 64,
      discount: 24,
      tag: "",
    },
    {
      id: 5,
      name: "Ultralight Lure Set for Panfish",
      price: 14.99,
      originalPrice: 22.99,
      image: "/placeholder.svg?height=200&width=200&text=Lure+Set",
      rating: 4.4,
      reviews: 112,
      discount: 35,
      tag: "Top Rated",
    },
    {
      id: 6,
      name: "Fishing Vest with Multiple Pockets",
      price: 29.99,
      originalPrice: 39.99,
      image: "/placeholder.svg?height=200&width=200&text=Fishing+Vest",
      rating: 4.3,
      reviews: 76,
      discount: 25,
      tag: "",
    },
  ]

  // Payment methods
  const paymentMethods = [
    { name: "Credit Card", icon: <CreditCard size={20} /> },
    {
      name: "PayPal",
      icon: <Image src="/placeholder.svg?height=20&width=20&text=PayPal" width={20} height={20} alt="PayPal" />,
    },
    {
      name: "Apple Pay",
      icon: <Image src="/placeholder.svg?height=20&width=20&text=Apple" width={20} height={20} alt="Apple Pay" />,
    },
    {
      name: "Google Pay",
      icon: <Image src="/placeholder.svg?height=20&width=20&text=Google" width={20} height={20} alt="Google Pay" />,
    },
  ]

  // Deal countdown timer
  const [timeLeft, setTimeLeft] = useState({
    hours: 4,
    minutes: 32,
    seconds: 15,
  })

  // Update countdown timer
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev.seconds > 0) {
          return { ...prev, seconds: prev.seconds - 1 }
        } else if (prev.minutes > 0) {
          return { ...prev, minutes: prev.minutes - 1, seconds: 59 }
        } else if (prev.hours > 0) {
          return { hours: prev.hours - 1, minutes: 59, seconds: 59 }
        }
        return prev
      })
    }, 1000)

    return () => clearInterval(timer)
  }, [])

  // 360 view rotation
  useEffect(() => {
    let rotationInterval: NodeJS.Timeout | null = null

    if (isRotating && show360View) {
      rotationInterval = setInterval(() => {
        setCurrent360Index((prev) => (prev + 1) % view360Images.length)
      }, 100)
    }

    return () => {
      if (rotationInterval) clearInterval(rotationInterval)
    }
  }, [isRotating, show360View, view360Images.length])

  // Calculate rating statistics
  const calculateRatingStats = () => {
    const total = reviews.length
    const fiveStars = reviews.filter((review) => review.rating === 5).length
    const fourStars = reviews.filter((review) => review.rating === 4).length
    const threeStars = reviews.filter((review) => review.rating === 3).length
    const twoStars = reviews.filter((review) => review.rating === 2).length
    const oneStars = reviews.filter((review) => review.rating === 1).length

    const averageRating = reviews.reduce((acc, review) => acc + review.rating, 0) / total

    return {
      average: averageRating.toFixed(1),
      fiveStar: { count: fiveStars, percentage: ((fiveStars / total) * 100).toFixed(0) },
      fourStar: { count: fourStars, percentage: ((fourStars / total) * 100).toFixed(0) },
      threeStar: { count: threeStars, percentage: ((threeStars / total) * 100).toFixed(0) },
      twoStar: { count: twoStars, percentage: ((twoStars / total) * 100).toFixed(0) },
      oneStar: { count: oneStars, percentage: ((oneStars / total) * 100).toFixed(0) },
    }
  }

  const ratingStats = calculateRatingStats()

  // Filter reviews based on selected filter
  const getFilteredReviews = () => {
    if (reviewFilter === "all") return reviews
    if (reviewFilter === "5star") return reviews.filter((review) => review.rating === 5)
    if (reviewFilter === "4star") return reviews.filter((review) => review.rating === 4)
    if (reviewFilter === "3star") return reviews.filter((review) => review.rating === 3)
    if (reviewFilter === "2star") return reviews.filter((review) => review.rating === 2)
    if (reviewFilter === "1star") return reviews.filter((review) => review.rating === 1)
    if (reviewFilter === "withPhotos") return reviews.filter((review) => review.images && review.images.length > 0)
    if (reviewFilter === "verified") return reviews.filter((review) => review.verified)
    return reviews
  }

  const filteredReviews = getFilteredReviews()

  // Handle quantity change
  const incrementQuantity = () => {
    setQuantity((prev) => prev + 1)
  }

  const decrementQuantity = () => {
    setQuantity((prev) => (prev > 1 ? prev - 1 : 1))
  }

  // Toggle wishlist
  const toggleWishlist = () => {
    setIsWishlisted(!isWishlisted)
  }

  // Add to cart
  const handleAddToCart = () => {
    addItem({
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
      quantity: quantity,
      color: selectedColor,
      length: selectedLength,
    })
    setAddedToCart(true)
    setTimeout(() => setAddedToCart(false), 2000)
  }

  // Buy now
  const handleBuyNow = () => {
    handleAddToCart()
    // Navigate to checkout
    // router.push('/checkout')
  }

  // Toggle share options
  const toggleShareOptions = () => {
    setShowShareOptions(!showShareOptions)
  }

  // Toggle section expansion
  const toggleSection = (section) => {
    setExpandedSection(expandedSection === section ? "" : section)
  }

  // Scroll to section
  const scrollToSection = (sectionRef) => {
    sectionRef.current?.scrollIntoView({ behavior: "smooth" })
    if (sectionRef === descriptionRef) setActiveTab("description")
    if (sectionRef === specificationsRef) setActiveTab("specifications")
    if (sectionRef === reviewsRef) setActiveTab("reviews")
    if (sectionRef === questionsRef) setActiveTab("questions")
  }

  // Scroll to top
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  // Handle zoom functionality
  const handleMouseMove = (e) => {
    if (!imageRef.current || !showZoom) return

    const { left, top, width, height } = imageRef.current.getBoundingClientRect()
    const x = ((e.clientX - left) / width) * 100
    const y = ((e.clientY - top) / height) * 100

    setZoomPosition({ x, y })
  }

  // Handle price drop alert
  const handlePriceDropAlert = (e) => {
    e.preventDefault()
    // Here you would typically save the email to your backend
    alert(`You'll be notified at ${emailForPriceDrop} when the price drops!`)
    setShowPriceDropAlert(false)
  }

  // Handle scroll events
  useEffect(() => {
    const handleScroll = () => {
      setShowScrollToTop(window.scrollY > 500)
      setShowMobileCartBar(window.scrollY > 300)
    }

    window.addEventListener("scroll", handleScroll)
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  // Update active tab based on scroll position
  useEffect(() => {
    if (productDescriptionInView) setActiveTab("description")
    else if (productSpecsInView) setActiveTab("specifications")
    else if (productReviewsInView) setActiveTab("reviews")
    else if (productQuestionsInView) setActiveTab("questions")
  }, [productDescriptionInView, productSpecsInView, productReviewsInView, productQuestionsInView])

  // Check if mobile
  const isMobile = useMediaQuery("(max-width: 768px)")

  return (
    <div className={`flex flex-col min-h-screen bg-gray-50 font-sans ${darkMode ? "dark" : ""}`}>
      {/* Navbar */}
      <WalmartNavbar />

      <main className="flex-grow dark:bg-gray-900">
        <div className="container mx-auto px-4 py-4">
          {/* Breadcrumbs */}
          <nav className="flex items-center text-sm mb-4 text-gray-500 dark:text-gray-400">
            <Link href="/" className="hover:text-red-600 dark:hover:text-red-400">
              Home
            </Link>
            <ChevronRight size={14} className="mx-2" />
            <Link href="/catalog" className="hover:text-red-600 dark:hover:text-red-400">
              Fishing
            </Link>
            <ChevronRight size={14} className="mx-2" />
            <Link href="/catalog" className="hover:text-red-600 dark:hover:text-red-400">
              Fishing Rods
            </Link>
            <ChevronRight size={14} className="mx-2" />
            <span className="text-gray-700 dark:text-gray-300">Ultra Light Crappie Panfish Pole</span>
          </nav>

          {/* Product Gallery and Info */}
          <div className="flex flex-col lg:flex-row lg:space-x-8 mb-8">
            {/* Product Gallery */}
            <div className="lg:w-3/5 mb-6 lg:mb-0">
              <div className="sticky top-24">
                {/* Main Image Container */}
                <div
                  className="relative h-[300px] sm:h-[400px] md:h-[500px] bg-white dark:bg-gray-800 rounded-lg overflow-hidden mb-4 cursor-zoom-in shadow-sm"
                  ref={imageRef}
                  onMouseMove={handleMouseMove}
                  onMouseEnter={() => setShowZoom(true)}
                  onMouseLeave={() => setShowZoom(false)}
                >
                  {/* 360 View */}
                  {show360View ? (
                    <div className="relative h-full w-full">
                      <Image
                        src={view360Images[current360Index] || "/placeholder.svg"}
                        alt="360 degree view"
                        fill
                        className="object-contain"
                        priority
                      />
                      <div className="absolute bottom-4 left-0 right-0 flex justify-center">
                        <div className="bg-black bg-opacity-70 text-white px-4 py-2 rounded-full flex items-center space-x-2">
                          <button
                            className={`px-3 py-1 rounded-full ${isRotating ? "bg-red-600" : "bg-gray-700"}`}
                            onClick={() => setIsRotating(!isRotating)}
                          >
                            {isRotating ? "Stop" : "Rotate"}
                          </button>
                          <input
                            type="range"
                            min="0"
                            max={view360Images.length - 1}
                            value={current360Index}
                            onChange={(e) => setCurrent360Index(Number.parseInt(e.target.value))}
                            className="w-32"
                          />
                        </div>
                      </div>
                    </div>
                  ) : showVideoDemo ? (
                    <div className="relative h-full w-full flex items-center justify-center bg-black">
                      <div className="text-white text-center">
                        <Video className="mx-auto mb-2" size={48} />
                        <p>Video Demo Would Play Here</p>
                      </div>
                    </div>
                  ) : showARView ? (
                    <div className="relative h-full w-full flex items-center justify-center bg-gradient-to-b from-blue-900 to-purple-900">
                      <div className="text-white text-center">
                        <Smartphone className="mx-auto mb-2" size={48} />
                        <p>AR View Would Display Here</p>
                        <p className="text-sm mt-2">Point your camera at your fishing spot</p>
                      </div>
                    </div>
                  ) : (
                    <>
                      <Image
                        src={productImages[selectedThumbnail] || "/placeholder.svg"}
                        alt="Ultra Light Crappie Panfish Pole"
                        fill
                        className="object-contain transition-transform duration-200 hover:scale-105"
                        priority
                      />
                      {showZoom && (
                        <div
                          className="absolute inset-0 bg-no-repeat pointer-events-none"
                          style={{
                            backgroundImage: `url(${productImages[selectedThumbnail]})`,
                            backgroundPosition: `${zoomPosition.x}% ${zoomPosition.y}%`,
                            backgroundSize: "200%",
                          }}
                        />
                      )}
                    </>
                  )}
                </div>

                {/* Image Controls */}
                <div className="flex space-x-2 mb-4">
                  <button
                    onClick={() => {
                      setShow360View(true)
                      setShowVideoDemo(false)
                      setShowARView(false)
                    }}
                    className={`flex items-center justify-center p-2 rounded-md border ${show360View ? "border-red-600 bg-red-50 text-red-600 dark:bg-red-900 dark:border-red-500" : "border-gray-300 hover:border-red-600 dark:border-gray-700 dark:hover:border-red-500"}`}
                  >
                    <Rotate3D size={20} className="mr-1" />
                    <span className="text-xs font-medium">360° View</span>
                  </button>
                  <button
                    onClick={() => {
                      setShowVideoDemo(true)
                      setShow360View(false)
                      setShowARView(false)
                    }}
                    className={`flex items-center justify-center p-2 rounded-md border ${showVideoDemo ? "border-red-600 bg-red-50 text-red-600 dark:bg-red-900 dark:border-red-500" : "border-gray-300 hover:border-red-600 dark:border-gray-700 dark:hover:border-red-500"}`}
                  >
                    <Video size={20} className="mr-1" />
                    <span className="text-xs font-medium">Video Demo</span>
                  </button>
                  <button
                    onClick={() => {
                      setShowARView(true)
                      setShow360View(false)
                      setShowVideoDemo(false)
                    }}
                    className={`flex items-center justify-center p-2 rounded-md border ${showARView ? "border-red-600 bg-red-50 text-red-600 dark:bg-red-900 dark:border-red-500" : "border-gray-300 hover:border-red-600 dark:border-gray-700 dark:hover:border-red-500"}`}
                  >
                    <Smartphone size={20} className="mr-1" />
                    <span className="text-xs font-medium">AR View</span>
                  </button>
                </div>

                {/* Thumbnails */}
                <div className="flex space-x-2 overflow-x-auto pb-2">
                  {productImages.map((image, index) => (
                    <button
                      key={index}
                      className={`flex-shrink-0 w-16 h-16 border-2 rounded-md overflow-hidden ${
                        selectedThumbnail === index && !show360View && !showVideoDemo && !showARView
                          ? "border-red-600 dark:border-red-500"
                          : "border-gray-200 dark:border-gray-700"
                      }`}
                      onClick={() => {
                        setSelectedThumbnail(index)
                        setShow360View(false)
                        setShowVideoDemo(false)
                        setShowARView(false)
                      }}
                    >
                      <div className="relative w-full h-full">
                        <Image
                          src={image || "/placeholder.svg"}
                          alt={`Thumbnail ${index + 1}`}
                          fill
                          className="object-cover"
                        />
                      </div>
                    </button>
                  ))}
                </div>

                {/* Social Sharing */}
                <div className="flex items-center justify-between mt-4">
                  <div className="flex items-center space-x-2">
                    <button
                      className={`p-2 rounded-full ${
                        isWishlisted
                          ? "bg-red-50 text-red-600 dark:bg-red-900"
                          : "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400"
                      }`}
                      onClick={toggleWishlist}
                      aria-label="Add to wishlist"
                    >
                      <Heart size={20} className={isWishlisted ? "fill-red-600 text-red-600" : ""} />
                    </button>
                    <div className="relative">
                      <button
                        className="p-2 rounded-full bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400"
                        onClick={toggleShareOptions}
                        aria-label="Share"
                      >
                        <Share2 size={20} />
                      </button>
                      {showShareOptions && (
                        <div className="absolute left-0 bottom-full mb-2 w-48 bg-white dark:bg-gray-800 rounded-md shadow-lg z-10 border border-gray-200 dark:border-gray-700">
                          <div className="py-1">
                            <button className="w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700">
                              Copy Link
                            </button>
                            <button className="w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700">
                              Share on Facebook
                            </button>
                            <button className="w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700">
                              Share on Twitter
                            </button>
                            <button className="w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700">
                              Share on WhatsApp
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                    <button
                      className="p-2 rounded-full bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400"
                      onClick={() => setShowCompareProducts(!showCompareProducts)}
                      aria-label="Compare"
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="20"
                        height="20"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M16 3h5v5"></path>
                        <path d="M8 3H3v5"></path>
                        <path d="M21 3l-7 7"></path>
                        <path d="M3 3l7 7"></path>
                        <path d="M16 21h5v-5"></path>
                        <path d="M8 21H3v-5"></path>
                        <path d="M3 21l7-7"></path>
                        <path d="M21 21l-7-7"></path>
                      </svg>
                    </button>
                  </div>
                  <div>
                    <button
                      onClick={() => setDarkMode(!darkMode)}
                      className="p-2 rounded-full bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400"
                    >
                      {darkMode ? (
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="20"
                          height="20"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <circle cx="12" cy="12" r="5" />
                          <line x1="12" y1="1" x2="12" y2="3" />
                          <line x1="12" y1="21" x2="12" y2="23" />
                          <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
                          <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
                          <line x1="1" y1="12" x2="3" y2="12" />
                          <line x1="21" y1="12" x2="23" y2="12" />
                          <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
                          <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
                        </svg>
                      ) : (
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="20"
                          height="20"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
                        </svg>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Product Info */}
            <div className="lg:w-2/5" ref={productInfoRef}>
              {/* Product Title */}
              <h1 className="text-xl md:text-2xl font-medium text-gray-900 dark:text-white mb-2">
                Ultra Light Crappie Panfish Pole with Tapered Handle Carbon Fishing UL Casting Rod Ultralight Spinning
                Rods
              </h1>

              {/* Brand and Model */}
              <div className="flex items-center mb-3">
                <span className="text-sm text-gray-600 dark:text-gray-400">Brand: </span>
                <Link href="#" className="ml-1 text-sm font-medium text-red-600 dark:text-red-400 hover:underline">
                  ProFisher
                </Link>
                <span className="mx-2 text-gray-400">|</span>
                <span className="text-sm text-gray-600 dark:text-gray-400">Model: </span>
                <span className="ml-1 text-sm font-medium text-gray-700 dark:text-gray-300">UL-Crappie-X3</span>
              </div>

              {/* Flash Sale Badge */}
              <div className="flex items-center space-x-2 mb-3">
                <div className="inline-block bg-red-600 text-white text-xs font-bold px-2 py-1 rounded">Flash Sale</div>
                <div className="inline-block bg-green-600 text-white text-xs font-bold px-2 py-1 rounded">
                  Free Shipping
                </div>
                <div className="inline-block bg-blue-600 text-white text-xs font-bold px-2 py-1 rounded">Top Rated</div>
              </div>

              {/* Price */}
              <div className="flex items-baseline mb-2">
                <div className="text-3xl font-bold text-red-600 dark:text-red-500">$29.99</div>
                <div className="text-lg text-gray-500 dark:text-gray-400 line-through ml-2">$59.99</div>
                <div className="ml-2 px-2 py-0.5 bg-red-100 dark:bg-red-900 text-red-600 dark:text-red-400 text-sm font-medium rounded">
                  50% OFF
                </div>
              </div>

              {/* Countdown Timer */}
              <div className="flex items-center mb-4 bg-red-50 dark:bg-red-900/30 p-3 rounded-md">
                <Clock size={18} className="text-red-600 dark:text-red-400 mr-2" />
                <div className="text-sm">
                  <span className="font-medium text-red-600 dark:text-red-400">Limited time offer ends in: </span>
                  <span className="font-bold text-red-600 dark:text-red-400">
                    {String(timeLeft.hours).padStart(2, "0")}:{String(timeLeft.minutes).padStart(2, "0")}:
                    {String(timeLeft.seconds).padStart(2, "0")}
                  </span>
                </div>
              </div>

              {/* Rating */}
              <div className="flex items-center mb-4">
                <div className="flex">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      size={18}
                      className={
                        star <= Math.round(ratingStats.average)
                          ? "text-yellow-400 fill-yellow-400"
                          : "text-gray-300 dark:text-gray-600"
                      }
                    />
                  ))}
                </div>
                <span className="ml-1 text-sm text-gray-600 dark:text-gray-400">{ratingStats.average}</span>
                <span className="mx-2 text-gray-300 dark:text-gray-600">|</span>
                <Link
                  href="#reviews"
                  className="text-sm text-gray-600 dark:text-gray-400 hover:text-red-600 dark:hover:text-red-400"
                >
                  {reviews.length} reviews
                </Link>
                <span className="mx-2 text-gray-300 dark:text-gray-600">|</span>
                <span className="text-sm text-gray-600 dark:text-gray-400">1.2K+ sold</span>
              </div>

              {/* Shipping Info */}
              <div className="flex items-center mb-4 bg-blue-50 dark:bg-blue-900/30 p-3 rounded-md">
                <Truck size={18} className="text-blue-600 dark:text-blue-400 mr-2" />
                <div>
                  <p className="text-sm font-medium text-blue-600 dark:text-blue-400">Free Shipping</p>
                  <p className="text-xs text-gray-600 dark:text-gray-400">Delivery by Apr 10-15</p>
                </div>
                <button
                  className="ml-auto text-xs text-blue-600 dark:text-blue-400 underline"
                  onClick={() => setShowShippingCalculator(!showShippingCalculator)}
                >
                  Calculate
                </button>
              </div>

              {/* Shipping Calculator */}
              {showShippingCalculator && (
                <div className="mb-4 p-3 border border-gray-200 dark:border-gray-700 rounded-md bg-white dark:bg-gray-800">
                  <h4 className="text-sm font-medium mb-2 text-gray-900 dark:text-white">Shipping Calculator</h4>
                  <div className="flex mb-2">
                    <input
                      type="text"
                      placeholder="Enter ZIP code"
                      className="flex-1 p-2 text-sm border border-gray-300 dark:border-gray-600 rounded-l-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                    />
                    <button className="bg-red-600 hover:bg-red-700 text-white px-3 py-2 text-sm rounded-r-md">
                      Check
                    </button>
                  </div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">
                    Free standard shipping on orders over $35
                  </div>
                </div>
              )}

              {/* Stock Level */}
              <div className="mb-4">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    Available Stock: <span className="text-green-600 dark:text-green-400">{stockLevel} items</span>
                  </span>
                  <span className="text-xs text-gray-500 dark:text-gray-400">
                    {stockLevel < 20 ? "Low stock, order soon!" : "In stock, ready to ship"}
                  </span>
                </div>
                <div className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full ${
                      stockLevel < 20 ? "bg-red-600" : stockLevel < 50 ? "bg-yellow-500" : "bg-green-600"
                    }`}
                    style={{ width: `${(stockLevel / 100) * 100}%` }}
                  ></div>
                </div>
              </div>

              {/* Color Selection */}
              <div className="mb-4">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Color: {selectedColor}</p>
                </div>
                <div className="flex space-x-3">
                  {colors.map((color) => (
                    <button
                      key={color.name}
                      className={`w-10 h-10 rounded-full border-2 ${
                        selectedColor === color.name
                          ? "border-red-600 dark:border-red-500"
                          : "border-gray-200 dark:border-gray-700"
                      }`}
                      style={{ backgroundColor: color.hex }}
                      onClick={() => setSelectedColor(color.name)}
                      aria-label={`Select ${color.name} color`}
                    ></button>
                  ))}
                </div>
              </div>

              {/* Length Selection */}
              <div className="mb-6">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Length: {selectedLength}</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {lengths.map((length) => (
                    <button
                      key={length}
                      className={`px-4 py-2 rounded-md border ${
                        selectedLength === length
                          ? "border-red-600 bg-red-50 text-red-600 dark:border-red-500 dark:bg-red-900/30 dark:text-red-400"
                          : "border-gray-200 text-gray-700 dark:border-gray-700 dark:text-gray-300"
                      }`}
                      onClick={() => setSelectedLength(length)}
                    >
                      {length}
                    </button>
                  ))}
                </div>
              </div>

              {/* Quantity */}
              <div className="flex items-center mb-6">
                <span className="text-sm font-medium mr-4 text-gray-700 dark:text-gray-300">Quantity:</span>
                <div className="flex items-center border border-gray-300 dark:border-gray-700 rounded-md shadow-sm">
                  <button
                    className="px-3 py-1 text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
                    onClick={decrementQuantity}
                    disabled={quantity <= 1}
                  >
                    <Minus size={16} />
                  </button>
                  <span className="px-4 py-1 border-x border-gray-300 dark:border-gray-700 text-gray-700 dark:text-gray-300">
                    {quantity}
                  </span>
                  <button
                    className="px-3 py-1 text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
                    onClick={incrementQuantity}
                    disabled={quantity >= product.quantity}
                  >
                    <Plus size={16} />
                  </button>
                </div>
                <span className="ml-4 text-sm text-gray-500 dark:text-gray-400">
                  <span className="font-medium text-green-600 dark:text-green-400">In stock</span> ({stockLevel}{" "}
                  available)
                </span>
              </div>

              {/* Loyalty Points */}
              <div className="mb-4 bg-yellow-50 dark:bg-yellow-900/30 p-3 rounded-md flex items-start">
                <Award size={18} className="text-yellow-600 dark:text-yellow-400 mr-2 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-sm font-medium text-yellow-600 dark:text-yellow-400">
                    Earn {loyaltyPoints} loyalty points with this purchase
                  </p>
                  <button
                    className="text-xs text-yellow-600 dark:text-yellow-400 underline"
                    onClick={() => setShowLoyaltyInfo(!showLoyaltyInfo)}
                  >
                    Learn more
                  </button>

                  {showLoyaltyInfo && (
                    <div className="mt-2 text-xs text-gray-600 dark:text-gray-400 bg-white dark:bg-gray-800 p-2 rounded border border-gray-200 dark:border-gray-700">
                      <p>
                        Loyalty points can be redeemed for discounts on future purchases. Every 100 points equals $1 in
                        store credit.
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Price Drop Alert */}
              <div className="mb-6">
                <button
                  className="text-sm text-red-600 dark:text-red-400 hover:underline flex items-center"
                  onClick={() => setShowPriceDropAlert(!showPriceDropAlert)}
                >
                  <AlertCircle size={16} className="mr-1" />
                  Get price drop alerts
                </button>

                {showPriceDropAlert && (
                  <div className="mt-2 p-3 border border-gray-200 dark:border-gray-700 rounded-md bg-white dark:bg-gray-800">
                    <h4 className="text-sm font-medium mb-2 text-gray-900 dark:text-white">Price Drop Alert</h4>
                    <form onSubmit={handlePriceDropAlert}>
                      <div className="flex mb-2">
                        <input
                          type="email"
                          placeholder="Your email"
                          value={emailForPriceDrop}
                          onChange={(e) => setEmailForPriceDrop(e.target.value)}
                          className="flex-1 p-2 text-sm border border-gray-300 dark:border-gray-600 rounded-l-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                          required
                        />
                        <button
                          type="submit"
                          className="bg-red-600 hover:bg-red-700 text-white px-3 py-2 text-sm rounded-r-md"
                        >
                          Notify Me
                        </button>
                      </div>
                      <div className="text-xs text-gray-500 dark:text-gray-400">
                        We'll email you when the price drops. You can unsubscribe at any time.
                      </div>
                    </form>
                  </div>
                )}
              </div>

              {/* Gift Options */}
              <div className="mb-6">
                <button
                  className="text-sm text-red-600 dark:text-red-400 hover:underline flex items-center"
                  onClick={() => setShowGiftOptions(!showGiftOptions)}
                >
                  <Gift size={16} className="mr-1" />
                  Gift options available
                </button>

                {showGiftOptions && (
                  <div className="mt-2 p-3 border border-gray-200 dark:border-gray-700 rounded-md bg-white dark:bg-gray-800">
                    <h4 className="text-sm font-medium mb-2 text-gray-900 dark:text-white">Gift Options</h4>
                    <div className="space-y-2">
                      <div className="flex items-center">
                        <input type="checkbox" id="gift-wrap" className="mr-2" />
                        <label htmlFor="gift-wrap" className="text-sm text-gray-700 dark:text-gray-300">
                          Add gift wrap (+$3.99)
                        </label>
                      </div>
                      <div className="flex items-center">
                        <input type="checkbox" id="gift-message" className="mr-2" />
                        <label htmlFor="gift-message" className="text-sm text-gray-700 dark:text-gray-300">
                          Add gift message
                        </label>
                      </div>
                      <textarea
                        placeholder="Your gift message (optional)"
                        className="w-full p-2 text-sm border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                        rows={3}
                      ></textarea>
                    </div>
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex space-x-4 mb-6">
                <button
                  className={`flex-1 py-3 px-4 rounded-full font-medium text-white ${
                    addedToCart
                      ? "bg-green-600 dark:bg-green-700"
                      : "bg-red-600 hover:bg-red-700 dark:bg-red-700 dark:hover:bg-red-800"
                  } transition-colors duration-200 flex items-center justify-center`}
                  onClick={handleAddToCart}
                >
                  {addedToCart ? (
                    <>
                      <Check size={18} className="mr-2" />
                      Added to Cart
                    </>
                  ) : (
                    <>
                      <ShoppingCart size={18} className="mr-2" />
                      Add to Cart
                    </>
                  )}
                </button>
                <button
                  className="flex-1 py-3 px-4 rounded-full font-medium text-white bg-blue-600 hover:bg-blue-700 dark:bg-blue-700 dark:hover:bg-blue-800 transition-colors duration-200 flex items-center justify-center"
                  onClick={handleBuyNow}
                >
                  <Zap size={18} className="mr-2" />
                  Buy Now
                </button>
              </div>

              {/* Bundle Suggestions */}
              <div className="mb-6">
                <button
                  className="flex items-center justify-between w-full p-3 border border-gray-200 dark:border-gray-700 rounded-md bg-white dark:bg-gray-800 text-left"
                  onClick={() => setShowBundleSuggestions(!showBundleSuggestions)}
                >
                  <div className="flex items-center">
                    <Package size={18} className="text-red-600 dark:text-red-400 mr-2" />
                    <span className="text-sm font-medium text-gray-900 dark:text-white">
                      Frequently bought together
                    </span>
                  </div>
                  <ChevronDown
                    size={18}
                    className={`text-gray-500 transition-transform ${showBundleSuggestions ? "rotate-180" : ""}`}
                  />
                </button>

                {showBundleSuggestions && (
                  <div className="mt-2 p-3 border border-gray-200 dark:border-gray-700 rounded-md bg-white dark:bg-gray-800">
                    {bundleSuggestions.map((bundle, index) => (
                      <div
                        key={bundle.id}
                        className={`${index > 0 ? "mt-4 pt-4 border-t border-gray-200 dark:border-gray-700" : ""}`}
                      >
                        <h4 className="text-sm font-medium mb-2 text-gray-900 dark:text-white">{bundle.name}</h4>
                        <div className="space-y-2">
                          {bundle.items.map((item, idx) => (
                            <div key={idx} className="flex items-center">
                              <input type="checkbox" checked={item.included} readOnly className="mr-2" />
                              <span className="text-sm text-gray-700 dark:text-gray-300 flex-1">{item.name}</span>
                              <span className="text-sm font-medium text-gray-900 dark:text-white">
                                ${item.price.toFixed(2)}
                              </span>
                            </div>
                          ))}
                        </div>
                        <div className="mt-3 flex items-center justify-between">
                          <div>
                            <div className="text-sm text-gray-500 dark:text-gray-400 line-through">
                              ${bundle.totalRegular.toFixed(2)}
                            </div>
                            <div className="text-sm font-medium text-gray-900 dark:text-white">
                              Bundle price: ${bundle.totalDiscounted.toFixed(2)}
                            </div>
                            <div className="text-xs text-green-600 dark:text-green-400">
                              Save ${(bundle.totalRegular - bundle.totalDiscounted).toFixed(2)} ({bundle.discount}%)
                            </div>
                          </div>
                          <button className="px-3 py-1 bg-red-600 hover:bg-red-700 text-white text-sm rounded-full">
                            Add Bundle
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Payment Methods */}
              <div className="mb-6">
                <p className="text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">Accepted Payment Methods:</p>
                <div className="flex flex-wrap gap-2">
                  {paymentMethods.map((method, index) => (
                    <div
                      key={index}
                      className="flex items-center bg-gray-50 dark:bg-gray-800 px-2 py-1 rounded border border-gray-200 dark:border-gray-700 shadow-sm"
                    >
                      <span className="mr-1 text-gray-600 dark:text-gray-400">{method.icon}</span>
                      <span className="text-xs text-gray-700 dark:text-gray-300">{method.name}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Language and Currency */}
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center">
                  <Globe size={16} className="text-gray-500 dark:text-gray-400 mr-1" />
                  <select
                    value={selectedLanguage}
                    onChange={(e) => setSelectedLanguage(e.target.value)}
                    className="text-xs border-none bg-transparent text-gray-700 dark:text-gray-300 focus:ring-0"
                  >
                    <option value="English">English</option>
                    <option value="Spanish">Español</option>
                    <option value="French">Français</option>
                    <option value="German">Deutsch</option>
                  </select>
                </div>
                <div className="flex items-center">
                  <DollarSign size={16} className="text-gray-500 dark:text-gray-400 mr-1" />
                  <select
                    value={selectedCurrency}
                    onChange={(e) => setSelectedCurrency(e.target.value)}
                    className="text-xs border-none bg-transparent text-gray-700 dark:text-gray-300 focus:ring-0"
                  >
                    <option value="USD">USD ($)</option>
                    <option value="EUR">EUR (€)</option>
                    <option value="GBP">GBP (£)</option>
                    <option value="CAD">CAD ($)</option>
                  </select>
                </div>
              </div>

              {/* Buyer Protection */}
              <div className="flex items-start mb-6 bg-green-50 dark:bg-green-900/30 p-3 rounded-md">
                <Shield size={18} className="text-green-600 dark:text-green-400 mt-0.5 mr-2 flex-shrink-0" />
                <div>
                  <p className="text-sm font-medium text-green-600 dark:text-green-400">Buyer Protection</p>
                  <p className="text-xs text-gray-600 dark:text-gray-400">
                    Get full refund if the item is not as described or if it is not delivered
                  </p>
                </div>
              </div>

              {/* Live Chat Support */}
              <div className="mb-6">
                <button
                  className="w-full py-2 border border-gray-200 dark:border-gray-700 rounded-md bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 text-sm font-medium flex items-center justify-center hover:bg-gray-50 dark:hover:bg-gray-700"
                  onClick={() => setShowLiveChat(!showLiveChat)}
                >
                  <MessageCircle size={18} className="mr-2 text-red-600 dark:text-red-400" />
                  Chat with a Fishing Expert
                </button>

                {showLiveChat && (
                  <div className="fixed bottom-4 right-4 w-80 h-96 bg-white dark:bg-gray-800 rounded-lg shadow-xl border border-gray-200 dark:border-gray-700 z-50 flex flex-col">
                    <div className="bg-red-600 text-white p-3 rounded-t-lg flex items-center justify-between">
                      <h3 className="font-medium">Live Chat Support</h3>
                      <button onClick={() => setShowLiveChat(false)}>
                        <X size={18} />
                      </button>
                    </div>
                    <div className="flex-grow p-3 overflow-y-auto bg-gray-50 dark:bg-gray-900">
                      <div className="bg-blue-100 dark:bg-blue-900/50 p-2 rounded-lg mb-2 max-w-[80%]">
                        <p className="text-sm text-gray-800 dark:text-gray-200">
                          Hello! How can I help you with the Ultra Light Crappie Panfish Pole today?
                        </p>
                        <span className="text-xs text-gray-500 dark:text-gray-400">Support Agent • Just now</span>
                      </div>
                    </div>
                    <div className="p-3 border-t border-gray-200 dark:border-gray-700">
                      <div className="flex">
                        <input
                          type="text"
                          placeholder="Type your message..."
                          className="flex-grow p-2 text-sm border border-gray-300 dark:border-gray-600 rounded-l-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                        />
                        <button className="bg-red-600 hover:bg-red-700 text-white px-3 py-2 text-sm rounded-r-md">
                          Send
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Compare Products */}
              {showCompareProducts && (
                <div className="mb-6 p-3 border border-gray-200 dark:border-gray-700 rounded-md bg-white dark:bg-gray-800">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="text-sm font-medium text-gray-900 dark:text-white">Compare with similar products</h4>
                    <button onClick={() => setShowCompareProducts(false)} className="text-gray-500 dark:text-gray-400">
                      <X size={16} />
                    </button>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-gray-200 dark:border-gray-700">
                          <th className="py-2 text-left font-medium text-gray-500 dark:text-gray-400">Feature</th>
                          {compareProducts.map((product) => (
                            <th
                              key={product.name}
                              className="py-2 text-left font-medium text-gray-500 dark:text-gray-400 min-w-[120px]"
                            >
                              <div className="flex flex-col items-center">
                                <div className="w-16 h-16 relative mb-1">
                                  <Image
                                    src={product.image || "/placeholder.svg"}
                                    alt={product.name}
                                    fill
                                    className="object-contain"
                                  />
                                </div>
                                <span className="text-xs text-center line-clamp-2">{product.name}</span>
                              </div>
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        <tr className="border-b border-gray-200 dark:border-gray-700">
                          <td className="py-2 font-medium text-gray-700 dark:text-gray-300">Price</td>
                          {compareProducts.map((product) => (
                            <td key={`${product.name}-price`} className="py-2 text-center">
                              ${product.price.toFixed(2)}
                            </td>
                          ))}
                        </tr>
                        <tr className="border-b border-gray-200 dark:border-gray-700">
                          <td className="py-2 font-medium text-gray-700 dark:text-gray-300">Rating</td>
                          {compareProducts.map((product) => (
                            <td key={`${product.name}-rating`} className="py-2 text-center">
                              <div className="flex items-center justify-center">
                                <Star size={14} className="text-yellow-400 fill-yellow-400 mr-1" />
                                <span>{product.rating}</span>
                              </div>
                            </td>
                          ))}
                        </tr>
                        <tr className="border-b border-gray-200 dark:border-gray-700">
                          <td className="py-2 font-medium text-gray-700 dark:text-gray-300">Material</td>
                          {compareProducts.map((product) => (
                            <td key={`${product.name}-material`} className="py-2 text-center">
                              {product.material}
                            </td>
                          ))}
                        </tr>
                        <tr className="border-b border-gray-200 dark:border-gray-700">
                          <td className="py-2 font-medium text-gray-700 dark:text-gray-300">Action</td>
                          {compareProducts.map((product) => (
                            <td key={`${product.name}-action`} className="py-2 text-center">
                              {product.action}
                            </td>
                          ))}
                        </tr>
                        <tr>
                          <td className="py-2 font-medium text-gray-700 dark:text-gray-300">Weight</td>
                          {compareProducts.map((product) => (
                            <td key={`${product.name}-weight`} className="py-2 text-center">
                              {product.weight}
                            </td>
                          ))}
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="sticky top-[72px] z-40 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 mb-6">
            <div className="flex overflow-x-auto">
              <button
                className={`px-4 py-3 text-sm font-medium whitespace-nowrap ${
                  activeTab === "description"
                    ? "text-red-600 dark:text-red-400 border-b-2 border-red-600 dark:border-red-400"
                    : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200"
                }`}
                onClick={() => scrollToSection(descriptionRef)}
              >
                Description
              </button>
              <button
                className={`px-4 py-3 text-sm font-medium whitespace-nowrap ${
                  activeTab === "specifications"
                    ? "text-red-600 dark:text-red-400 border-b-2 border-red-600 dark:border-red-400"
                    : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200"
                }`}
                onClick={() => scrollToSection(specificationsRef)}
              >
                Specifications
              </button>
              <button
                className={`px-4 py-3 text-sm font-medium whitespace-nowrap ${
                  activeTab === "reviews"
                    ? "text-red-600 dark:text-red-400 border-b-2 border-red-600 dark:border-red-400"
                    : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200"
                }`}
                onClick={() => scrollToSection(reviewsRef)}
              >
                Reviews ({reviews.length})
              </button>
              <button
                className={`px-4 py-3 text-sm font-medium whitespace-nowrap ${
                  activeTab === "questions"
                    ? "text-red-600 dark:text-red-400 border-b-2 border-red-600 dark:border-red-400"
                    : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200"
                }`}
                onClick={() => scrollToSection(questionsRef)}
              >
                Q&A ({questions.length})
              </button>
            </div>
          </div>

          {/* Product Description */}
          <div className="mb-8" ref={descriptionRef}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-medium text-gray-900 dark:text-white">Product Description</h2>
              <button className="text-sm text-red-600 dark:text-red-400 hover:underline" onClick={() => window.print()}>
                Print
              </button>
            </div>
            <div className="bg-white dark:bg-gray-800 rounded-lg p-4 shadow-sm">
              <div className="prose max-w-none dark:prose-invert">
                <p className="mb-4 text-gray-700 dark:text-gray-300">
                  Introducing the Ultra Light Crappie Panfish Pole, the perfect companion for your light fishing
                  adventures. This premium carbon fiber rod is specifically designed for ultralight fishing, providing
                  exceptional sensitivity and control for targeting panfish, crappie, trout, and other small to
                  medium-sized fish.
                </p>
                <p className="mb-4 text-gray-700 dark:text-gray-300">
                  Crafted with high-quality carbon fiber material, this ultralight rod offers the perfect balance of
                  strength and flexibility. The tapered handle provides comfortable grip and precise control, while the
                  sensitive tip allows you to detect even the lightest bites.
                </p>
                <h3 className="text-lg font-medium mb-2 text-gray-900 dark:text-white">Key Features:</h3>
                <ul className="list-disc pl-5 mb-4 text-gray-700 dark:text-gray-300">
                  <li>Premium carbon fiber construction for lightweight performance and durability</li>
                  <li>Ultra-sensitive tip for detecting the lightest bites</li>
                  <li>Comfortable EVA foam and cork handle for extended fishing sessions</li>
                  <li>Stainless steel guides with ceramic inserts for smooth line flow</li>
                  <li>Perfect action for casting small lures and baits</li>
                  <li>Available in multiple lengths to suit different fishing environments</li>
                  <li>Ideal for freshwater fishing in lakes, ponds, rivers, and streams</li>
                  <li>Perfect for targeting crappie, panfish, trout, and other small to medium fish</li>
                </ul>

                <div className="my-6">
                  <div className="relative h-[300px] bg-white dark:bg-gray-700 rounded-lg overflow-hidden mb-4 shadow-sm">
                    <Image
                      src="/placeholder.svg?height=600&width=800&text=Fishing+Rod+In+Action"
                      alt="Fishing rod in action"
                      fill
                      className="object-contain"
                    />
                  </div>
                </div>

                <h3 className="text-lg font-medium mb-2 text-gray-900 dark:text-white">Specifications:</h3>
                <ul className="list-disc pl-5 mb-4 text-gray-700 dark:text-gray-300">
                  <li>Material: High-modulus carbon fiber</li>
                  <li>Action: Ultra Light</li>
                  <li>Available Lengths: 1.8m, 2.1m, 2.4m, 2.7m</li>
                  <li>Sections: 2-piece design for easy transport</li>
                  <li>Handle: EVA foam with cork accents</li>
                  <li>Guides: Stainless steel with ceramic inserts</li>
                  <li>Lure Weight: 1-5g</li>
                  <li>Line Weight: 2-6lb</li>
                </ul>

                <p className="mb-4 text-gray-700 dark:text-gray-300">
                  Whether you're a beginner or experienced angler, this ultralight rod will enhance your fishing
                  experience with its superior performance and quality construction. Perfect for those who appreciate
                  the thrill of light tackle fishing!
                </p>
              </div>
            </div>
          </div>

          {/* Product Specifications */}
          <div className="mb-8" ref={specificationsRef}>
            <h2 className="text-lg font-medium text-gray-900 dark:text-white mb-4">Specifications</h2>
            <div className="bg-white dark:bg-gray-800 rounded-lg p-4 shadow-sm">
              <table className="w-full">
                <tbody>
                  {specifications.map((spec, index) => (
                    <tr key={index} className={index % 2 === 0 ? "bg-gray-50 dark:bg-gray-700/50" : ""}>
                      <td className="py-2 px-4 font-medium text-gray-700 dark:text-gray-300 w-1/3">{spec.name}</td>
                      <td className="py-2 px-4 text-gray-600 dark:text-gray-400">{spec.value}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Reviews Section */}
          <div className="mb-8" ref={reviewsRef}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-medium text-gray-900 dark:text-white">Customer Reviews</h2>
              <button
                className="px-4 py-1.5 bg-red-600 hover:bg-red-700 text-white text-sm rounded-full"
                onClick={() => setShowReviewForm(!showReviewForm)}
              >
                Write a Review
              </button>
            </div>
            <div className="bg-white dark:bg-gray-800 rounded-lg p-4 shadow-sm">
              {/* Review Form */}
              {showReviewForm && (
                <div className="mb-6 p-4 border border-gray-200 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-900">
                  <h3 className="text-base font-medium mb-3 text-gray-900 dark:text-white">Write Your Review</h3>
                  <form>
                    <div className="mb-3">
                      <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">Rating</label>
                      <div className="flex">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            type="button"
                            className="text-gray-300 dark:text-gray-600 hover:text-yellow-400"
                          >
                            <Star size={24} className="hover:fill-yellow-400" />
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="mb-3">
                      <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">
                        Review Title
                      </label>
                      <input
                        type="text"
                        className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                        placeholder="Summarize your experience"
                      />
                    </div>
                    <div className="mb-3">
                      <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">Review</label>
                      <textarea
                        className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                        rows={4}
                        placeholder="Share your experience with this product"
                      ></textarea>
                    </div>
                    <div className="mb-4">
                      <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">
                        Add Photos (optional)
                      </label>
                      <div className="flex items-center">
                        <button
                          type="button"
                          className="p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 flex items-center"
                        >
                          <Camera size={18} className="mr-1" />
                          <span className="text-sm">Upload Photos</span>
                        </button>
                      </div>
                    </div>
                    <div className="flex space-x-2">
                      <button
                        type="submit"
                        className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-sm rounded-md"
                      >
                        Submit Review
                      </button>
                      <button
                        type="button"
                        className="px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 text-sm rounded-md"
                        onClick={() => setShowReviewForm(false)}
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {/* Rating Summary */}
              <div className="flex flex-col md:flex-row md:space-x-6 mb-6 pb-6 border-b border-gray-200 dark:border-gray-700">
                <div className="md:w-1/3 mb-4 md:mb-0">
                  <div className="text-center">
                    <div className="text-5xl font-bold text-gray-900 dark:text-white mb-2">{ratingStats.average}</div>
                    <div className="flex justify-center mb-2">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          size={20}
                          className={
                            star <= Math.round(ratingStats.average)
                              ? "text-yellow-400 fill-yellow-400"
                              : "text-gray-300 dark:text-gray-600"
                          }
                        />
                      ))}
                    </div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">{reviews.length} reviews</div>
                  </div>
                </div>
                <div className="md:w-2/3">
                  <div className="space-y-2">
                    <div className="flex items-center">
                      <span className="text-sm w-16 text-gray-700 dark:text-gray-300">5 stars</span>
                      <div className="flex-1 h-2 bg-gray-200 dark:bg-gray-700 rounded-full mx-2">
                        <div
                          className="h-full bg-yellow-400 rounded-full"
                          style={{ width: `${ratingStats.fiveStar.percentage}%` }}
                        ></div>
                      </div>
                      <span className="text-sm w-12 text-gray-700 dark:text-gray-300">
                        {ratingStats.fiveStar.percentage}%
                      </span>
                    </div>
                    <div className="flex items-center">
                      <span className="text-sm w-16 text-gray-700 dark:text-gray-300">4 stars</span>
                      <div className="flex-1 h-2 bg-gray-200 dark:bg-gray-700 rounded-full mx-2">
                        <div
                          className="h-full bg-yellow-400 rounded-full"
                          style={{ width: `${ratingStats.fourStar.percentage}%` }}
                        ></div>
                      </div>
                      <span className="text-sm w-12 text-gray-700 dark:text-gray-300">
                        {ratingStats.fourStar.percentage}%
                      </span>
                    </div>
                    <div className="flex items-center">
                      <span className="text-sm w-16 text-gray-700 dark:text-gray-300">3 stars</span>
                      <div className="flex-1 h-2 bg-gray-200 dark:bg-gray-700 rounded-full mx-2">
                        <div
                          className="h-full bg-yellow-400 rounded-full"
                          style={{ width: `${ratingStats.threeStar.percentage}%` }}
                        ></div>
                      </div>
                      <span className="text-sm w-12 text-gray-700 dark:text-gray-300">
                        {ratingStats.threeStar.percentage}%
                      </span>
                    </div>
                    <div className="flex items-center">
                      <span className="text-sm w-16 text-gray-700 dark:text-gray-300">2 stars</span>
                      <div className="flex-1 h-2 bg-gray-200 dark:bg-gray-700 rounded-full mx-2">
                        <div
                          className="h-full bg-yellow-400 rounded-full"
                          style={{ width: `${ratingStats.twoStar.percentage}%` }}
                        ></div>
                      </div>
                      <span className="text-sm w-12 text-gray-700 dark:text-gray-300">
                        {ratingStats.twoStar.percentage}%
                      </span>
                    </div>
                    <div className="flex items-center">
                      <span className="text-sm w-16 text-gray-700 dark:text-gray-300">1 star</span>
                      <div className="flex-1 h-2 bg-gray-200 dark:bg-gray-700 rounded-full mx-2">
                        <div
                          className="h-full bg-yellow-400 rounded-full"
                          style={{ width: `${ratingStats.oneStar.percentage}%` }}
                        ></div>
                      </div>
                      <span className="text-sm w-12 text-gray-700 dark:text-gray-300">
                        {ratingStats.oneStar.percentage}%
                      </span>
                    </div>
                  </div>

                  {/* Review Filters */}
                  <div className="mt-4">
                    <div className="text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">Filter Reviews:</div>
                    <div className="flex flex-wrap gap-2">
                      <button
                        className={`px-3 py-1 text-xs rounded-full ${
                          reviewFilter === "all"
                            ? "bg-red-600 text-white"
                            : "bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300"
                        }`}
                        onClick={() => setReviewFilter("all")}
                      >
                        All
                      </button>
                      <button
                        className={`px-3 py-1 text-xs rounded-full ${
                          reviewFilter === "5star"
                            ? "bg-red-600 text-white"
                            : "bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300"
                        }`}
                        onClick={() => setReviewFilter("5star")}
                      >
                        5 Stars
                      </button>
                      <button
                        className={`px-3 py-1 text-xs rounded-full ${
                          reviewFilter === "withPhotos"
                            ? "bg-red-600 text-white"
                            : "bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300"
                        }`}
                        onClick={() => setReviewFilter("withPhotos")}
                      >
                        With Photos
                      </button>
                      <button
                        className={`px-3 py-1 text-xs rounded-full ${
                          reviewFilter === "verified"
                            ? "bg-red-600 text-white"
                            : "bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300"
                        }`}
                        onClick={() => setReviewFilter("verified")}
                      >
                        Verified Purchases
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Reviews List */}
              <div className="space-y-6">
                {(showAllReviews ? filteredReviews : filteredReviews.slice(0, 3)).map((review) => (
                  <div key={review.id} className="pb-6 border-b border-gray-200 dark:border-gray-700 last:border-b-0">
                    <div className="flex items-center mb-2">
                      <div className="font-medium text-gray-900 dark:text-white">{review.user}</div>
                      {review.verified && (
                        <div className="ml-2 bg-green-100 dark:bg-green-900/50 text-green-700 dark:text-green-400 text-xs px-1.5 py-0.5 rounded-sm flex items-center">
                          <Check size={12} className="mr-0.5" />
                          Verified
                        </div>
                      )}
                      <span className="mx-2 text-gray-300 dark:text-gray-600">|</span>
                      <div className="text-sm text-gray-600 dark:text-gray-400">{review.date}</div>
                      {review.country && (
                        <>
                          <span className="mx-2 text-gray-300 dark:text-gray-600">|</span>
                          <div className="text-sm text-gray-600 dark:text-gray-400">{review.country}</div>
                        </>
                      )}
                    </div>
                    <div className="flex mb-2">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          size={16}
                          className={
                            star <= review.rating
                              ? "text-yellow-400 fill-yellow-400"
                              : "text-gray-300 dark:text-gray-600"
                          }
                        />
                      ))}
                    </div>
                    {(review.color || review.length) && (
                      <div className="flex items-center mb-2 text-xs text-gray-500 dark:text-gray-400">
                        <span>Purchased: </span>
                        {review.color && <span className="ml-1">{review.color}</span>}
                        {review.color && review.length && <span className="mx-1">•</span>}
                        {review.length && <span>{review.length}</span>}
                      </div>
                    )}
                    <p className="text-gray-700 dark:text-gray-300 mb-3">{review.text}</p>
                    {review.images && review.images.length > 0 && (
                      <div className="flex space-x-2 mb-3">
                        {review.images.map((image, index) => (
                          <div key={index} className="w-16 h-16 relative rounded overflow-hidden shadow-sm">
                            <Image
                              src={image || "/placeholder.svg"}
                              alt={`Review image ${index + 1}`}
                              fill
                              className="object-cover"
                            />
                          </div>
                        ))}
                      </div>
                    )}
                    <div className="flex items-center text-sm">
                      <button className="flex items-center text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300">
                        <ThumbsUp size={14} className="mr-1" />
                        <span>Helpful ({review.helpful})</span>
                      </button>
                      <span className="mx-2 text-gray-300 dark:text-gray-600">|</span>
                      <button className="text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300">
                        Report
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Show More Questions Button */}
              {questions.length > 2 && (
                <div className="mt-6 text-center">
                  <button
                    className="px-6 py-2 border border-red-600 dark:border-red-500 text-red-600 dark:text-red-400 rounded-full hover:bg-red-50 dark:hover:bg-red-900/30 font-medium shadow-sm"
                    onClick={() => setShowAllQuestions(!showAllQuestions)}
                  >
                    {showAllQuestions ? "Show Less" : `Show All ${questions.length} Questions`}
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Related Products */}
          <div className="mb-8">
            <h2 className="text-lg font-medium text-gray-900 dark:text-white mb-4">You May Also Like</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              {relatedProducts.map((product) => (
                <div key={product.id} className="bg-white dark:bg-gray-800 rounded-lg shadow-sm overflow-hidden">
                  <div className="relative h-40 sm:h-48">
                    <Image
                      src={product.image || "/placeholder.svg"}
                      alt="FishPro associate helping a customer"
                      fill
                      className="object-contain"
                    />
                    <div className="absolute top-2 right-2 bg-red-600 text-white text-xs font-bold px-2 py-1 rounded">
                      -{product.discount}%
                    </div>
                    {product.tag && (
                      <div className="absolute top-2 left-2 bg-blue-600 text-white text-xs font-bold px-2 py-1 rounded">
                        {product.tag}
                      </div>
                    )}
                  </div>
                  <div className="p-3">
                    <h3 className="text-sm font-medium text-gray-900 dark:text-white line-clamp-2 mb-1">
                      {product.name}
                    </h3>
                    <div className="flex items-baseline mb-1">
                      <div className="text-base font-bold text-red-600 dark:text-red-500">
                        ${product.price.toFixed(2)}
                      </div>
                      {product.originalPrice && (
                        <div className="text-xs text-gray-500 dark:text-gray-400 line-through ml-2">
                          ${product.originalPrice.toFixed(2)}
                        </div>
                      )}
                    </div>
                    <div className="flex items-center text-xs text-gray-600 dark:text-gray-400">
                      <div className="flex">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star
                            key={star}
                            size={12}
                            className={
                              star <= Math.round(product.rating)
                                ? "text-yellow-400 fill-yellow-400"
                                : "text-gray-300 dark:text-gray-600"
                            }
                          />
                        ))}
                      </div>
                      <span className="ml-1">({product.reviews})</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <Footer />

      {/* Sticky Mobile Cart Bar */}
      {showMobileCartBar && (
        <div className="fixed bottom-0 left-0 right-0 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 shadow-lg p-3 md:hidden">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-lg font-bold text-red-600 dark:text-red-500">$29.99</div>
              <div className="text-xs text-gray-500 dark:text-gray-400 line-through">$59.99</div>
            </div>
            <div className="flex space-x-2">
              <button
                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-full font-medium text-sm"
                onClick={handleAddToCart}
              >
                Add to Cart
              </button>
              <button
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-full font-medium text-sm"
                onClick={handleBuyNow}
              >
                Buy Now
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Scroll to Top Button */}
      {showScrollToTop && (
        <button
          className="fixed bottom-20 right-6 p-3 bg-red-600 hover:bg-red-700 text-white rounded-full shadow-lg z-50"
          onClick={scrollToTop}
          aria-label="Scroll to top"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M18 15l-6-6-6 6" />
          </svg>
        </button>
      )}
    </div>
  )
}
