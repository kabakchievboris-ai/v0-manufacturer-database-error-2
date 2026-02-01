import Image from "next/image"
import { Plus, Heart, ChevronDown, Info, Star } from "lucide-react"
import { redirect } from "next/navigation"
import ProductShowcase from "@/components/product-showcase"

export default function RootPage() {
  redirect("/home")
}

export function HomePage() {
  return (
    <main className="container mx-auto px-4 py-8">
      {/* Hero section or other content */}

      {/* Featured Products */}
      <ProductShowcase
        title="Промоционални предложения"
        subtitle="Най-добрите оферти за вас"
        productSource="featured"
        limit={5}
        viewAllLink="/promotions"
      />

      {/* New Arrivals */}
      <ProductShowcase
        title="Нови продукти"
        subtitle="Последни попълнения в нашия каталог"
        productSource="new"
        limit={5}
        viewAllLink="/new-arrivals"
      />

      {/* Popular Products */}
      <ProductShowcase
        title="Най-популярни продукти"
        subtitle="Най-търсените продукти от нашите клиенти"
        productSource="popular"
        limit={5}
        viewAllLink="/popular"
      />
    </main>
  )
}

// Filter Section Component
function FilterSection({ title }: { title: string }) {
  return (
    <div className="border-b py-4">
      <button className="w-full flex items-center justify-between">
        <span className="font-medium">{title}</span>
        <ChevronDown size={16} />
      </button>
    </div>
  )
}

// Product Card Component
function ProductCard({ index }: { index: number }) {
  // Alternate between different product types
  const productType = index % 4

  // Determine if product has special labels
  const hasRollback = productType === 0 || productType === 1
  const isPopularPick = productType === 3

  // Generate different prices
  const prices = [
    { main: "5", cents: "12", original: "6.88", perOz: "28.1 ¢/oz" },
    { main: "5", cents: "12", original: "6.88", perOz: "26.9 ¢/oz" },
    { main: "9", cents: "92", original: "", perOz: "50.0 ¢/oz" },
    { main: "9", cents: "76", original: "", perOz: "31.5 ¢/oz" },
  ]

  const price = prices[productType]

  // Generate different product names
  const products = [
    {
      name: "Gorton's Beer Battered Fish",
      desc: "100% Whole Fish Fillets (Not Minced), Wild Caught Pollock",
      rating: 4.3,
      reviews: 275,
    },
    {
      name: "Gorton's Crispy Battered Fish",
      desc: "100% Whole Fillets (Not Minced), Wild Caught Alaskan",
      rating: 4.2,
      reviews: 354,
    },
    {
      name: "Marketside Coho Salmon Skin on Fillet, Raised Without Antibiotics, Frozen, 1 lb. Bag",
      desc: "",
      rating: 3.7,
      reviews: 29,
    },
    {
      name: "Great Value Frozen Tilapia Skinless & Boneless Fillets, 2 lb Bag",
      desc: "",
      rating: 4.1,
      reviews: 368,
    },
  ]

  const product = products[productType]

  return (
    <div className="border rounded-lg p-3 relative flex flex-col h-full bg-white">
      {/* Favorite Button */}
      <button className="absolute top-3 right-3 z-10 bg-white rounded-full p-1.5 border shadow-sm hover:bg-gray-100 transition-colors">
        <Heart size={18} className="text-gray-400" />
      </button>

      {/* Product Image with Labels */}
      <div className="relative mb-3">
        {hasRollback && (
          <div className="absolute top-0 left-0 bg-red-600 text-white text-xs font-bold px-2 py-1 rounded-tl-lg rounded-br-lg">
            Rollback
          </div>
        )}
        {isPopularPick && (
          <div className="absolute top-0 left-0 bg-blue-900 text-white text-xs font-bold px-2 py-1 rounded-tl-lg rounded-br-lg">
            Popular pick
          </div>
        )}
        <Image
          src={`/fish_text.png?height=200&width=200&text=Fish${productType + 1}`}
          alt={product.name}
          width={200}
          height={200}
          className="w-full aspect-square object-contain"
        />
      </div>

      {/* Price */}
      <div className="flex items-baseline mb-1">
        <span className="text-sm">Now</span>
        <span className="text-2xl font-bold ml-1">${price.main}</span>
        <span className="text-sm font-bold">{price.cents}</span>
        {price.original && <span className="text-sm text-gray-500 line-through ml-2">${price.original}</span>}
        <span className="text-xs text-gray-500 ml-2">{price.perOz}</span>
      </div>

      {/* Product Name */}
      <h3 className="font-medium text-sm mb-1 line-clamp-2 flex-grow">{product.name}</h3>
      {product.desc && <p className="text-xs text-gray-600 mb-2 line-clamp-2">{product.desc}</p>}

      {/* Ratings */}
      <div className="flex items-center mb-3">
        <div className="flex">
          {Array.from({ length: 5 }).map((_, i) => (
            <Star
              key={i}
              size={14}
              className={i < Math.floor(product.rating) ? "text-yellow-400 fill-yellow-400" : "text-gray-300"}
            />
          ))}
        </div>
        <span className="text-xs text-gray-500 ml-1">{product.rating}</span>
        <span className="text-xs text-gray-500 ml-1">({product.reviews})</span>
      </div>

      {/* Sponsored Tag */}
      {(index % 8 === 0 || index % 8 === 1) && (
        <div className="flex items-center text-xs text-gray-500 mb-2">
          <span>Sponsored</span>
          <Info size={12} className="ml-1" />
        </div>
      )}

      {/* Add Button */}
      <button className="w-full bg-[#FF0000] hover:bg-red-700 text-white rounded-full py-1.5 mb-2 flex items-center justify-center">
        <Plus size={16} className="mr-1" />
        <span>Add</span>
      </button>

      {/* Subscribe Button */}
      <button className="w-full border border-[#FF0000] text-[#FF0000] rounded-full py-1.5 mb-2 flex items-center justify-center">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="mr-1">
          <path
            d="M12 4V20M4 12H20"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <span>Subscribe</span>
      </button>

      {/* Pickup/Delivery */}
      <div className="text-xs">
        <div className="flex items-center">
          <span className="font-medium">Pickup</span>
          <span className="ml-1">today</span>
        </div>
        <div className="flex items-center">
          <span className="font-medium">Delivery</span>
          <span className="ml-1">today</span>
        </div>
      </div>
    </div>
  )
}
