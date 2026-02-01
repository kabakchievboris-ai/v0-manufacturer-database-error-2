"use client"

import { SelectLabel } from "@/components/ui/select"
import { SelectGroup } from "@/components/ui/select"
import type React from "react"
import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Package, Plus, Search, Edit, TrendingUp } from "lucide-react"
import { toast } from "sonner"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Checkbox } from "@/components/ui/checkbox"

interface Product {
  id: number
  sku: string | null
  barcode: string | null
  name: string
  category: string | null
  unit: string | null
  total_stock: number
  available_stock: number
  // Optional fields that may not exist in the database
  mpn?: string | null
  ean?: string | null
  description?: string | null
  brand?: string | null
  model?: string | null
  main_image?: string | null
  purchase_price?: number
  rrp?: number | null
  sell_price?: number
  margin_percent?: number
  supplier_name?: string | null
  is_service_part?: boolean
  track_serial_numbers?: boolean
}

interface Supplier {
  id: number
  code: string
  name: string
}

interface Manufacturer {
  manufacturer_id: number
  name: string
  image: string | null
}

interface SubSubCategory {
  sub_sub_category_id: number
  sub_category_id: number
  name_bg: string
}

interface SubCategory {
  sub_category_id: number
  main_category_id: number
  name_bg: string
  sub_sub_categories: SubSubCategory[]
}

interface MainCategory {
  main_category_id: number
  name_bg: string
  sub_categories: SubCategory[]
}

const fetchManufacturers = async (setManufacturers: React.Dispatch<React.SetStateAction<Manufacturer[]>>) => {
  try {
    const response = await fetch("/api/wms/manufacturers")
    const data = await response.json()
    if (data.success) {
      setManufacturers(data.manufacturers || [])
    }
  } catch (error) {
    console.error("[v0] Error fetching manufacturers:", error)
  }
}

export default function WMSProductsPage() {
  const [products, setProducts] = useState<Product[]>([])
  const [suppliers, setSuppliers] = useState<Supplier[]>([])
  const [manufacturers, setManufacturers] = useState<Manufacturer[]>([])
  const [categories, setCategories] = useState<MainCategory[]>([])
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingProduct, setEditingProduct] = useState<Product | null>(null)
  const [loading, setLoading] = useState(false)
  const [searchTerm, setSearchTerm] = useState("")
  const [uploadingImage, setUploadingImage] = useState(false)

  const [showWithVat, setShowWithVat] = useState(false)
  const VAT_RATE = 0.20 // 20% ДДС

  // Technical specifications state
  const [specifications, setSpecifications] = useState<{ name: string; value: string }[]>([])
  const [newSpecName, setNewSpecName] = useState("")
  const [newSpecValue, setNewSpecValue] = useState("")

  const addSpecification = () => {
    if (newSpecName.trim() && newSpecValue.trim()) {
      setSpecifications([...specifications, { name: newSpecName.trim(), value: newSpecValue.trim() }])
      setNewSpecName("")
      setNewSpecValue("")
    }
  }

  const removeSpecification = (index: number) => {
    setSpecifications(specifications.filter((_, i) => i !== index))
  }

  const [formData, setFormData] = useState({
    sku: "",
    mpn: "",
    ean: "",
    upc: "",
    isbn: "",
    jan: "",
    barcode: "",
    name: "",
    description: "",
    brand: "",
    model: "",
    mainImage: "",
    purchasePrice: "0",
    rrp: "",
    sellPrice: "0",
    primarySupplierId: "",
    supplierSku: "",
    unit: "бр",
    weight: "",
    dimensions: "",
    trackSerialNumbers: false,
    isServicePart: false,
    warrantyMonths: "24",
    isAvailableOnline: true,
    notes: "",
    category: "",
  })

  useEffect(() => {
    fetchProducts()
    fetchSuppliers()
    fetchManufacturers(setManufacturers)
    fetchCategories()
  }, [])

  const fetchCategories = async () => {
    try {
      const response = await fetch("/api/admin/hierarchical-categories")
      const data = await response.json()
      if (data.success) {
        setCategories(data.categories || [])
      }
    } catch (error) {
      console.error("[v0] Error fetching categories:", error)
    }
  }

  const fetchProducts = async () => {
    try {
      setLoading(true)
      const params = new URLSearchParams()
      if (searchTerm) params.append("search", searchTerm)

      const response = await fetch(`/api/wms/products?${params}`)
      const data = await response.json()

      if (data.success && Array.isArray(data.products)) {
        setProducts(data.products)
      } else {
        console.error("[v0] Invalid products data:", data)
        setProducts([])
        if (data.error) {
          toast.error(data.error)
        }
      }
    } catch (error) {
      console.error("[v0] Error fetching products:", error)
      setProducts([]) // Ensure products is empty array on error
      toast.error("Грешка при зареждане на продуктите")
    } finally {
      setLoading(false)
    }
  }

  const fetchSuppliers = async () => {
    try {
      const response = await fetch("/api/wms/suppliers")
      const data = await response.json()
      if (data.success) {
        setSuppliers(data.suppliers)
      }
    } catch (error) {
      console.error("[v0] Error fetching suppliers:", error)
    }
  }

  const fetchManufacturers = async () => {
    try {
      const response = await fetch("/api/admin/manufacturers")
      const data = await response.json()
      if (data.success) {
        setManufacturers(data.manufacturers)
      }
    } catch (error) {
      console.error("[v0] Error fetching manufacturers:", error)
    }
  }

  const openDialog = (product?: Product) => {
    if (product) {
      setEditingProduct(product)
      setFormData({
        sku: product.sku || "",
        mpn: product.mpn || "",
        ean: product.ean || "",
        upc: "",
        isbn: "",
        jan: "",
        barcode: product.barcode || "",
        name: product.name,
        description: product.description || "",
        brand: product.brand || "",
        model: product.model || "",
        mainImage: product.main_image || "",
        purchasePrice: (product.purchase_price ?? 0).toString(),
        rrp: product.rrp?.toString() || "",
        sellPrice: (product.sell_price ?? 0).toString(),
        primarySupplierId: "",
        manufacturerId: "",
        supplierSku: "",
        unit: product.unit || "бр",
        weight: "",
        dimensions: "",
        trackSerialNumbers: product.track_serial_numbers ?? false,
        isServicePart: product.is_service_part ?? false,
        warrantyMonths: "24",
        isAvailableOnline: true,
        notes: "",
        category: product.category || "",
      })
    } else {
      setEditingProduct(null)
      setFormData({
        sku: "",
        mpn: "",
        ean: "",
        upc: "",
        isbn: "",
        jan: "",
        barcode: "",
        name: "",
        description: "",
        brand: "",
        model: "",
        mainImage: "",
        purchasePrice: "0",
        rrp: "",
        sellPrice: "0",
        primarySupplierId: "",
        manufacturerId: "",
        supplierSku: "",
        unit: "бр",
        weight: "",
        dimensions: "",
        trackSerialNumbers: false,
        isServicePart: false,
        warrantyMonths: "24",
        isAvailableOnline: true,
        notes: "",
        category: "",
      })
      setSpecifications([])
    }
    setNewSpecName("")
    setNewSpecValue("")
    setDialogOpen(true)
  }

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    try {
      setUploadingImage(true)
      const formData = new FormData()
      formData.append("file", file)

      const response = await fetch("/api/upload/image", {
        method: "POST",
        body: formData,
      })

      const data = await response.json()

      if (data.success) {
        setFormData((prev) => ({ ...prev, mainImage: data.url }))
        toast.success("Снимката е качена успешно")
      } else {
        toast.error(data.error || "Грешка при качване на снимката")
      }
    } catch (error) {
      console.error("[v0] Error uploading image:", error)
      toast.error("Грешка при качване на снимката")
    } finally {
      setUploadingImage(false)
    }
  }

  const handleSubmit = async () => {
    if (!formData.sku || !formData.name || !formData.sellPrice) {
      toast.error("SKU, име и продажна цена са задължителни")
      return
    }

    try {
      const method = editingProduct ? "PUT" : "POST"
      const body = editingProduct 
        ? { ...formData, id: editingProduct.id, specifications } 
        : { ...formData, specifications }

      const response = await fetch("/api/wms/products", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      })

      const data = await response.json()

      if (data.success) {
        toast.success(editingProduct ? "Продуктът е обновен" : "Продуктът е добавен")
        setDialogOpen(false)
        fetchProducts()
      } else {
        toast.error(data.error || "Грешка при запазване")
      }
    } catch (error) {
      console.error("[v0] Error saving product:", error)
      toast.error("Грешка при запазване на продукта")
    }
  }

  const calculateMargin = () => {
    const purchase = Number.parseFloat(formData.purchasePrice) || 0
    const sell = Number.parseFloat(formData.sellPrice) || 0
    if (sell === 0) return 0
    return (((sell - purchase) / sell) * 100).toFixed(2)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Управление на продукти</h1>
          <p className="text-muted-foreground">Пълна номенклатура с SKU, MPN, цени и снимки</p>
        </div>
        <Button onClick={() => openDialog()} className="bg-blue-600 hover:bg-blue-700">
          <Plus className="mr-2 h-4 w-4" />
          Добави продукт
        </Button>
      </div>

      <div className="flex items-center gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Търси по SKU, MPN, EAN, име..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") fetchProducts()
            }}
            className="pl-10"
          />
        </div>
        <Button onClick={fetchProducts}>Търси</Button>
      </div>

      <div className="grid gap-4">
        {loading ? (
          <Card>
            <CardContent className="flex items-center justify-center py-12">
              <div className="text-center space-y-2">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
                <p className="text-muted-foreground">Зареждане на продукти...</p>
              </div>
            </CardContent>
          </Card>
        ) : products.length === 0 ? (
          <Card>
            <CardContent className="flex items-center justify-center py-12">
              <div className="text-center space-y-2">
                <Package className="h-12 w-12 text-muted-foreground mx-auto" />
                <p className="text-lg font-medium">Няма намерени продукти</p>
                <p className="text-muted-foreground">Опитайте да промените търсенето или добавете нов продукт</p>
              </div>
            </CardContent>
          </Card>
        ) : products.map((product) => (
          <Card key={product.id} className="hover:shadow-md transition-shadow">
            <CardContent className="flex items-center gap-6 p-6">
              <div className="w-20 h-20 flex-shrink-0 bg-muted rounded-lg overflow-hidden flex items-center justify-center">
                {product.main_image ? (
                  <img
                    src={product.main_image || "/placeholder.svg"}
                    alt={product.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <Package className="h-8 w-8 text-muted-foreground" />
                )}
              </div>

              <div className="flex-1 space-y-2">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-semibold text-lg">{product.name}</h3>
                    <div className="flex items-center gap-3 text-sm text-muted-foreground">
                      <span className="font-mono font-medium">{product.sku}</span>
                      {product.mpn && (
                        <>
                          <span>•</span>
                          <span>MPN: {product.mpn}</span>
                        </>
                      )}
                      {product.brand && (
                        <>
                          <span>•</span>
                          <span>{product.brand}</span>
                        </>
                      )}
                    </div>
                  </div>
                  <Button variant="ghost" size="sm" onClick={() => openDialog(product)}>
                    <Edit className="h-4 w-4" />
                  </Button>
                </div>

                <div className="flex items-center gap-6">
                  <div>
                    <p className="text-xs text-muted-foreground">Категория</p>
                    <p className="text-lg font-bold">{product.category || "-"}</p>
                  </div>

                  <div>
                    <p className="text-xs text-muted-foreground">Мерна единица</p>
                    <p className="text-lg font-bold">{product.unit || "бр"}</p>
                  </div>

                  <div>
                    <p className="text-xs text-muted-foreground">Налични</p>
                    <p className="text-lg font-bold">
                      {product.total_stock ?? 0} {" бр"}
                    </p>
                  </div>

                  {product.supplier_name && (
                    <div>
                      <p className="text-xs text-muted-foreground">Доставчик</p>
                      <p className="text-sm font-medium">{product.supplier_name}</p>
                    </div>
                  )}
                </div>

                <div className="flex gap-2">
                  {product.is_service_part && <Badge variant="secondary">Сервизна част</Badge>}
                  {product.track_serial_numbers && <Badge variant="outline">С серийни номера</Badge>}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingProduct ? "Редактиране на продукт" : "Добавяне на нов продукт"}</DialogTitle>
            <DialogDescription>Попълнете информацията за продукта</DialogDescription>
          </DialogHeader>

          <Tabs defaultValue="general" className="w-full">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="general">Основни</TabsTrigger>
              <TabsTrigger value="identification">Идентификация</TabsTrigger>
              <TabsTrigger value="pricing">Цени</TabsTrigger>
              <TabsTrigger value="images">Снимки</TabsTrigger>
            </TabsList>

            <TabsContent value="general" className="space-y-4 mt-4">
              <div className="space-y-2">
                <Label htmlFor="name">Име на продукта *</Label>
                <Input
                  id="name"
                  placeholder="напр. Карбуратор за моторен трион"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="brand">Марка</Label>
                  <Input
                    id="brand"
                    placeholder="напр. STIHL, Husqvarna"
                    value={formData.brand}
                    onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="model">Модел</Label>
                  <Input
                    id="model"
                    placeholder="напр. MS 440"
                    value={formData.model}
                    onChange={(e) => setFormData({ ...formData, model: e.target.value })}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="category">Категория</Label>
                <Select
                  value={formData.category}
                  onValueChange={(value) => setFormData({ ...formData, category: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Изберете категория..." />
                  </SelectTrigger>
                  <SelectContent className="max-h-[300px]">
                    {categories.map((mainCat) => (
                      <SelectGroup key={mainCat.main_category_id}>
                        <SelectLabel className="font-bold text-primary">{mainCat.name_bg}</SelectLabel>
                        {mainCat.sub_categories.map((subCat) => (
                          <SelectGroup key={subCat.sub_category_id}>
                            <SelectLabel className="pl-4 text-muted-foreground">— {subCat.name_bg}</SelectLabel>
                            {subCat.sub_sub_categories.map((subSubCat) => (
                              <SelectItem
                                key={subSubCat.sub_sub_category_id}
                                value={subSubCat.sub_sub_category_id.toString()}
                                className="pl-8"
                              >
                                {subSubCat.name_bg}
                              </SelectItem>
                            ))}
                          </SelectGroup>
                        ))}
                      </SelectGroup>
                    ))}
                  </SelectContent>
                </Select>
                <p className="text-xs text-muted-foreground">Изберете подкатегория за продукта</p>
              </div>

              {/* Technical Specifications */}
              <div className="space-y-3">
                <Label>Технически спецификации</Label>
                
                {/* Existing specifications */}
                {specifications.length > 0 && (
                  <div className="space-y-2 p-3 bg-muted/50 rounded-lg">
                    {specifications.map((spec, index) => (
                      <div key={index} className="flex items-center gap-2 bg-background p-2 rounded border">
                        <div className="flex-1 grid grid-cols-2 gap-2">
                          <span className="font-medium text-sm">{spec.name}</span>
                          <span className="text-sm text-muted-foreground">{spec.value}</span>
                        </div>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => removeSpecification(index)}
                          className="h-8 w-8 p-0 text-destructive hover:text-destructive hover:bg-destructive/10"
                        >
                          <span className="sr-only">Премахни</span>
                          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M18 6 6 18"/><path d="m6 6 12 12"/>
                          </svg>
                        </Button>
                      </div>
                    ))}
                  </div>
                )}

                {/* Add new specification */}
                <div className="flex items-end gap-2">
                  <div className="flex-1 space-y-1">
                    <Label htmlFor="specName" className="text-xs text-muted-foreground">Име на спецификация</Label>
                    <Input
                      id="specName"
                      placeholder="напр. Мощност, Тегло, Обем..."
                      value={newSpecName}
                      onChange={(e) => setNewSpecName(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault()
                          document.getElementById("specValue")?.focus()
                        }
                      }}
                    />
                  </div>
                  <div className="flex-1 space-y-1">
                    <Label htmlFor="specValue" className="text-xs text-muted-foreground">Стойност</Label>
                    <Input
                      id="specValue"
                      placeholder="напр. 2.5 kW, 5 kg, 50 ml..."
                      value={newSpecValue}
                      onChange={(e) => setNewSpecValue(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault()
                          addSpecification()
                        }
                      }}
                    />
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="default"
                    onClick={addSpecification}
                    disabled={!newSpecName.trim() || !newSpecValue.trim()}
                    className="bg-transparent"
                  >
                    <Plus className="h-4 w-4 mr-1" />
                    Добави
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground">
                  Добавете технически характеристики като мощност, тегло, размери и др.
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Описание</Label>
                <Textarea
                  id="description"
                  placeholder="Пълно описание на продукта..."
                  rows={4}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                />
              </div>

              <div className="flex items-center gap-4">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="isServicePart"
                    checked={formData.isServicePart}
                    onCheckedChange={(checked) => setFormData({ ...formData, isServicePart: !!checked })}
                  />
                  <Label htmlFor="isServicePart" className="cursor-pointer">
                    Резервна част за сервиз
                  </Label>
                </div>

                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="trackSerialNumbers"
                    checked={formData.trackSerialNumbers}
                    onCheckedChange={(checked) => setFormData({ ...formData, trackSerialNumbers: !!checked })}
                  />
                  <Label htmlFor="trackSerialNumbers" className="cursor-pointer">
                    Проследяване на серийни номера
                  </Label>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="identification" className="space-y-4 mt-4">
              <div className="space-y-2">
                <Label htmlFor="sku">SKU (Вашият код) *</Label>
                <Input
                  id="sku"
                  placeholder="напр. CAR-STIHL-440"
                  value={formData.sku}
                  onChange={(e) => setFormData({ ...formData, sku: e.target.value.toUpperCase() })}
                  disabled={!!editingProduct}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="mpn">MPN (Manufacturer Part Number)</Label>
                <Input
                  id="mpn"
                  placeholder="Оригинален номер на частта"
                  value={formData.mpn}
                  onChange={(e) => setFormData({ ...formData, mpn: e.target.value })}
                />
                <p className="text-xs text-muted-foreground">Критично за търсене на резервни части!</p>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="ean">EAN</Label>
                  <Input
                    id="ean"
                    placeholder="13 цифри"
                    value={formData.ean}
                    onChange={(e) => setFormData({ ...formData, ean: e.target.value })}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="upc">UPC</Label>
                  <Input
                    id="upc"
                    placeholder="12 цифри"
                    value={formData.upc}
                    onChange={(e) => setFormData({ ...formData, upc: e.target.value })}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="isbn">ISBN</Label>
                  <Input
                    id="isbn"
                    placeholder="За книги"
                    value={formData.isbn}
                    onChange={(e) => setFormData({ ...formData, isbn: e.target.value })}
                  />
                </div>
              </div>
            </TabsContent>

            <TabsContent value="pricing" className="space-y-4 mt-4">
              <div className="flex items-center justify-between mb-4">
                <p className="text-sm text-muted-foreground">
                  Цените се въвеждат <span className="font-semibold">{showWithVat ? "с ДДС" : "без ДДС"}</span>
                </p>
                <Button
                  type="button"
                  variant={showWithVat ? "default" : "outline"}
                  size="sm"
                  onClick={() => setShowWithVat(!showWithVat)}
                  className="gap-2"
                >
                  {showWithVat ? "С ДДС (20%)" : "Без ДДС"}
                  <span className="text-xs opacity-70">Натисни за смяна</span>
                </Button>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="purchasePrice">
                    Доставна цена ({showWithVat ? "с ДДС" : "без ДДС"})
                  </Label>
                  <div className="relative">
                    <Input
                      id="purchasePrice"
                      type="number"
                      step="0.01"
                      placeholder="0.00"
                      value={formData.purchasePrice}
                      onChange={(e) => setFormData({ ...formData, purchasePrice: e.target.value })}
                    />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">лв.</span>
                  </div>
                  {formData.purchasePrice && Number(formData.purchasePrice) > 0 && (
                    <p className="text-xs text-muted-foreground">
                      {showWithVat 
                        ? `Без ДДС: ${(Number(formData.purchasePrice) / (1 + VAT_RATE)).toFixed(2)} лв.`
                        : `С ДДС: ${(Number(formData.purchasePrice) * (1 + VAT_RATE)).toFixed(2)} лв.`
                      }
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="rrp">
                    Препоръчителна цена RRP ({showWithVat ? "с ДДС" : "без ДДС"})
                  </Label>
                  <div className="relative">
                    <Input
                      id="rrp"
                      type="number"
                      step="0.01"
                      placeholder="0.00"
                      value={formData.rrp}
                      onChange={(e) => setFormData({ ...formData, rrp: e.target.value })}
                    />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">лв.</span>
                  </div>
                  {formData.rrp && Number(formData.rrp) > 0 && (
                    <p className="text-xs text-muted-foreground">
                      {showWithVat 
                        ? `Без ДДС: ${(Number(formData.rrp) / (1 + VAT_RATE)).toFixed(2)} лв.`
                        : `С ДДС: ${(Number(formData.rrp) * (1 + VAT_RATE)).toFixed(2)} лв.`
                      }
                    </p>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="sellPrice">
                  Вашата продажна цена * ({showWithVat ? "с ДДС" : "без ДДС"})
                </Label>
                <div className="relative">
                  <Input
                    id="sellPrice"
                    type="number"
                    step="0.01"
                    placeholder="0.00"
                    value={formData.sellPrice}
                    onChange={(e) => setFormData({ ...formData, sellPrice: e.target.value })}
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">лв.</span>
                </div>
                {formData.sellPrice && Number(formData.sellPrice) > 0 && (
                  <p className="text-xs text-muted-foreground">
                    {showWithVat 
                      ? `Без ДДС: ${(Number(formData.sellPrice) / (1 + VAT_RATE)).toFixed(2)} лв.`
                      : `С ДДС: ${(Number(formData.sellPrice) * (1 + VAT_RATE)).toFixed(2)} лв.`
                    }
                  </p>
                )}
              </div>

              <Card className={`${Number.parseFloat(calculateMargin()) < 20 ? "border-red-500" : "border-green-500"}`}>
                <CardHeader>
                  <CardTitle className="text-sm flex items-center gap-2">
                    <TrendingUp className="h-4 w-4" />
                    Автоматичен марж
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p
                    className={`text-3xl font-bold ${Number.parseFloat(calculateMargin()) < 20 ? "text-red-600" : "text-green-600"}`}
                  >
                    {calculateMargin()}%
                  </p>
                  <p className="text-sm text-muted-foreground mt-1">
                    {Number.parseFloat(calculateMargin()) < 20 ? "Внимание: Маржът е под минимума" : "Маржът е в норма"}
                  </p>
                </CardContent>
              </Card>

              <div className="space-y-2">
                <Label htmlFor="manufacturerId">Производител</Label>
                <Select
                  value={formData.manufacturerId}
                  onValueChange={(value) => setFormData({ ...formData, manufacturerId: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Изберете производител" />
                  </SelectTrigger>
                  <SelectContent>
                    {manufacturers.map((manufacturer) => (
                      <SelectItem key={manufacturer.manufacturer_id} value={manufacturer.manufacturer_id.toString()}>
                        {manufacturer.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="text-xs text-muted-foreground">
                  Изберете производител от списъка с добавени производители
                </p>
              </div>
            </TabsContent>

            <TabsContent value="images" className="space-y-4 mt-4">
              <div className="space-y-2">
                <Label htmlFor="imageUpload">Качи снимка</Label>
                <Input
                  id="imageUpload"
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  disabled={uploadingImage}
                />
                <p className="text-xs text-muted-foreground">Максимум 5MB. Поддържани формати: JPEG, PNG, WebP, GIF</p>
              </div>

              {formData.mainImage && (
                <div className="border rounded-lg p-4">
                  <p className="text-sm font-medium mb-2">Преглед:</p>
                  <img
                    src={formData.mainImage || "/placeholder.svg"}
                    alt="Product preview"
                    className="max-w-full h-auto max-h-64 object-contain rounded"
                  />
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="mainImage">Или въведи URL на снимка</Label>
                <Input
                  id="mainImage"
                  placeholder="https://example.com/image.jpg"
                  value={formData.mainImage}
                  onChange={(e) => setFormData({ ...formData, mainImage: e.target.value })}
                />
              </div>
            </TabsContent>
          </Tabs>

          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              Отказ
            </Button>
            <Button onClick={handleSubmit} className="bg-blue-600 hover:bg-blue-700">
              {editingProduct ? "Запази промените" : "Добави продукт"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
