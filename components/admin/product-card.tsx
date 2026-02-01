import Link from "next/link"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Edit, Eye } from "lucide-react"

interface ProductCardProps {
  product: any
}

export function AdminProductCard({ product }: ProductCardProps) {
  return (
    <Card className="overflow-hidden">
      <div className="aspect-square relative">
        <img
          src={product.image || "/placeholder.svg?height=300&width=300&query=product"}
          alt={product.name_bg || product.name}
          className="object-cover w-full h-full"
          onError={(e) => {
            ;(e.target as HTMLImageElement).src = "/diverse-products-still-life.png"
          }}
        />
      </div>
      <CardContent className="p-4">
        <h3 className="font-medium text-sm line-clamp-2 mb-2">{product.name_bg || product.name}</h3>
        <div className="flex flex-col space-y-1 text-sm">
          <div className="flex justify-between">
            <span className="text-gray-500">Price:</span>
            <span className="font-medium">{product.price?.toFixed(2)} лв.</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500">SKU:</span>
            <span>{product.sku || "N/A"}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500">Stock:</span>
            <span className={product.quantity > 0 ? "text-green-600" : "text-red-600"}>
              {product.quantity > 0 ? `${product.quantity} in stock` : "Out of stock"}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500">Brand:</span>
            <span>{product.manufacturer || "N/A"}</span>
          </div>
        </div>
        <div className="flex gap-2 mt-4">
          <Link href={`/admin/products/edit/${product.product_id}`} className="flex-1">
            <Button variant="outline" className="w-full">
              <Edit className="h-4 w-4 mr-2" />
              Edit
            </Button>
          </Link>
          <Link href={`/product/${product.model || product.product_id}`} className="flex-1" target="_blank">
            <Button variant="outline" className="w-full">
              <Eye className="h-4 w-4 mr-2" />
              View
            </Button>
          </Link>
        </div>
      </CardContent>
    </Card>
  )
}
