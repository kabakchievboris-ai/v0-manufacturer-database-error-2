"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Warehouse, Plus, Edit, MapPin, Phone, User, Package, Building2, Cloud } from "lucide-react"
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

interface WarehouseData {
  id: number
  code: string
  name: string
  type: string
  address: string | null
  manager_name: string | null
  contact_phone: string | null
  contact_email: string | null
  is_active: boolean
  is_virtual: boolean
  supplier_id: number | null
  notes: string | null
  created_at: string
  product_count: number
  total_items: number
}

interface LocationData {
  id: number
  warehouse_id: number
  location_code: string
  description: string | null
  is_active: boolean
  product_count: number
  total_items: number
}

export default function WarehousesPage() {
  const [warehouses, setWarehouses] = useState<WarehouseData[]>([])
  const [selectedWarehouse, setSelectedWarehouse] = useState<WarehouseData | null>(null)
  const [locations, setLocations] = useState<LocationData[]>([])
  const [dialogOpen, setDialogOpen] = useState(false)
  const [locationDialogOpen, setLocationDialogOpen] = useState(false)
  const [editingWarehouse, setEditingWarehouse] = useState<WarehouseData | null>(null)
  const [loading, setLoading] = useState(false)

  const [formData, setFormData] = useState({
    code: "",
    name: "",
    type: "main",
    address: "",
    managerName: "",
    contactPhone: "",
    contactEmail: "",
    isVirtual: false,
    notes: "",
  })

  const [locationFormData, setLocationFormData] = useState({
    locationCode: "",
    description: "",
  })

  useEffect(() => {
    fetchWarehouses()
  }, [])

  const fetchWarehouses = async () => {
    try {
      setLoading(true)
      const response = await fetch("/api/warehouses")
      const data = await response.json()
      if (data.success) {
        setWarehouses(data.warehouses)
      }
    } catch (error) {
      console.error("[v0] Error fetching warehouses:", error)
      toast.error("Грешка при зареждане на складовете")
    } finally {
      setLoading(false)
    }
  }

  const fetchLocations = async (warehouseId: number) => {
    try {
      const response = await fetch(`/api/warehouses/${warehouseId}/locations`)
      const data = await response.json()
      if (data.success) {
        setLocations(data.locations)
      }
    } catch (error) {
      console.error("[v0] Error fetching locations:", error)
      toast.error("Грешка при зареждане на локациите")
    }
  }

  const openDialog = (warehouse?: WarehouseData) => {
    if (warehouse) {
      setEditingWarehouse(warehouse)
      setFormData({
        code: warehouse.code,
        name: warehouse.name,
        type: warehouse.type,
        address: warehouse.address || "",
        managerName: warehouse.manager_name || "",
        contactPhone: warehouse.contact_phone || "",
        contactEmail: warehouse.contact_email || "",
        isVirtual: warehouse.is_virtual,
        notes: warehouse.notes || "",
      })
    } else {
      setEditingWarehouse(null)
      setFormData({
        code: "",
        name: "",
        type: "main",
        address: "",
        managerName: "",
        contactPhone: "",
        contactEmail: "",
        isVirtual: false,
        notes: "",
      })
    }
    setDialogOpen(true)
  }

  const handleSubmit = async () => {
    if (!formData.code || !formData.name) {
      toast.error("Код и име са задължителни")
      return
    }

    try {
      const method = editingWarehouse ? "PUT" : "POST"
      const body = editingWarehouse ? { ...formData, id: editingWarehouse.id } : formData

      const response = await fetch("/api/warehouses", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      })

      const data = await response.json()

      if (data.success) {
        toast.success(editingWarehouse ? "Складът е обновен" : "Складът е добавен")
        setDialogOpen(false)
        fetchWarehouses()
      } else {
        toast.error(data.error || "Грешка при запазване")
      }
    } catch (error) {
      console.error("[v0] Error saving warehouse:", error)
      toast.error("Грешка при запазване на склада")
    }
  }

  const openLocationDialog = (warehouse: WarehouseData) => {
    setSelectedWarehouse(warehouse)
    fetchLocations(warehouse.id)
    setLocationFormData({ locationCode: "", description: "" })
    setLocationDialogOpen(true)
  }

  const handleAddLocation = async () => {
    if (!selectedWarehouse || !locationFormData.locationCode) {
      toast.error("Кодът на локацията е задължителен")
      return
    }

    try {
      const response = await fetch(`/api/warehouses/${selectedWarehouse.id}/locations`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(locationFormData),
      })

      const data = await response.json()

      if (data.success) {
        toast.success("Локацията е добавена")
        setLocationFormData({ locationCode: "", description: "" })
        fetchLocations(selectedWarehouse.id)
      } else {
        toast.error(data.error || "Грешка при добавяне на локация")
      }
    } catch (error) {
      console.error("[v0] Error adding location:", error)
      toast.error("Грешка при добавяне на локация")
    }
  }

  const getWarehouseIcon = (type: string) => {
    switch (type) {
      case "main":
        return <Building2 className="h-5 w-5" />
      case "satellite":
        return <Warehouse className="h-5 w-5" />
      case "virtual":
        return <Cloud className="h-5 w-5" />
      default:
        return <Package className="h-5 w-5" />
    }
  }

  const getTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      main: "Главен склад",
      satellite: "Сателитен склад",
      shop: "Магазин",
      service: "Сервизна зона",
      virtual: "Виртуален склад",
    }
    return labels[type] || type
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Управление на складове</h1>
          <p className="text-muted-foreground">
            Добавяйте и управлявайте складове, локации и виртуални складове от доставчици
          </p>
        </div>
        <Button onClick={() => openDialog()} className="bg-blue-600 hover:bg-blue-700">
          <Plus className="mr-2 h-4 w-4" />
          Добави склад
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {warehouses.map((warehouse) => (
          <Card key={warehouse.id} className="hover:shadow-lg transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <div className="flex items-center gap-2">
                {getWarehouseIcon(warehouse.type)}
                <div>
                  <CardTitle className="text-lg font-semibold">{warehouse.name}</CardTitle>
                  <p className="text-xs text-muted-foreground font-mono">{warehouse.code}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {warehouse.is_virtual ? (
                  <Badge variant="secondary" className="bg-purple-100 text-purple-800">
                    Виртуален
                  </Badge>
                ) : warehouse.is_active ? (
                  <Badge className="bg-green-600">Активен</Badge>
                ) : (
                  <Badge variant="secondary">Неактивен</Badge>
                )}
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">{getTypeLabel(warehouse.type)}</span>
              </div>

              <div className="grid grid-cols-2 gap-2 py-2 border-y">
                <div>
                  <p className="text-2xl font-bold">{warehouse.product_count || 0}</p>
                  <p className="text-xs text-muted-foreground">Продукта</p>
                </div>
                <div>
                  <p className="text-2xl font-bold">{warehouse.total_items || 0}</p>
                  <p className="text-xs text-muted-foreground">Артикула</p>
                </div>
              </div>

              {warehouse.address && (
                <div className="flex items-start gap-2">
                  <MapPin className="h-4 w-4 text-muted-foreground mt-0.5 flex-shrink-0" />
                  <span className="text-sm">{warehouse.address}</span>
                </div>
              )}

              {warehouse.manager_name && (
                <div className="flex items-center gap-2">
                  <User className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">{warehouse.manager_name}</span>
                </div>
              )}

              {warehouse.contact_phone && (
                <div className="flex items-center gap-2">
                  <Phone className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">{warehouse.contact_phone}</span>
                </div>
              )}

              <div className="flex gap-2 pt-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1 bg-transparent"
                  onClick={() => openLocationDialog(warehouse)}
                >
                  <MapPin className="mr-2 h-3 w-3" />
                  Локации
                </Button>
                <Button variant="outline" size="sm" onClick={() => openDialog(warehouse)}>
                  <Edit className="h-3 w-3" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingWarehouse ? "Редактиране на склад" : "Добавяне на нов склад"}</DialogTitle>
            <DialogDescription>Попълнете информацията за складовата локация</DialogDescription>
          </DialogHeader>

          <div className="grid gap-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="code">Код на склада *</Label>
                <Input
                  id="code"
                  placeholder="напр. MAIN, SAT-A, SHOP"
                  value={formData.code}
                  onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                  disabled={!!editingWarehouse}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="name">Име на склада *</Label>
                <Input
                  id="name"
                  placeholder="напр. Главен склад София"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="type">Тип склад</Label>
              <Select value={formData.type} onValueChange={(value) => setFormData({ ...formData, type: value })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="main">Главен склад</SelectItem>
                  <SelectItem value="satellite">Сателитен склад</SelectItem>
                  <SelectItem value="shop">Магазин</SelectItem>
                  <SelectItem value="service">Сервизна зона</SelectItem>
                  <SelectItem value="virtual">Виртуален склад</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="address">Адрес</Label>
              <Input
                id="address"
                placeholder="Пълен адрес на склада"
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="managerName">Мениджър</Label>
                <Input
                  id="managerName"
                  placeholder="Име на отговорник"
                  value={formData.managerName}
                  onChange={(e) => setFormData({ ...formData, managerName: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="contactPhone">Телефон</Label>
                <Input
                  id="contactPhone"
                  placeholder="+359 XXX XXX XXX"
                  value={formData.contactPhone}
                  onChange={(e) => setFormData({ ...formData, contactPhone: e.target.value })}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="contactEmail">Имейл</Label>
              <Input
                id="contactEmail"
                type="email"
                placeholder="email@example.com"
                value={formData.contactEmail}
                onChange={(e) => setFormData({ ...formData, contactEmail: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="notes">Бележки</Label>
              <Textarea
                id="notes"
                placeholder="Допълнителна информация..."
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              Отказ
            </Button>
            <Button onClick={handleSubmit} className="bg-blue-600 hover:bg-blue-700">
              {editingWarehouse ? "Запази промените" : "Добави склад"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={locationDialogOpen} onOpenChange={setLocationDialogOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Локации в {selectedWarehouse?.name}</DialogTitle>
            <DialogDescription>Управление на конкретни локации (рафтове, зони) в склада</DialogDescription>
          </DialogHeader>

          <Tabs defaultValue="list">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="list">Списък локации</TabsTrigger>
              <TabsTrigger value="add">Добави нова</TabsTrigger>
            </TabsList>

            <TabsContent value="list" className="space-y-3 mt-4">
              {locations.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">Няма добавени локации в този склад</p>
              ) : (
                locations.map((location) => (
                  <Card key={location.id}>
                    <CardContent className="flex items-center justify-between p-4">
                      <div>
                        <p className="font-semibold font-mono">{location.location_code}</p>
                        {location.description && (
                          <p className="text-sm text-muted-foreground">{location.description}</p>
                        )}
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <p className="text-sm font-medium">{location.product_count} продукта</p>
                          <p className="text-xs text-muted-foreground">{location.total_items} артикула</p>
                        </div>
                        <Badge variant={location.is_active ? "default" : "secondary"}>
                          {location.is_active ? "Активна" : "Неактивна"}
                        </Badge>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </TabsContent>

            <TabsContent value="add" className="space-y-4 mt-4">
              <div className="space-y-2">
                <Label htmlFor="locationCode">Код на локацията *</Label>
                <Input
                  id="locationCode"
                  placeholder="напр. A-12, Рафт-3, Зона-Б"
                  value={locationFormData.locationCode}
                  onChange={(e) => setLocationFormData({ ...locationFormData, locationCode: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="locationDescription">Описание</Label>
                <Textarea
                  id="locationDescription"
                  placeholder="Допълнителна информация за локацията..."
                  value={locationFormData.description}
                  onChange={(e) => setLocationFormData({ ...locationFormData, description: e.target.value })}
                />
              </div>

              <Button onClick={handleAddLocation} className="w-full bg-blue-600 hover:bg-blue-700">
                <Plus className="mr-2 h-4 w-4" />
                Добави локация
              </Button>
            </TabsContent>
          </Tabs>
        </DialogContent>
      </Dialog>
    </div>
  )
}
