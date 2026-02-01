"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Truck, Plus, Edit, Cloud, Package, Upload, FileText } from "lucide-react"
import { toast } from "sonner"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Checkbox } from "@/components/ui/checkbox"

interface Supplier {
  id: number
  code: string
  name: string
  company_name: string | null
  vat_number: string | null
  address: string | null
  contact_person: string | null
  phone: string | null
  email: string | null
  website: string | null
  api_enabled: boolean
  feed_type: string | null
  feed_schedule: string | null
  last_sync_at: string | null
  supports_dropshipping: boolean
  dropship_email: string | null
  product_count: number
}

interface VirtualStock {
  id: number
  supplier_sku: string
  supplier_product_name: string
  mpn: string | null
  ean: string | null
  quantity: number
  price: number
  availability_status: string
  our_product_name: string | null
  our_sku: string | null
}

export default function SuppliersPage() {
  const [suppliers, setSuppliers] = useState<Supplier[]>([])
  const [selectedSupplier, setSelectedSupplier] = useState<Supplier | null>(null)
  const [virtualStock, setVirtualStock] = useState<VirtualStock[]>([])
  const [dialogOpen, setDialogOpen] = useState(false)
  const [stockDialogOpen, setStockDialogOpen] = useState(false)
  const [editingSupplier, setEditingSupplier] = useState<Supplier | null>(null)
  const [loading, setLoading] = useState(false)

  const [formData, setFormData] = useState({
    code: "",
    name: "",
    companyName: "",
    vatNumber: "",
    address: "",
    contactPerson: "",
    phone: "",
    email: "",
    website: "",
    apiEnabled: false,
    feedType: "manual",
    feedUrl: "",
    feedSchedule: "daily",
    supportsDropshipping: false,
    dropshipEmail: "",
    notes: "",
  })

  useEffect(() => {
    fetchSuppliers()
  }, [])

  const fetchSuppliers = async () => {
    try {
      setLoading(true)
      const response = await fetch("/api/wms/suppliers")
      const data = await response.json()
      if (data.success) {
        setSuppliers(data.suppliers)
      }
    } catch (error) {
      console.error("[v0] Error fetching suppliers:", error)
      toast.error("Грешка при зареждане на доставчиците")
    } finally {
      setLoading(false)
    }
  }

  const fetchVirtualStock = async (supplierId: number) => {
    try {
      const response = await fetch(`/api/wms/suppliers/${supplierId}/stock`)
      const data = await response.json()
      if (data.success) {
        setVirtualStock(data.stock)
      }
    } catch (error) {
      console.error("[v0] Error fetching virtual stock:", error)
      toast.error("Грешка при зареждане на виртуалния склад")
    }
  }

  const openDialog = (supplier?: Supplier) => {
    if (supplier) {
      setEditingSupplier(supplier)
      setFormData({
        code: supplier.code,
        name: supplier.name,
        companyName: supplier.company_name || "",
        vatNumber: supplier.vat_number || "",
        address: supplier.address || "",
        contactPerson: supplier.contact_person || "",
        phone: supplier.phone || "",
        email: supplier.email || "",
        website: supplier.website || "",
        apiEnabled: supplier.api_enabled,
        feedType: supplier.feed_type || "manual",
        feedUrl: "",
        feedSchedule: supplier.feed_schedule || "daily",
        supportsDropshipping: supplier.supports_dropshipping,
        dropshipEmail: supplier.dropship_email || "",
        notes: "",
      })
    } else {
      setEditingSupplier(null)
      setFormData({
        code: "",
        name: "",
        companyName: "",
        vatNumber: "",
        address: "",
        contactPerson: "",
        phone: "",
        email: "",
        website: "",
        apiEnabled: false,
        feedType: "manual",
        feedUrl: "",
        feedSchedule: "daily",
        supportsDropshipping: false,
        dropshipEmail: "",
        notes: "",
      })
    }
    setDialogOpen(true)
  }

  const openStockDialog = (supplier: Supplier) => {
    setSelectedSupplier(supplier)
    fetchVirtualStock(supplier.id)
    setStockDialogOpen(true)
  }

  const handleSubmit = async () => {
    if (!formData.code || !formData.name) {
      toast.error("Код и име са задължителни")
      return
    }

    try {
      const method = editingSupplier ? "PUT" : "POST"
      const body = editingSupplier ? { ...formData, id: editingSupplier.id } : formData

      const response = await fetch("/api/wms/suppliers", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      })

      const data = await response.json()

      if (data.success) {
        toast.success(editingSupplier ? "Доставчикът е обновен" : "Доставчикът е добавен")
        setDialogOpen(false)
        fetchSuppliers()
      } else {
        toast.error(data.error || "Грешка при запазване")
      }
    } catch (error) {
      console.error("[v0] Error saving supplier:", error)
      toast.error("Грешка при запазване на доставчика")
    }
  }

  const handleImportStock = async () => {
    if (!selectedSupplier) return

    try {
      toast.info("Импортиране на наличности...")

      // In real implementation, this would fetch from supplier API or parse CSV/XML
      const mockStockData = [
        {
          supplierSku: "SUPP-001",
          name: "Примерен продукт 1",
          mpn: "MPN-001",
          ean: "1234567890123",
          quantity: 50,
          price: 25.5,
        },
        {
          supplierSku: "SUPP-002",
          name: "Примерен продукт 2",
          mpn: "MPN-002",
          ean: "9876543210987",
          quantity: 30,
          price: 45.0,
        },
      ]

      const response = await fetch(`/api/wms/suppliers/${selectedSupplier.id}/stock`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ stockData: mockStockData }),
      })

      const data = await response.json()

      if (data.success) {
        toast.success(
          `Импортирани: ${data.stats.imported}, Обновени: ${data.stats.updated}, Съпоставени: ${data.stats.matched}`,
        )
        fetchVirtualStock(selectedSupplier.id)
      } else {
        toast.error(data.error || "Грешка при импорт")
      }
    } catch (error) {
      console.error("[v0] Error importing stock:", error)
      toast.error("Грешка при импорт на наличности")
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Управление на доставчици</h1>
          <p className="text-muted-foreground">Добавяйте доставчици и управлявайте виртуални складове</p>
        </div>
        <Button onClick={() => openDialog()} className="bg-blue-600 hover:bg-blue-700">
          <Plus className="mr-2 h-4 w-4" />
          Добави доставчик
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {suppliers.map((supplier) => (
          <Card key={supplier.id} className="hover:shadow-lg transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <div className="flex items-center gap-2">
                <Truck className="h-5 w-5 text-blue-600" />
                <div>
                  <CardTitle className="text-lg font-semibold">{supplier.name}</CardTitle>
                  <p className="text-xs text-muted-foreground font-mono">{supplier.code}</p>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              {supplier.company_name && <p className="text-sm text-muted-foreground">{supplier.company_name}</p>}

              <div className="flex items-center gap-2">
                <Package className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm">{supplier.product_count} продукта</span>
              </div>

              <div className="flex gap-2 flex-wrap">
                {supplier.api_enabled && (
                  <Badge variant="default" className="bg-green-600">
                    API активно
                  </Badge>
                )}
                {supplier.supports_dropshipping && (
                  <Badge variant="secondary" className="bg-purple-100 text-purple-800">
                    Drop-shipping
                  </Badge>
                )}
              </div>

              {supplier.last_sync_at && (
                <p className="text-xs text-muted-foreground">
                  Последна синхронизация: {new Date(supplier.last_sync_at).toLocaleString("bg-BG")}
                </p>
              )}

              <div className="flex gap-2 pt-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1 bg-transparent"
                  onClick={() => openStockDialog(supplier)}
                >
                  <Cloud className="mr-2 h-3 w-3" />
                  Виртуален склад
                </Button>
                <Button variant="outline" size="sm" onClick={() => openDialog(supplier)}>
                  <Edit className="h-3 w-3" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingSupplier ? "Редактиране на доставчик" : "Добавяне на нов доставчик"}</DialogTitle>
            <DialogDescription>Попълнете информацията за доставчика</DialogDescription>
          </DialogHeader>

          <Tabs defaultValue="general">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="general">Основни</TabsTrigger>
              <TabsTrigger value="integration">Интеграция</TabsTrigger>
              <TabsTrigger value="dropship">Drop-shipping</TabsTrigger>
            </TabsList>

            <TabsContent value="general" className="space-y-4 mt-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="code">Код *</Label>
                  <Input
                    id="code"
                    placeholder="напр. HUSQ, STIHL"
                    value={formData.code}
                    onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                    disabled={!!editingSupplier}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="name">Име *</Label>
                  <Input
                    id="name"
                    placeholder="напр. Husqvarna България"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="companyName">Фирма</Label>
                  <Input
                    id="companyName"
                    placeholder="Пълно име на фирмата"
                    value={formData.companyName}
                    onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="vatNumber">ДДС номер</Label>
                  <Input
                    id="vatNumber"
                    placeholder="BG123456789"
                    value={formData.vatNumber}
                    onChange={(e) => setFormData({ ...formData, vatNumber: e.target.value })}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="address">Адрес</Label>
                <Input
                  id="address"
                  placeholder="Пълен адрес"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="contactPerson">Контактно лице</Label>
                  <Input
                    id="contactPerson"
                    value={formData.contactPerson}
                    onChange={(e) => setFormData({ ...formData, contactPerson: e.target.value })}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="phone">Телефон</Label>
                  <Input
                    id="phone"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email">Имейл</Label>
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  />
                </div>
              </div>
            </TabsContent>

            <TabsContent value="integration" className="space-y-4 mt-4">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="apiEnabled"
                  checked={formData.apiEnabled}
                  onCheckedChange={(checked) => setFormData({ ...formData, apiEnabled: !!checked })}
                />
                <Label htmlFor="apiEnabled" className="cursor-pointer">
                  Активирай API интеграция
                </Label>
              </div>

              <div className="space-y-2">
                <Label htmlFor="feedType">Тип интеграция</Label>
                <Select
                  value={formData.feedType}
                  onValueChange={(value) => setFormData({ ...formData, feedType: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="manual">Ръчно въвеждане</SelectItem>
                    <SelectItem value="api">API (Реално време)</SelectItem>
                    <SelectItem value="xml">XML Feed</SelectItem>
                    <SelectItem value="csv">CSV Feed</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {formData.feedType !== "manual" && (
                <>
                  <div className="space-y-2">
                    <Label htmlFor="feedUrl">URL на Feed</Label>
                    <Input
                      id="feedUrl"
                      placeholder="https://supplier.com/feed.xml"
                      value={formData.feedUrl}
                      onChange={(e) => setFormData({ ...formData, feedUrl: e.target.value })}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="feedSchedule">График на синхронизация</Label>
                    <Select
                      value={formData.feedSchedule}
                      onValueChange={(value) => setFormData({ ...formData, feedSchedule: value })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="realtime">Реално време</SelectItem>
                        <SelectItem value="hourly">Всеки час</SelectItem>
                        <SelectItem value="daily">Дневно</SelectItem>
                        <SelectItem value="weekly">Седмично</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </>
              )}
            </TabsContent>

            <TabsContent value="dropship" className="space-y-4 mt-4">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="supportsDropshipping"
                  checked={formData.supportsDropshipping}
                  onCheckedChange={(checked) => setFormData({ ...formData, supportsDropshipping: !!checked })}
                />
                <Label htmlFor="supportsDropshipping" className="cursor-pointer">
                  Поддържа директна доставка (Drop-shipping)
                </Label>
              </div>

              {formData.supportsDropshipping && (
                <>
                  <div className="space-y-2">
                    <Label htmlFor="dropshipEmail">Имейл за изпращане на етикети</Label>
                    <Input
                      id="dropshipEmail"
                      type="email"
                      placeholder="orders@supplier.com"
                      value={formData.dropshipEmail}
                      onChange={(e) => setFormData({ ...formData, dropshipEmail: e.target.value })}
                    />
                    <p className="text-xs text-muted-foreground">
                      На този имейл ще се изпращат товарителниците за директна доставка
                    </p>
                  </div>

                  <Card className="bg-blue-50 border-blue-200">
                    <CardContent className="pt-4">
                      <h4 className="font-semibold text-sm mb-2">Как работи Drop-shipping?</h4>
                      <ul className="text-xs space-y-1 text-muted-foreground">
                        <li>• Системата генерира товарителница с вашата фирма като подател</li>
                        <li>• Адресът за вземане е склада на доставчика</li>
                        <li>• Наложеният платеж се изплаща на вашата сметка</li>
                        <li>• Доставчикът получава етикета по имейл и го лепи на кашона</li>
                      </ul>
                    </CardContent>
                  </Card>
                </>
              )}
            </TabsContent>
          </Tabs>

          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              Отказ
            </Button>
            <Button onClick={handleSubmit} className="bg-blue-600 hover:bg-blue-700">
              {editingSupplier ? "Запази промените" : "Добави доставчик"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={stockDialogOpen} onOpenChange={setStockDialogOpen}>
        <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Виртуален склад: {selectedSupplier?.name}</DialogTitle>
            <DialogDescription>Наличности от доставчика (не са във вашия физически склад)</DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">{virtualStock.length} артикула във виртуалния склад</p>
              <Button onClick={handleImportStock} size="sm" className="bg-green-600 hover:bg-green-700">
                <Upload className="mr-2 h-4 w-4" />
                Синхронизирай наличности
              </Button>
            </div>

            <div className="border rounded-lg divide-y max-h-96 overflow-y-auto">
              {virtualStock.length === 0 ? (
                <div className="p-8 text-center text-muted-foreground">
                  <FileText className="h-12 w-12 mx-auto mb-3 opacity-50" />
                  <p>Няма налични продукти във виртуалния склад</p>
                  <p className="text-xs mt-1">Използвайте "Синхронизирай наличности" за импорт</p>
                </div>
              ) : (
                virtualStock.map((item) => (
                  <div key={item.id} className="p-4 flex items-center justify-between hover:bg-muted/50">
                    <div className="flex-1">
                      <p className="font-medium">{item.supplier_product_name}</p>
                      <div className="flex items-center gap-3 text-sm text-muted-foreground mt-1">
                        <span className="font-mono">{item.supplier_sku}</span>
                        {item.mpn && (
                          <>
                            <span>•</span>
                            <span>MPN: {item.mpn}</span>
                          </>
                        )}
                        {item.our_sku && (
                          <>
                            <span>•</span>
                            <Badge variant="outline" className="text-xs">
                              Нашият SKU: {item.our_sku}
                            </Badge>
                          </>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-6">
                      <div className="text-right">
                        <p className="font-semibold">{item.quantity} бр</p>
                        <p className="text-xs text-muted-foreground">{item.price.toFixed(2)} лв</p>
                      </div>
                      <Badge
                        variant={item.availability_status === "in_stock" ? "default" : "secondary"}
                        className={item.availability_status === "in_stock" ? "bg-green-600" : ""}
                      >
                        {item.availability_status === "in_stock" ? "Наличен" : "Изчерпан"}
                      </Badge>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
