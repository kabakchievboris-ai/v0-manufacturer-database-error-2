"use client"

import { useState, useEffect } from "react"
import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useCart } from "@/context/cart-context"
import { Heart, Share2, ShoppingCart, Truck, Shield, Check, Plus, Minus, ChevronRight } from "lucide-react"
import ProductReviews from "./product-reviews"
import RelatedProducts from "./related-products"
import { AllFiltersButton } from "./all-filters-button"

// Типове за продукта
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
}

interface ProductDetailsProps {
  product: Product
  relatedProducts: Product[]
  similarProducts?: Product[]
}

export default function ProductDetails({ product, relatedProducts, similarProducts = [] }: ProductDetailsProps) {
  const [quantity, setQuantity] = useState(1)
  const [isWishlisted, setIsWishlisted] = useState(false)
  const [addedToCart, setAddedToCart] = useState(false)
  const [selectedImageIndex, setSelectedImageIndex] = useState(0)
  const [allImages, setAllImages] = useState<string[]>([])
  const [activeTab, setActiveTab] = useState<"description" | "specifications">("description")
  const router = useRouter()
  const { addItem } = useCart()
  const [filters, setFilters] = useState({})

  // Parse all product images on component mount
  useEffect(() => {
    const images: string[] = []

    // Add main product image first
    if (product.image) {
      images.push(product.image)
    }

    // Add additional images if they exist
    if (product.additional_images) {
      const additionalImages = product.additional_images.split("|").filter((img) => img.trim() !== "")
      images.push(...additionalImages)
    }

    setAllImages(images)
  }, [product])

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

  // Get specifications
  const specifications = product.description_bg ? extractSpecifications(product.description_bg) : {}
  const hasSpecifications = Object.keys(specifications).length > 0

  // Форматиране на цената в лева
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("bg-BG", {
      style: "currency",
      currency: "BGN",
      currencyDisplay: "symbol",
    }).format(price)
  }

  // Увеличаване на количеството
  const incrementQuantity = () => {
    setQuantity((prev) => prev + 1)
  }

  // Намаляване на количеството
  const decrementQuantity = () => {
    setQuantity((prev) => (prev > 1 ? prev - 1 : 1))
  }

  // Добавяне към списъка с желания
  const toggleWishlist = () => {
    setIsWishlisted(!isWishlisted)
  }

  // Добавяне в кошницата
  const handleAddToCart = () => {
    try {
      console.log("Adding to cart:", {
        id: product.product_id,
        name: product.name_bg,
        price: product.price,
        image: product.image,
        quantity: quantity,
      })

      addItem({
        id: product.product_id,
        name: product.name_bg,
        price: product.price,
        image: product.image,
        quantity: quantity,
      })

      setAddedToCart(true)
      setTimeout(() => setAddedToCart(false), 2000)
    } catch (error) {
      console.error("Error adding item to cart:", error)
    }
  }

  // Директна покупка
  const handleBuyNow = () => {
    try {
      handleAddToCart()
      router.push("/cart")
    } catch (error) {
      console.error("Error with Buy Now:", error)
    }
  }

  // Modify the generateBreadcrumbs function to only show Home and current category
  const generateBreadcrumbs = () => {
    if (!product.product_category) return null

    const categories = product.product_category.split(">").map((cat) => cat.trim())
    // Get only the last category (current category)
    const currentCategory = categories[categories.length - 1]

    return (
      <nav className="flex items-center text-sm mb-4 text-gray-500">
        <Link href="/" className="hover:text-green-600">
          Начало
        </Link>
        <ChevronRight size={14} className="mx-2" />
        <span className="text-gray-700">{currentCategory}</span>
      </nav>
    )
  }

  // Format description paragraphs
  const formatDescription = (description: string) => {
    const plainText = stripHtmlTags(description)
    // Split by double newlines or periods followed by space to create paragraphs
    const paragraphs = plainText.split(/\n\n|\.\s+/)
    return paragraphs.filter((p) => p.trim().length > 0)
  }

  const descriptionParagraphs = product.description_bg ? formatDescription(product.description_bg) : []

  return (
    <div>
      {/* Breadcrumbs */}
      <div className="flex justify-between items-center">
        {generateBreadcrumbs()}

        {/* Добавяме бутона "Всички филтри" тук */}
        <AllFiltersButton
          filters={filters}
          setFilters={setFilters}
          productCount={similarProducts.length || 0}
          categoryPath={product.product_category || ""}
        />
      </div>

      {/* Main product layout - properly responsive */}
      <div className="flex flex-col md:flex-row md:space-x-8 mb-8">
        {/* Изображения на продукта */}
        <div className="w-full md:w-2/5 mb-6 md:mb-0">
          <div className="bg-white rounded-lg overflow-hidden shadow-sm mb-4">
            <div className="relative h-[300px] md:h-[400px]">
              <Image
                src={allImages[selectedImageIndex] || "/placeholder.svg?height=600&width=600&text=No+Image"}
                alt={`${product.name_bg} - изображение ${selectedImageIndex + 1}`}
                fill
                className="object-contain"
                priority
              />
            </div>
          </div>

          {/* Thumbnails gallery */}
          {allImages.length > 1 && (
            <div className="grid grid-cols-5 gap-2">
              {allImages.map((img, index) => (
                <div
                  key={index}
                  className={`relative h-16 md:h-20 cursor-pointer border-2 rounded overflow-hidden ${
                    selectedImageIndex === index ? "border-green-600" : "border-gray-200"
                  }`}
                  onClick={() => setSelectedImageIndex(index)}
                >
                  <Image
                    src={img || "/placeholder.svg?height=100&width=100&text=No+Image"}
                    alt={`${product.name_bg} - миниатюра ${index + 1}`}
                    fill
                    className="object-contain"
                  />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Информация за продукта */}
        <div className="w-full md:w-3/5">
          {/* Заглавие на продукта */}
          <h1 className="text-xl md:text-2xl font-medium text-gray-900 mb-2">{product.name_bg}</h1>

          {/* Производител и модел */}
          <div className="flex flex-wrap items-center mb-3">
            <span className="text-sm text-gray-600">Производител: </span>
            <span className="ml-1 text-sm font-medium text-green-600 hover:underline">
              {product.manufacturer || "Неизвестен"}
            </span>
            <span className="mx-2 text-gray-400">|</span>
            <span className="text-sm text-gray-600">Модел: </span>
            <span className="ml-1 text-sm font-medium text-gray-700">{product.model}</span>
            <span className="mx-2 text-gray-400">|</span>
            <span className="text-sm text-gray-600">SKU: </span>
            <span className="ml-1 text-sm font-medium text-gray-700">{product.sku}</span>
          </div>

          {/* Цена */}
          <div className="flex items-baseline mb-4">
            <div className="text-2xl md:text-3xl font-bold text-green-600">{formatPrice(product.price)}</div>
            {product.price > 100 && (
              <div className="ml-2 px-2 py-0.5 bg-green-100 text-green-700 text-sm font-medium rounded">
                Безплатна доставка
              </div>
            )}
          </div>

          {/* Наличност */}
          <div className="mb-4">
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

          {/* Кратко описание - с премахнати HTML тагове */}
          <div className="mb-6">
            <div className="text-gray-700 text-sm">
              {descriptionParagraphs.length > 0 ? (
                <p>{descriptionParagraphs[0].substring(0, 300) + "..."}</p>
              ) : (
                <p>Няма налично описание за този продукт.</p>
              )}
            </div>
          </div>

          {/* Количество */}
          <div className="flex items-center mb-6">
            <span className="text-sm font-medium mr-4 text-gray-700">Количество:</span>
            <div className="flex items-center border border-gray-300 rounded-md shadow-sm">
              <button
                className="px-3 py-1 text-gray-500 hover:bg-gray-100"
                onClick={decrementQuantity}
                disabled={quantity <= 1}
                type="button"
              >
                <Minus size={16} />
              </button>
              <span className="px-4 py-1 border-x border-gray-300 text-gray-700">{quantity}</span>
              <button
                className="px-3 py-1 text-gray-500 hover:bg-gray-100"
                onClick={incrementQuantity}
                disabled={quantity >= product.quantity}
                type="button"
              >
                <Plus size={16} />
              </button>
            </div>
          </div>

          {/* Бутони за действие */}
          <div className="flex flex-col sm:flex-row sm:space-x-4 space-y-3 sm:space-y-0 mb-6">
            <button
              className={`w-full sm:flex-1 py-3 px-4 rounded-full font-medium text-white ${
                addedToCart
                  ? "bg-green-700"
                  : "bg-gradient-to-r from-green-500 via-green-600 to-green-700 hover:from-green-600 hover:via-green-700 hover:to-green-800"
              } transition-colors duration-200 flex items-center justify-center shadow-md`}
              onClick={() => handleAddToCart()}
              disabled={product.quantity <= 0}
              type="button"
            >
              {addedToCart ? (
                <>
                  <Check size={18} className="mr-2" />
                  Добавено в кошницата
                </>
              ) : (
                <>
                  <ShoppingCart size={18} className="mr-2" />
                  Добави в кошницата
                </>
              )}
            </button>
            <button
              className="w-full sm:flex-1 py-3 px-4 rounded-full font-medium text-white bg-blue-600 hover:bg-blue-700 transition-colors duration-200 flex items-center justify-center"
              onClick={() => handleBuyNow()}
              disabled={product.quantity <= 0}
              type="button"
            >
              Купи сега
            </button>
          </div>

          {/* Допълнителни действия */}
          <div className="flex items-center space-x-4 mb-6">
            <button
              className={`p-2 rounded-full ${isWishlisted ? "bg-green-50 text-green-600" : "bg-gray-100 text-gray-600"}`}
              onClick={toggleWishlist}
              aria-label="Добави в любими"
              type="button"
            >
              <Heart size={20} className={isWishlisted ? "fill-green-600 text-green-600" : ""} />
            </button>
            <button className="p-2 rounded-full bg-gray-100 text-gray-600" aria-label="Сподели" type="button">
              <Share2 size={20} />
            </button>
          </div>

          {/* Доставка */}
          <div className="flex items-center mb-4 bg-blue-50 p-3 rounded-md">
            <Truck size={18} className="text-blue-600 mr-2" />
            <div>
              <p className="text-sm font-medium text-blue-600">Безплатна доставка за поръчки над 100 лв.</p>
              <p className="text-xs text-gray-600">Доставка до 2-3 работни дни</p>
            </div>
          </div>

          {/* Гаранция */}
          <div className="flex items-start mb-6 bg-green-50 p-3 rounded-md">
            <Shield size={18} className="text-green-600 mt-0.5 mr-2 flex-shrink-0" />
            <div>
              <p className="text-sm font-medium text-green-600">Гаранция за качество</p>
              <p className="text-xs text-gray-600">Всички продукти са с гаранция и право на връщане до 14 дни</p>
            </div>
          </div>
        </div>
      </div>

      {/* Табове за описание и спецификации */}
      <div className="mb-8">
        <div className="flex border-b">
          <button
            className={`py-2 px-4 font-medium text-sm ${
              activeTab === "description"
                ? "text-green-600 border-b-2 border-green-600"
                : "text-gray-600 hover:text-gray-900"
            }`}
            onClick={() => setActiveTab("description")}
            type="button"
          >
            Описание на продукта
          </button>
          {hasSpecifications && (
            <button
              className={`py-2 px-4 font-medium text-sm ${
                activeTab === "specifications"
                  ? "text-green-600 border-b-2 border-green-600"
                  : "text-gray-600 hover:text-gray-900"
              }`}
              onClick={() => setActiveTab("specifications")}
              type="button"
            >
              Спецификации
            </button>
          )}
        </div>

        <div className="bg-white rounded-lg p-4 shadow-sm mt-4">
          {activeTab === "description" && (
            <div className="prose max-w-none">
              {descriptionParagraphs.length > 0 ? (
                <div className="space-y-4">
                  {descriptionParagraphs.map((paragraph, index) => (
                    <p key={index} className="text-gray-700">
                      {paragraph.trim()}
                    </p>
                  ))}
                </div>
              ) : (
                <p>Няма налично описание за този продукт.</p>
              )}
            </div>
          )}

          {activeTab === "specifications" && (
            <div className="prose max-w-none">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {Object.entries(specifications).map(([key, value]) => (
                  <div key={key} className="flex border-b pb-2">
                    <div className="font-medium text-gray-700 w-1/3">{key}:</div>
                    <div className="text-gray-600 w-2/3">{value}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Секция за отзиви */}
      <div className="mb-8">
        <ProductReviews productId={product.product_id} productName={product.name_bg} />
      </div>

      {/* Подобни продукти от същата категория */}
      {similarProducts.length > 0 && <RelatedProducts products={similarProducts} title="Подобни продукти" />}

      {/* Други препоръчани продукти */}
      {relatedProducts.length > 0 && <RelatedProducts products={relatedProducts} title="Може да харесате също" />}
    </div>
  )
}
