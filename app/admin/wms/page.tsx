"use client"

import type React from "react"
import { useState, useEffect, useRef } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Package,
  Warehouse,
  Wrench,
  AlertTriangle,
  TrendingUp,
  ArrowRight,
  Scan,
  TrendingDown,
  RefreshCw,
  History,
  Plus,
  Minus,
  MapPin,
} from "lucide-react"
import Link from "next/link"
import { toast } from "sonner"
import Image from "next/image"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"

interface WarehouseStock {
  stock_id: number
  product_id: number
  location_id: number
  quantity: number
  warehouse_location: string
  min_quantity: number
  max_quantity: number
  notes: string
  location_code: string
  location_name: string
  warehouse_description: string
}

interface ScanProduct {
  product_id: number
  name_bg: string
  model: string
  sku: string
  barcode: string
  quantity: number
  price: number
  image: string
  manufacturer: string
  warehouseStocks?: WarehouseStock[]
}

interface Transaction {
  transaction_id: number
  transaction_type: string
  quantity: number
  previous_quantity: number
  new_quantity: number
  reference_number: string
  notes: string
  created_at: string
  product_name?: string
  model?: string
  sku?: string
  location_name?: string
}

interface Location {
  location_id: number
  location_code: string
  location_name: string
  description: string
}

interface DashboardStats {
  products: number
  warehouses: number
  totalStock: number
  activeServiceTickets: number
  lowStockItems: number
}

export default function WMSDashboard() {
  const [barcode, setBarcode] = useState("")
  const [scannedProduct, setScannedProduct] = useState<ScanProduct | null>(null)
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [locations, setLocations] = useState<Location[]>([])
  const [adjustDialogOpen, setAdjustDialogOpen] = useState(false)
  const [adjustProduct, setAdjustProduct] = useState<ScanProduct | null>(null)
  const [adjustQuantity, setAdjustQuantity] = useState(0)
  const [adjustType, setAdjustType] = useState<"IN" | "OUT" | "ADJUST">("IN")
  const [adjustNotes, setAdjustNotes] = useState("")
  const [adjustReference, setAdjustReference] = useState("")
  const [selectedLocation, setSelectedLocation] = useState<string>("")
  const [warehouseLocation, setWarehouseLocation] = useState("")
  const [locationDialogOpen, setLocationDialogOpen] = useState(false)
  const barcodeInputRef = useRef<HTMLInputElement>(null)

  const [stats, setStats] = useState<DashboardStats>({
    products: 0,
    warehouses: 0,
    totalStock: 0,
    activeServiceTickets: 0,
    lowStockItems: 0,
  })
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState("dashboard")

  useEffect(() => {
    fetchStats()
    fetchLocations()
    fetchTransactions()
  }, [])

  useEffect(() => {
    if (activeTab === "scanner" && !adjustDialogOpen) {
      setTimeout(() => {
        barcodeInputRef.current?.focus()
      }, 100)
    }
  }, [activeTab, adjustDialogOpen])

  const fetchStats = async () => {
    try {
      const response = await fetch("/api/wms/dashboard/stats")
      const data = await response.json()
      if (data.success && data.stats) {
        setStats(data.stats)
      } else {
        console.error("[v0] Failed to fetch stats:", data.error)
        toast.error("Моля, първо създайте таблиците в базата данни")
      }
    } catch (error) {
      console.error("Error fetching stats:", error)
      toast.error("Грешка при зареждане на статистиките")
    } finally {
      setLoading(false)
    }
  }

  const fetchLocations = async () => {
    try {
      const response = await fetch("/api/warehouse/locations")
      const data = await response.json()
      if (data.success && Array.isArray(data.locations)) {
        setLocations(data.locations)
        if (data.locations.length > 0) {
          setSelectedLocation(data.locations[0].location_id.toString())
        }
      } else {
        console.error("[v0] Failed to fetch locations:", data.error)
        setLocations([])
      }
    } catch (error) {
      console.error("Error fetching locations:", error)
      setLocations([])
    }
  }

  const fetchTransactions = async () => {
    try {
      const response = await fetch("/api/warehouse/transactions?limit=50")
      const data = await response.json()
      if (data.success && Array.isArray(data.transactions)) {
        setTransactions(data.transactions)
      } else {
        console.error("[v0] Failed to fetch transactions:", data.error)
        setTransactions([])
      }
    } catch (error) {
      console.error("Error fetching transactions:", error)
      setTransactions([])
    }
  }

  const handleScan = async () => {
    if (!barcode.trim()) {
      toast.error("Моля, въведете или сканирайте баркод")
      barcodeInputRef.current?.focus()
      return
    }

    setLoading(true)
    try {
      const response = await fetch("/api/warehouse/scan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ barcode: barcode.trim() }),
      })

      const data = await response.json()

      if (data.success) {
        setScannedProduct(data.product)
        toast.success("Продуктът е намерен!")
        setBarcode("")
        setTimeout(() => barcodeInputRef.current?.focus(), 100)
      } else {
        toast.error(data.error || "Продуктът не е намерен")
        setScannedProduct(null)
        barcodeInputRef.current?.focus()
      }
    } catch (error) {
      console.error("Error scanning barcode:", error)
      toast.error("Грешка при сканиране")
      barcodeInputRef.current?.focus()
    } finally {
      setLoading(false)
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      handleScan()
    }
  }

  const openAdjustDialog = (product: ScanProduct, type: "IN" | "OUT" | "ADJUST") => {
    setAdjustProduct(product)
    setAdjustType(type)
    setAdjustQuantity(0)
    setAdjustNotes("")
    setAdjustReference("")
    setAdjustDialogOpen(true)
  }

  const handleStockAdjust = async () => {
    if (!adjustProduct || adjustQuantity <= 0) {
      toast.error("Моля, въведете валидно количество")
      return
    }

    try {
      const response = await fetch("/api/warehouse/stock", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: adjustProduct.product_id,
          quantity: adjustQuantity,
          transactionType: adjustType,
          notes: adjustNotes,
          referenceNumber: adjustReference,
          locationId: selectedLocation ? Number.parseInt(selectedLocation) : null,
          createdBy: "admin",
        }),
      })

      const data = await response.json()

      if (data.success) {
        toast.success(`Количеството е обновено: ${data.previousQuantity} → ${data.newQuantity}`)
        setAdjustDialogOpen(false)
        fetchTransactions()
        if (scannedProduct?.product_id === adjustProduct.product_id) {
          setScannedProduct({ ...scannedProduct, quantity: data.newQuantity })
        }
        setTimeout(() => barcodeInputRef.current?.focus(), 150)
      } else {
        toast.error(data.error || "Грешка при обновяване на количеството")
      }
    } catch (error) {
      console.error("Error adjusting stock:", error)
      toast.error("Грешка при обновяване на количеството")
    }
  }

  const openLocationDialog = (product: ScanProduct) => {
    setAdjustProduct(product)
    setWarehouseLocation("")
    setLocationDialogOpen(true)
  }

  const handleSetLocation = async () => {
    if (!adjustProduct || !selectedLocation || !warehouseLocation.trim()) {
      toast.error("Моля, изберете склад и въведете локация")
      return
    }

    try {
      const response = await fetch("/api/warehouse/product-locations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: adjustProduct.product_id,
          locationId: Number.parseInt(selectedLocation),
          quantity: 0,
          warehouseLocation: warehouseLocation.trim(),
        }),
      })

      const data = await response.json()

      if (data.success) {
        toast.success("Локацията в склада е записана успешно!")
        setLocationDialogOpen(false)
        setWarehouseLocation("")

        if (scannedProduct?.product_id === adjustProduct.product_id) {
          handleScan()
        }
      } else {
        toast.error(data.error || "Грешка при записване на локацията")
      }
    } catch (error) {
      console.error("Error setting location:", error)
      toast.error("Грешка при записване на локацията")
    }
  }

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("bg-BG", {
      style: "currency",
      currency: "BGN",
    }).format(price)
  }

  const getTransactionIcon = (type: string) => {
    switch (type) {
      case "IN":
        return <TrendingUp className="h-4 w-4 text-green-600" />
      case "OUT":
        return <TrendingDown className="h-4 w-4 text-red-600" />
      default:
        return <RefreshCw className="h-4 w-4 text-blue-600" />
    }
  }

  const getTransactionBadge = (type: string) => {
    const variants: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
      IN: "default",
      OUT: "destructive",
      ADJUST: "secondary",
      TRANSFER: "outline",
      COUNT: "outline",
    }
    return <Badge variant={variants[type] || "outline"}>{type}</Badge>
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">WMS Табло за управление</h1>
        <p className="text-muted-foreground">Складов софтуер за управление на машини, части и сервиз</p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList>
          <TabsTrigger value="dashboard">
            <Package className="mr-2 h-4 w-4" />
            Табло
          </TabsTrigger>
          <TabsTrigger value="scanner">
            <Scan className="mr-2 h-4 w-4" />
            Баркод сканер
          </TabsTrigger>
          <TabsTrigger value="history">
            <History className="mr-2 h-4 w-4" />
            История
          </TabsTrigger>
        </TabsList>

        <TabsContent value="dashboard" className="space-y-6">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Продукти</CardTitle>
                <Package className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.products}</div>
                <p className="text-xs text-muted-foreground">Активни продукти</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Складове</CardTitle>
                <Warehouse className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.warehouses}</div>
                <p className="text-xs text-muted-foreground">Активни локации</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Наличност</CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.totalStock}</div>
                <p className="text-xs text-muted-foreground">Общо артикули</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Активни ремонти</CardTitle>
                <Wrench className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.activeServiceTickets}</div>
                <p className="text-xs text-muted-foreground">Сервизни заявки</p>
              </CardContent>
            </Card>
          </div>

          {stats.lowStockItems > 0 && (
            <Card className="border-orange-200 bg-orange-50">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-orange-800">
                  <AlertTriangle className="h-5 w-5" />
                  Внимание: Нисък запас
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-orange-800 mb-3">
                  {stats.lowStockItems} продукта са с нисък запас и трябва да бъдат поръчани
                </p>
                <Button
                  asChild
                  variant="outline"
                  className="border-orange-300 text-orange-800 hover:bg-orange-100 bg-transparent"
                >
                  <Link href="/admin/wms/reports">
                    Виж отчета <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
              </CardContent>
            </Card>
          )}

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <Card className="hover:shadow-lg transition-shadow cursor-pointer">
              <Link href="/admin/wms/products">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Package className="h-5 w-5 text-blue-600" />
                    Продукти
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">
                    Управление на продукти с SKU, MPN, цени, снимки и наличности
                  </p>
                </CardContent>
              </Link>
            </Card>

            <Card className="hover:shadow-lg transition-shadow cursor-pointer">
              <Link href="/admin/warehouses">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Warehouse className="h-5 w-5 text-green-600" />
                    Складове
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">Управление на складове, локации и трансфери на стока</p>
                </CardContent>
              </Link>
            </Card>

            <Card className="hover:shadow-lg transition-shadow cursor-pointer">
              <Link href="/admin/wms/suppliers">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="h-5 w-5 text-purple-600" />
                    Доставчици
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">
                    Управление на доставчици, виртуални складове и drop-shipping
                  </p>
                </CardContent>
              </Link>
            </Card>

            <Card className="hover:shadow-lg transition-shadow cursor-pointer">
              <Link href="/admin/wms/service">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Wrench className="h-5 w-5 text-orange-600" />
                    Сервиз
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">Управление на ремонти и изписване на части</p>
                </CardContent>
              </Link>
            </Card>

            <Card className="hover:shadow-lg transition-shadow cursor-pointer">
              <Link href="/admin/wms/reports">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="h-5 w-5 text-red-600" />
                    Финансови отчети
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">Остойностяване на склада и анализи (ADMIN ONLY)</p>
                </CardContent>
              </Link>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="scanner" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Сканиране на баркод</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-2">
                <div className="flex-1">
                  <Label htmlFor="barcode">Баркод / SKU / EAN</Label>
                  <Input
                    id="barcode"
                    ref={barcodeInputRef}
                    placeholder="Сканирайте или въведете баркод..."
                    value={barcode}
                    onChange={(e) => setBarcode(e.target.value)}
                    onKeyPress={handleKeyPress}
                    className="text-lg"
                    autoFocus
                  />
                </div>
                <div className="flex items-end">
                  <Button onClick={handleScan} disabled={loading} className="bg-yellow-400 hover:bg-yellow-500">
                    <Scan className="mr-2 h-4 w-4" />
                    Сканирай
                  </Button>
                </div>
              </div>

              {scannedProduct && (
                <Card className="border-yellow-400 border-2">
                  <CardContent className="pt-6">
                    <div className="flex gap-4">
                      <div className="relative w-32 h-32 flex-shrink-0">
                        <Image
                          src={
                            scannedProduct.image
                              ? scannedProduct.image.startsWith("http")
                                ? scannedProduct.image
                                : `https://nasluka-shop.com/image/${scannedProduct.image}`
                              : "/placeholder.svg"
                          }
                          alt={scannedProduct.name_bg}
                          fill
                          className="object-contain"
                        />
                      </div>
                      <div className="flex-1 space-y-2">
                        <h3 className="font-semibold text-lg">{scannedProduct.name_bg}</h3>
                        <div className="grid grid-cols-2 gap-2 text-sm">
                          <div>
                            <span className="text-muted-foreground">SKU:</span> {scannedProduct.sku || "N/A"}
                          </div>
                          <div>
                            <span className="text-muted-foreground">Баркод:</span> {scannedProduct.barcode || "N/A"}
                          </div>
                          <div>
                            <span className="text-muted-foreground">Цена:</span> {formatPrice(scannedProduct.price)}
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-muted-foreground">Общо количество:</span>
                            <span
                              className={`font-bold text-lg ${scannedProduct.quantity < 10 ? "text-red-600" : "text-green-600"}`}
                            >
                              {scannedProduct.quantity}
                            </span>
                            {scannedProduct.quantity < 10 && <AlertTriangle className="h-4 w-4 text-red-600" />}
                          </div>
                        </div>

                        {scannedProduct.warehouseStocks && scannedProduct.warehouseStocks.length > 0 ? (
                          <div className="mt-4 space-y-2">
                            <h4 className="font-semibold text-sm flex items-center gap-2">
                              <MapPin className="h-4 w-4" />
                              Локации в складове:
                            </h4>
                            <div className="space-y-2">
                              {scannedProduct.warehouseStocks.map((stock) => (
                                <div
                                  key={stock.stock_id}
                                  className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                                >
                                  <div className="flex items-center gap-3">
                                    <Warehouse className="h-5 w-5 text-blue-600" />
                                    <div>
                                      <div className="font-semibold">{stock.location_name}</div>
                                      {stock.warehouse_location && (
                                        <div className="text-sm text-green-700 font-medium flex items-center gap-1">
                                          <MapPin className="h-3 w-3" />
                                          Поставете на: {stock.warehouse_location}
                                        </div>
                                      )}
                                    </div>
                                  </div>
                                  <Badge variant="outline" className="text-lg px-3 py-1">
                                    {stock.quantity} бр.
                                  </Badge>
                                </div>
                              ))}
                            </div>
                          </div>
                        ) : (
                          <div className="text-center py-4 text-muted-foreground">
                            Няма налична информация за складови позиции
                          </div>
                        )}

                        <div className="flex gap-2 pt-2">
                          <Button
                            onClick={() => openAdjustDialog(scannedProduct, "IN")}
                            className="bg-green-600 hover:bg-green-700"
                          >
                            <Plus className="mr-2 h-4 w-4" />
                            Постъпление
                          </Button>
                          <Button
                            onClick={() => openAdjustDialog(scannedProduct, "OUT")}
                            className="bg-red-600 hover:bg-red-700"
                          >
                            <Minus className="mr-2 h-4 w-4" />
                            Изписване
                          </Button>
                          <Button
                            onClick={() => openAdjustDialog(scannedProduct, "ADJUST")}
                            variant="outline"
                            className="border-blue-600 text-blue-600 hover:bg-blue-50"
                          >
                            <RefreshCw className="mr-2 h-4 w-4" />
                            Корекция
                          </Button>
                          <Button
                            onClick={() => openLocationDialog(scannedProduct)}
                            variant="outline"
                            className="border-purple-600 text-purple-600 hover:bg-purple-50"
                          >
                            <MapPin className="mr-2 h-4 w-4" />
                            Задай локация
                          </Button>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="history" className="space-y-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>История на складовите движения</CardTitle>
              <Button variant="outline" size="sm" onClick={fetchTransactions}>
                <RefreshCw className="mr-2 h-4 w-4" />
                Обнови
              </Button>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {transactions.length > 0 ? (
                  transactions.map((transaction) => (
                    <div key={transaction.transaction_id} className="flex items-center justify-between border-b py-3">
                      <div className="flex items-center gap-3">
                        {getTransactionIcon(transaction.transaction_type)}
                        <div>
                          <div className="font-medium">{transaction.product_name}</div>
                          <div className="text-xs text-muted-foreground">
                            SKU: {transaction.sku} • {new Date(transaction.created_at).toLocaleString("bg-BG")}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        {getTransactionBadge(transaction.transaction_type)}
                        <div className="text-right">
                          <div className="text-sm">
                            <span className="text-muted-foreground">{transaction.previous_quantity}</span>
                            <span className="mx-1">→</span>
                            <span className="font-semibold">{transaction.new_quantity}</span>
                          </div>
                          <div className="text-xs text-muted-foreground">
                            {transaction.transaction_type === "IN"
                              ? "+"
                              : transaction.transaction_type === "OUT"
                                ? "-"
                                : ""}
                            {transaction.quantity}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    <History className="h-12 w-12 mx-auto mb-2 opacity-50" />
                    <p>Няма налични транзакции</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <Dialog open={adjustDialogOpen} onOpenChange={setAdjustDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {adjustType === "IN" ? "Постъпление" : adjustType === "OUT" ? "Изписване" : "Корекция на количество"}
            </DialogTitle>
            <DialogDescription>
              {adjustProduct?.name_bg} (Текущо количество: {adjustProduct?.quantity})
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="quantity">Количество</Label>
              <Input
                id="quantity"
                type="number"
                min="0"
                value={adjustQuantity}
                onChange={(e) => setAdjustQuantity(Number.parseInt(e.target.value) || 0)}
              />
            </div>
            <div>
              <Label htmlFor="location">Локация</Label>
              <Select value={selectedLocation} onValueChange={setSelectedLocation}>
                <SelectTrigger>
                  <SelectValue placeholder="Изберете локация" />
                </SelectTrigger>
                <SelectContent>
                  {locations.length > 0 ? (
                    locations.map((location) => (
                      <SelectItem key={location.location_id} value={location.location_id.toString()}>
                        {location.location_name}
                      </SelectItem>
                    ))
                  ) : (
                    <SelectItem value="none" disabled>
                      Няма налични складове
                    </SelectItem>
                  )}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="reference">Референтен номер (опционално)</Label>
              <Input
                id="reference"
                placeholder="Номер на поръчка, фактура и т.н."
                value={adjustReference}
                onChange={(e) => setAdjustReference(e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="notes">Бележки (опционално)</Label>
              <Textarea
                id="notes"
                placeholder="Допълнителна информация..."
                value={adjustNotes}
                onChange={(e) => setAdjustNotes(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAdjustDialogOpen(false)}>
              Отказ
            </Button>
            <Button onClick={handleStockAdjust} className="bg-yellow-400 hover:bg-yellow-500 text-gray-800">
              Потвърди
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={locationDialogOpen} onOpenChange={setLocationDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Задаване на складова локация</DialogTitle>
            <DialogDescription>
              Въведете точното място в склада, където трябва да се постави продуктът
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            {adjustProduct && (
              <div className="p-3 bg-gray-50 rounded-lg">
                <div className="font-semibold">{adjustProduct.name_bg}</div>
                <div className="text-sm text-muted-foreground">SKU: {adjustProduct.sku}</div>
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="warehouse">Склад</Label>
              <Select value={selectedLocation} onValueChange={setSelectedLocation}>
                <SelectTrigger>
                  <SelectValue placeholder="Изберете склад" />
                </SelectTrigger>
                <SelectContent>
                  {locations.length > 0 ? (
                    locations.map((location) => (
                      <SelectItem key={location.location_id} value={location.location_id.toString()}>
                        {location.location_name} ({location.location_code})
                      </SelectItem>
                    ))
                  ) : (
                    <SelectItem value="none" disabled>
                      Няма налични складове
                    </SelectItem>
                  )}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="warehouseLocation">Локация в склада *</Label>
              <Input
                id="warehouseLocation"
                placeholder="напр. Рафт A-12, Зона B-3, Полица 5-C"
                value={warehouseLocation}
                onChange={(e) => setWarehouseLocation(e.target.value)}
                autoFocus
              />
              <p className="text-xs text-muted-foreground">Въведете точната позиция където да се постави продуктът</p>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setLocationDialogOpen(false)}>
              Отказ
            </Button>
            <Button onClick={handleSetLocation} className="bg-purple-600 hover:bg-purple-700">
              <MapPin className="mr-2 h-4 w-4" />
              Запази локация
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
