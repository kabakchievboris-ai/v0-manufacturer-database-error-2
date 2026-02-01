"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Search, Plus, RefreshCw, Loader2, Edit, Eye, Trash2 } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { toast } from "sonner"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Checkbox } from "@/components/ui/checkbox"
import { SimpleExportButton } from "@/components/admin/simple-export-button"

interface Category {
  category_id: number
  name_bg: string
  parent_id: number
  count?: number
  original_name?: string // Store the original name without prefix
}

interface Product {
  product_id: number
  name_bg: string
  price: number
  image: string
  model: string
  sku: string
  quantity: number
  manufacturer: string
  isSelected?: boolean
}

export default function AdminProducts() {
  const [categories, setCategories] = useState<Category[]>([])
  const [selectedCategory, setSelectedCategory] = useState<string>("")
  const [products, setProducts] = useState<Product[]>([])
  const [allProducts, setAllProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [categoryLoading, setCategoryLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)
  const [availableColumns, setAvailableColumns] = useState<string[]>([
    "product_id",
    "name_bg",
    "price",
    "model",
    "sku",
    "quantity",
    "manufacturer",
  ])
  const [selectedProducts, setSelectedProducts] = useState<Product[]>([])
  const [exportLoading, setExportLoading] = useState(false)
  const router = useRouter()

  // Fetch categories from the database
  const fetchCategories = async () => {
    setCategoryLoading(true)
    try {
      // Fetch all categories from the database
      const response = await fetch("/api/admin/categories/list")
      if (!response.ok) {
        const errorText = await response.text()
        console.error("Failed to fetch categories:", errorText)
        throw new Error("Failed to fetch categories")
      }

      const data = await response.json()

      if (data.success && data.categories) {
        console.log("Fetched categories:", data.categories)
        setCategories(data.categories)

        // Select first category by default
        if (data.categories.length > 0 && !selectedCategory) {
          setSelectedCategory(data.categories[0].name_bg)
        }
      } else {
        setCategories([])
      }
    } catch (error) {
      console.error("Error fetching categories:", error)
      toast.error("Грешка при зареждане на категориите")
      setCategories([])
    } finally {
      setCategoryLoading(false)
    }
  }

  useEffect(() => {
    fetchCategories()
    // Also fetch available columns
    fetchProductColumns()
  }, [])

  // Fetch product columns
  const fetchProductColumns = async () => {
    try {
      const response = await fetch("/api/admin/product-schema")
      if (!response.ok) {
        const errorText = await response.text()
        console.error("Failed to fetch product schema:", errorText)
        throw new Error("Failed to fetch product schema")
      }

      const data = await response.json()

      if (data.success && data.columns) {
        const columnNames = data.columns.map((col) => col.column_name)
        setAvailableColumns(columnNames)
      }
    } catch (error) {
      console.error("Error fetching product columns:", error)
      // Keep the default columns
    }
  }

  // Fetch all products for export
  const fetchAllProducts = async () => {
    try {
      const response = await fetch("/api/admin/products?limit=100")
      if (!response.ok) {
        const errorText = await response.text()
        console.error("Failed to fetch all products:", errorText)
        throw new Error("Failed to fetch all products")
      }

      const data = await response.json()

      if (data.success && data.products) {
        setAllProducts(data.products)
      }
    } catch (error) {
      console.error("Error fetching all products:", error)
      // Don't set allProducts to empty to avoid losing data
    }
  }

  // Fetch products for selected category
  const fetchProducts = async () => {
    if (!selectedCategory) return

    setLoading(true)
    setSelectedProducts([]) // Clear selection when changing category
    try {
      // Find the selected category in our organized categories
      const selectedCat = organizedCategories.find((cat) => cat.name_bg === selectedCategory)

      // Get the original name without the prefix
      const categoryName = selectedCat?.original_name || selectedCategory.replace(/^— +/g, "")

      console.log(`Fetching products for category: ${categoryName}`)

      const response = await fetch(`/api/admin/category-products?category=${encodeURIComponent(categoryName)}`)
      if (!response.ok) {
        const errorText = await response.text()
        console.error("Failed to fetch products:", errorText)
        throw new Error("Failed to fetch products")
      }

      const data = await response.json()

      if (data.success && data.products) {
        console.log(`Found ${data.products.length} products for category ${categoryName}`)
        setProducts(data.products)
      } else {
        console.log(`No products found for category ${categoryName}`)
        setProducts([])
      }
    } catch (error) {
      console.error("Error fetching products:", error)
      setProducts([])
      toast.error("Грешка при зареждане на продуктите")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (selectedCategory) {
      fetchProducts()
    }
    fetchAllProducts()
  }, [selectedCategory])

  // Filter products by search term
  const filteredProducts = searchTerm
    ? products.filter(
        (product: any) =>
          product.name_bg?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          product.model?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          product.sku?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          product.manufacturer?.toLowerCase().includes(searchTerm.toLowerCase()),
      )
    : products

  const handleDeleteClick = (product: Product) => {
    setSelectedProduct(product)
    setIsDeleteDialogOpen(true)
  }

  const confirmDelete = async () => {
    if (!selectedProduct) return

    try {
      const response = await fetch(`/api/admin/products/${selectedProduct.product_id}`, {
        method: "DELETE",
      })

      if (!response.ok) {
        const errorText = await response.text()
        console.error("Failed to delete product:", errorText)
        throw new Error("Failed to delete product")
      }

      const data = await response.json()

      if (data.success) {
        toast.success("Продуктът е изтрит успешно")
        fetchProducts() // Refresh the product list
        // Also remove from selected products if it was selected
        setSelectedProducts(selectedProducts.filter((p) => p.product_id !== selectedProduct.product_id))
      } else {
        toast.error(data.error || "Грешка при изтриване на продукта")
      }
    } catch (error) {
      console.error("Error deleting product:", error)
      toast.error("Възникна грешка при изтриване на продукта")
    } finally {
      setIsDeleteDialogOpen(false)
      setSelectedProduct(null)
    }
  }

  // Toggle product selection
  const toggleProductSelection = (product: Product) => {
    if (selectedProducts.some((p) => p.product_id === product.product_id)) {
      setSelectedProducts(selectedProducts.filter((p) => p.product_id !== product.product_id))
    } else {
      setSelectedProducts([...selectedProducts, product])
    }
  }

  // Organize categories into a hierarchy
  const organizeCategories = (categories: Category[]) => {
    // Create a map of parent_id to children
    const categoryMap: Record<number, Category[]> = {}

    // Initialize the map
    categories.forEach((category) => {
      if (!categoryMap[category.parent_id]) {
        categoryMap[category.parent_id] = []
      }
      categoryMap[category.parent_id].push(category)
    })

    // Get top-level categories (parent_id = 0)
    const topLevelCategories = categoryMap[0] || []

    // Flatten the hierarchy for display
    const flattenedCategories: Category[] = []

    // Function to add a category and its children to the flattened list
    const addCategoryAndChildren = (category: Category, level = 0) => {
      // Store the original name without prefix
      const originalName = category.name_bg

      // Add the current category with indentation level
      flattenedCategories.push({
        ...category,
        original_name: originalName,
        name_bg: level > 0 ? `${"— ".repeat(level)}${category.name_bg}` : category.name_bg,
      })

      // Add children recursively
      const children = categoryMap[category.category_id] || []
      children.forEach((child) => addCategoryAndChildren(child, level + 1))
    }

    // Process all top-level categories
    topLevelCategories.forEach((category) => addCategoryAndChildren(category))

    return flattenedCategories
  }

  // Get organized categories
  const organizedCategories = organizeCategories(categories)

  // Get the current category name for export
  const getCurrentCategoryName = () => {
    if (!selectedCategory) return ""
    const selectedCat = organizedCategories.find((cat) => cat.name_bg === selectedCategory)
    return selectedCat?.original_name || selectedCategory.replace(/^— +/g, "")
  }

  // Get selected product IDs
  const getSelectedProductIds = () => {
    return selectedProducts.map((p) => p.product_id)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Управление на продукти</h1>
          <p className="text-muted-foreground">Управлявайте продуктите във вашия магазин по категории</p>
        </div>
        <div className="flex gap-2">
          <Button
            className="bg-yellow-400 hover:bg-yellow-500 text-gray-800"
            onClick={() => router.push("/admin/products/add")}
          >
            <Plus className="mr-2 h-4 w-4" />
            Добави нов продукт
          </Button>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-500" />
          <Input
            type="search"
            placeholder="Търсене на продукти..."
            className="pl-8"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <Button variant="outline" onClick={() => setSearchTerm("")}>
          <RefreshCw className="mr-2 h-4 w-4" />
          Нулиране
        </Button>
      </div>

      {/* Selected products info */}
      {selectedProducts.length > 0 && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-md p-3 flex justify-between items-center">
          <div className="text-sm">
            <span className="font-medium">{selectedProducts.length}</span> избрани продукта
          </div>
          <div className="flex gap-2">
            <SimpleExportButton selectedIds={selectedProducts.map((p) => p.product_id)} disabled={loading} />
            <Button
              variant="outline"
              size="sm"
              onClick={() => setSelectedProducts([])}
              className="text-yellow-600 border-yellow-300"
            >
              Изчисти избраните
            </Button>
          </div>
        </div>
      )}

      {categoryLoading ? (
        <div className="flex justify-center p-8">
          <Loader2 className="h-12 w-12 animate-spin text-yellow-400" />
        </div>
      ) : organizedCategories.length === 0 ? (
        <Card>
          <CardContent className="p-6">
            <div className="text-center py-8">
              <p className="text-gray-500 mb-4">Няма намерени категории</p>
              <Link href="/admin/categories">
                <Button className="bg-yellow-400 hover:bg-yellow-500 text-gray-800">Управление на категории</Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Tabs value={selectedCategory} onValueChange={setSelectedCategory} className="w-full">
          <div className="border rounded-md mb-4 overflow-x-auto">
            <TabsList className="w-full h-auto flex flex-nowrap justify-start p-1 bg-gray-50">
              {organizedCategories.map((category) => (
                <TabsTrigger
                  key={category.category_id || `cat-${category.name_bg}`}
                  value={category.name_bg}
                  className="data-[state=active]:bg-yellow-100 data-[state=active]:text-yellow-700 px-3 py-1.5 m-1 whitespace-nowrap"
                >
                  {category.name_bg}
                </TabsTrigger>
              ))}
            </TabsList>
          </div>

          {organizedCategories.map((category) => (
            <TabsContent
              key={category.category_id || `content-${category.name_bg}`}
              value={category.name_bg}
              className="mt-0"
            >
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-xl text-blue-700">
                    Продукти в {category.name_bg.replace(/^— +/g, "")}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {loading ? (
                    <div className="flex justify-center p-8">
                      <Loader2 className="h-12 w-12 animate-spin text-yellow-400" />
                    </div>
                  ) : filteredProducts.length === 0 ? (
                    <p className="text-center text-gray-500 py-8">
                      {searchTerm ? "Няма продукти, отговарящи на търсенето" : "Няма продукти в тази категория"}
                    </p>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                      {filteredProducts.map((product) => (
                        <ProductCard
                          key={product.product_id}
                          product={product}
                          onDelete={() => handleDeleteClick(product)}
                          isSelected={selectedProducts.some((p) => p.product_id === product.product_id)}
                          onToggleSelect={() => toggleProductSelection(product)}
                        />
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          ))}
        </Tabs>
      )}

      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Сигурни ли сте?</AlertDialogTitle>
            <AlertDialogDescription>
              Това ще изтрие окончателно продукта "{selectedProduct?.name_bg}". Това действие не може да бъде отменено.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Отказ</AlertDialogCancel>
            <AlertDialogAction className="bg-red-500 hover:bg-red-600 text-white" onClick={confirmDelete}>
              Изтрий
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}

interface ProductCardProps {
  product: Product
  onDelete: () => void
  isSelected: boolean
  onToggleSelect: () => void
}

function ProductCard({ product, onDelete, isSelected, onToggleSelect }: ProductCardProps) {
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("bg-BG", {
      style: "currency",
      currency: "BGN",
      currencyDisplay: "symbol",
    }).format(price)
  }

  const imageUrl = product.image
    ? product.image.startsWith("http")
      ? product.image
      : `https://nasluka-shop.com/image/${product.image}`
    : "/diverse-products-still-life.png"

  return (
    <div
      className={`bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-all border ${isSelected ? "border-yellow-400 ring-2 ring-yellow-200" : "border-gray-200"}`}
    >
      <div className="relative block h-32">
        <div className="absolute top-2 left-2 z-10">
          <Checkbox
            checked={isSelected}
            onCheckedChange={onToggleSelect}
            className="h-5 w-5 bg-white border-gray-300"
          />
        </div>
        <Image
          src={imageUrl || "/placeholder.svg"}
          alt={product.name_bg || "Изображение на продукт"}
          fill
          className="object-contain p-2"
          sizes="(max-width: 768px) 50vw, 20vw"
          onError={(e) => {
            e.currentTarget.src = "/diverse-products-still-life.png"
          }}
        />
      </div>
      <div className="p-2">
        <h3 className="font-medium text-sm text-gray-900 mb-2 line-clamp-2 h-10" title={product.name_bg}>
          {product.name_bg}
        </h3>
        <div className="flex items-baseline mb-1">
          <span className="text-sm">Цена:</span>
          <span className="text-lg font-bold ml-1">{formatPrice(product.price || 0)}</span>
        </div>
        <div className="flex flex-col gap-1 text-xs text-gray-500 mb-2">
          <div className="flex justify-between">
            <span>SKU: {product.sku || "N/A"}</span>
            <span>Кол.: {product.quantity || 0}</span>
          </div>
          {product.manufacturer && (
            <span className="truncate" title={product.manufacturer}>
              Марка: {product.manufacturer}
            </span>
          )}
        </div>

        <div className="flex gap-2">
          <Link
            href={`/admin/products/edit/${product.product_id}`}
            className="flex-1 py-2 px-2 rounded-md bg-yellow-400 hover:bg-yellow-500 text-gray-800 text-center text-sm flex items-center justify-center"
          >
            <Edit className="h-4 w-4 mr-1" />
            Редакция
          </Link>
          <Link
            href={`/product/${product.model || product.product_id}`}
            target="_blank"
            className="flex-1 py-2 px-2 rounded-md bg-blue-600 hover:bg-blue-700 text-white text-center text-sm flex items-center justify-center"
          >
            <Eye className="h-4 w-4 mr-1" />
            Преглед
          </Link>
          <button
            onClick={onDelete}
            className="py-2 px-2 rounded-md bg-red-500 hover:bg-red-600 text-white text-sm flex items-center justify-center"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  )
}
