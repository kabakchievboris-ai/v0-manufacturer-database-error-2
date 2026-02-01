"use client"

import { useState, useEffect } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Wrench, Plus, Clock, CheckCircle2, Package, Search, AlertCircle } from "lucide-react"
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

interface ServiceTicket {
  id: number
  ticket_number: string
  customer_name: string
  customer_phone: string
  customer_email: string | null
  product_id: number | null
  product_name: string | null
  serial_number: string | null
  brand: string | null
  model: string | null
  warranty_status: string
  problem_description: string
  status: string
  received_at: string
  estimated_cost: number | null
  final_cost: number | null
  parts_used_count: number
}

interface ServicePart {
  id: number
  product_id: number
  product_name: string
  sku: string
  quantity: number
  unit_price: number
  warehouse_name: string
  issued_at: string
}

export default function ServicePage() {
  const [tickets, setTickets] = useState<ServiceTicket[]>([])
  const [selectedTicket, setSelectedTicket] = useState<ServiceTicket | null>(null)
  const [serviceParts, setServiceParts] = useState<ServicePart[]>([])
  const [dialogOpen, setDialogOpen] = useState(false)
  const [partsDialogOpen, setPartsDialogOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [searchTerm, setSearchTerm] = useState("")
  const [filterStatus, setFilterStatus] = useState<string>("all")

  const [formData, setFormData] = useState({
    customerName: "",
    customerPhone: "",
    customerEmail: "",
    brand: "",
    model: "",
    serialNumber: "",
    purchaseDate: "",
    problemDescription: "",
    estimatedCost: "",
  })

  useEffect(() => {
    fetchTickets()
  }, [filterStatus])

  const fetchTickets = async () => {
    try {
      setLoading(true)
      const params = new URLSearchParams()
      if (filterStatus !== "all") params.append("status", filterStatus)
      if (searchTerm) params.append("search", searchTerm)

      const response = await fetch(`/api/wms/service/tickets?${params}`)
      const data = await response.json()
      if (data.success && Array.isArray(data.tickets)) {
        setTickets(data.tickets)
      } else {
        setTickets([])
        if (!data.success) {
          toast.error("Грешка при зареждане на заявките")
        }
      }
    } catch (error) {
      console.error("[v0] Error fetching tickets:", error)
      toast.error("Грешка при зареждане на заявките")
      setTickets([])
    } finally {
      setLoading(false)
    }
  }

  const fetchServiceParts = async (ticketId: number) => {
    try {
      const response = await fetch(`/api/wms/service/tickets/${ticketId}/parts`)
      const data = await response.json()
      if (data.success && Array.isArray(data.parts)) {
        setServiceParts(data.parts)
      } else {
        setServiceParts([])
      }
    } catch (error) {
      console.error("[v0] Error fetching service parts:", error)
      toast.error("Грешка при зареждане на частите")
      setServiceParts([])
    }
  }

  const openDialog = () => {
    setFormData({
      customerName: "",
      customerPhone: "",
      customerEmail: "",
      brand: "",
      model: "",
      serialNumber: "",
      purchaseDate: "",
      problemDescription: "",
      estimatedCost: "",
    })
    setDialogOpen(true)
  }

  const openPartsDialog = (ticket: ServiceTicket) => {
    setSelectedTicket(ticket)
    fetchServiceParts(ticket.id)
    setPartsDialogOpen(true)
  }

  const handleSubmit = async () => {
    if (!formData.customerName || !formData.customerPhone || !formData.problemDescription) {
      toast.error("Име, телефон и описание на проблема са задължителни")
      return
    }

    try {
      const response = await fetch("/api/wms/service/tickets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      })

      const data = await response.json()

      if (data.success) {
        toast.success(`Сервизна заявка ${data.ticket.ticket_number} е създадена`)
        setDialogOpen(false)
        fetchTickets()
      } else {
        toast.error(data.error || "Грешка при създаване")
      }
    } catch (error) {
      console.error("[v0] Error creating ticket:", error)
      toast.error("Грешка при създаване на заявка")
    }
  }

  const updateTicketStatus = async (ticketId: number, newStatus: string) => {
    try {
      const response = await fetch("/api/wms/service/tickets", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: ticketId, status: newStatus }),
      })

      const data = await response.json()

      if (data.success) {
        toast.success("Статусът е обновен")
        fetchTickets()
      } else {
        toast.error(data.error || "Грешка при обновяване")
      }
    } catch (error) {
      console.error("[v0] Error updating ticket:", error)
      toast.error("Грешка при обновяване на статуса")
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "received":
        return <Clock className="h-4 w-4" />
      case "diagnosed":
        return <AlertCircle className="h-4 w-4" />
      case "in_repair":
        return <Wrench className="h-4 w-4" />
      case "ready":
        return <CheckCircle2 className="h-4 w-4" />
      default:
        return <Package className="h-4 w-4" />
    }
  }

  const getStatusLabel = (status: string) => {
    const labels: Record<string, string> = {
      received: "Приета",
      diagnosed: "Диагностика",
      waiting_parts: "Чака части",
      in_repair: "В ремонт",
      ready: "Готова",
      delivered: "Предадена",
      cancelled: "Отказана",
    }
    return labels[status] || status
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "received":
        return "bg-blue-100 text-blue-800"
      case "diagnosed":
        return "bg-yellow-100 text-yellow-800"
      case "waiting_parts":
        return "bg-orange-100 text-orange-800"
      case "in_repair":
        return "bg-purple-100 text-purple-800"
      case "ready":
        return "bg-green-100 text-green-800"
      case "delivered":
        return "bg-gray-100 text-gray-800"
      case "cancelled":
        return "bg-red-100 text-red-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Сервизен модул</h1>
          <p className="text-muted-foreground">Управление на ремонти и изписване на части</p>
        </div>
        <Button onClick={openDialog} className="bg-blue-600 hover:bg-blue-700">
          <Plus className="mr-2 h-4 w-4" />
          Нова заявка
        </Button>
      </div>

      <div className="flex items-center gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Търси по номер, клиент, сериен номер..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") fetchTickets()
            }}
            className="pl-10"
          />
        </div>
        <Select value={filterStatus} onValueChange={setFilterStatus}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder="Всички статуси" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Всички статуси</SelectItem>
            <SelectItem value="received">Приети</SelectItem>
            <SelectItem value="diagnosed">Диагностика</SelectItem>
            <SelectItem value="waiting_parts">Чака части</SelectItem>
            <SelectItem value="in_repair">В ремонт</SelectItem>
            <SelectItem value="ready">Готови</SelectItem>
            <SelectItem value="delivered">Предадени</SelectItem>
          </SelectContent>
        </Select>
        <Button onClick={fetchTickets}>Търси</Button>
      </div>

      <div className="grid gap-4">
        {tickets.map((ticket) => (
          <Card key={ticket.id} className="hover:shadow-md transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-start justify-between">
                <div className="flex-1 space-y-3">
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-2">
                      {getStatusIcon(ticket.status)}
                      <span className="font-mono font-semibold">{ticket.ticket_number}</span>
                    </div>
                    <Badge className={getStatusColor(ticket.status)}>{getStatusLabel(ticket.status)}</Badge>
                    {ticket.warranty_status === "in_warranty" && (
                      <Badge variant="outline" className="border-green-500 text-green-700">
                        В гаранция
                      </Badge>
                    )}
                  </div>

                  <div>
                    <p className="font-semibold text-lg">{ticket.customer_name}</p>
                    <p className="text-sm text-muted-foreground">{ticket.customer_phone}</p>
                  </div>

                  {(ticket.brand || ticket.model || ticket.serial_number) && (
                    <div className="flex items-center gap-4 text-sm">
                      {ticket.brand && <span className="font-medium">{ticket.brand}</span>}
                      {ticket.model && <span>{ticket.model}</span>}
                      {ticket.serial_number && (
                        <span className="font-mono text-xs bg-muted px-2 py-1 rounded">
                          S/N: {ticket.serial_number}
                        </span>
                      )}
                    </div>
                  )}

                  <p className="text-sm text-muted-foreground">{ticket.problem_description}</p>

                  <div className="flex items-center gap-6 text-sm">
                    <div>
                      <span className="text-muted-foreground">Приета: </span>
                      <span>{new Date(ticket.received_at).toLocaleDateString("bg-BG")}</span>
                    </div>
                    {ticket.parts_used_count > 0 && (
                      <div>
                        <span className="text-muted-foreground">Използвани части: </span>
                        <span className="font-semibold">{ticket.parts_used_count}</span>
                      </div>
                    )}
                    {ticket.estimated_cost && (
                      <div>
                        <span className="text-muted-foreground">Прогнозна цена: </span>
                        <span className="font-semibold">{ticket.estimated_cost.toFixed(2)} лв</span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex flex-col gap-2 ml-4">
                  <Select value={ticket.status} onValueChange={(value) => updateTicketStatus(ticket.id, value)}>
                    <SelectTrigger className="w-40">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="received">Приета</SelectItem>
                      <SelectItem value="diagnosed">Диагностика</SelectItem>
                      <SelectItem value="waiting_parts">Чака части</SelectItem>
                      <SelectItem value="in_repair">В ремонт</SelectItem>
                      <SelectItem value="ready">Готова</SelectItem>
                      <SelectItem value="delivered">Предадена</SelectItem>
                      <SelectItem value="cancelled">Отказана</SelectItem>
                    </SelectContent>
                  </Select>

                  <Button variant="outline" size="sm" onClick={() => openPartsDialog(ticket)}>
                    <Package className="mr-2 h-3 w-3" />
                    Части
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Нова сервизна заявка</DialogTitle>
            <DialogDescription>Приемане на машина за ремонт</DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="customerName">Име на клиента *</Label>
                <Input
                  id="customerName"
                  placeholder="Иван Иванов"
                  value={formData.customerName}
                  onChange={(e) => setFormData({ ...formData, customerName: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="customerPhone">Телефон *</Label>
                <Input
                  id="customerPhone"
                  placeholder="+359 XXX XXX XXX"
                  value={formData.customerPhone}
                  onChange={(e) => setFormData({ ...formData, customerPhone: e.target.value })}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="customerEmail">Имейл (опционално)</Label>
              <Input
                id="customerEmail"
                type="email"
                placeholder="email@example.com"
                value={formData.customerEmail}
                onChange={(e) => setFormData({ ...formData, customerEmail: e.target.value })}
              />
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="brand">Марка</Label>
                <Input
                  id="brand"
                  placeholder="STIHL, Husqvarna"
                  value={formData.brand}
                  onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="model">Модел</Label>
                <Input
                  id="model"
                  placeholder="MS 440"
                  value={formData.model}
                  onChange={(e) => setFormData({ ...formData, model: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="serialNumber">Сериен номер</Label>
                <Input
                  id="serialNumber"
                  placeholder="SN123456"
                  value={formData.serialNumber}
                  onChange={(e) => setFormData({ ...formData, serialNumber: e.target.value })}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="purchaseDate">Дата на покупка</Label>
                <Input
                  id="purchaseDate"
                  type="date"
                  value={formData.purchaseDate}
                  onChange={(e) => setFormData({ ...formData, purchaseDate: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="estimatedCost">Прогнозна цена (лв)</Label>
                <Input
                  id="estimatedCost"
                  type="number"
                  step="0.01"
                  placeholder="0.00"
                  value={formData.estimatedCost}
                  onChange={(e) => setFormData({ ...formData, estimatedCost: e.target.value })}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="problemDescription">Описание на проблема *</Label>
              <Textarea
                id="problemDescription"
                placeholder="Подробно опишете какъв е проблемът с машината..."
                rows={4}
                value={formData.problemDescription}
                onChange={(e) => setFormData({ ...formData, problemDescription: e.target.value })}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              Отказ
            </Button>
            <Button onClick={handleSubmit} className="bg-blue-600 hover:bg-blue-700">
              Създай заявка
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={partsDialogOpen} onOpenChange={setPartsDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Използвани части: {selectedTicket?.ticket_number}</DialogTitle>
            <DialogDescription>Преглед и изписване на части за сервиз</DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            {serviceParts.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <Package className="h-12 w-12 mx-auto mb-3 opacity-50" />
                <p>Все още няма използвани части</p>
              </div>
            ) : (
              <div className="border rounded-lg divide-y">
                {serviceParts.map((part) => (
                  <div key={part.id} className="p-4 flex items-center justify-between">
                    <div>
                      <p className="font-semibold">{part.product_name}</p>
                      <p className="text-sm text-muted-foreground">
                        SKU: {part.sku} • От: {part.warehouse_name}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">
                        Изписана: {new Date(part.issued_at).toLocaleString("bg-BG")}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold">{part.quantity} бр</p>
                      <p className="text-sm text-muted-foreground">
                        {part.unit_price ? `${part.unit_price.toFixed(2)} лв` : "Без цена"}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="pt-4 border-t">
              <p className="text-sm text-muted-foreground">
                За да изпишете нови части, използвайте модула "Склад" {">"} "Сканер"
              </p>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
