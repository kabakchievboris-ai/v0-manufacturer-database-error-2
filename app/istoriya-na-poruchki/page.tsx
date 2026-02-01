"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Search, Filter, Eye, FileText, ShoppingBag, ArrowLeft } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import OrderDetailsModal from "@/components/order-details-modal"

// Типове данни
interface OrderItem {
  order_item_id: number
  product_id: number
  product_name: string
  quantity: number
  price: number
  total: number
  sku: string
}

interface Order {
  order_id: number
  created_at: string
  updated_at: string
  status: string
  total_amount: number
  payment_method: string
  shipping_method: string
  customer_name: string
  customer_email: string
  customer_phone: string
  shipping_address: string
  billing_address: string
  item_count: number
  items?: OrderItem[]
}

interface OrderDetails extends Order {
  items: OrderItem[]
}

export default function OrderHistoryPage() {
  const router = useRouter()
  const [orders, setOrders] = useState<Order[]>([])
  const [filteredOrders, setFilteredOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [selectedOrder, setSelectedOrder] = useState<OrderDetails | null>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)

  // Зареждане на поръчките
  useEffect(() => {
    const fetchOrders = async () => {
      try {
        setLoading(true)
        // В реална ситуация, userId ще идва от автентикацията
        const response = await fetch(`/api/user-orders?userId=1`)

        if (!response.ok) {
          throw new Error("Неуспешно зареждане на поръчките")
        }

        const data = await response.json()
        setOrders(data.orders || [])
        setFilteredOrders(data.orders || [])
      } catch (err) {
        setError("Възникна грешка при зареждане на поръчките. Моля, опитайте отново.")
        console.error("Error fetching orders:", err)
      } finally {
        setLoading(false)
      }
    }

    fetchOrders()
  }, [])

  // Филтриране на поръчките
  useEffect(() => {
    let result = orders

    // Филтриране по статус
    if (statusFilter !== "all") {
      result = result.filter((order) => order.status.toLowerCase() === statusFilter)
    }

    // Филтриране по търсене
    if (searchTerm) {
      result = result.filter((order) => order.order_id.toString().includes(searchTerm))
    }

    setFilteredOrders(result)
  }, [orders, statusFilter, searchTerm])

  // Зареждане на детайли за поръчка
  const loadOrderDetails = async (orderId: number) => {
    try {
      const response = await fetch("/api/user-orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ orderId }),
      })

      if (!response.ok) {
        throw new Error("Неуспешно зареждане на детайли за поръчката")
      }

      const data = await response.json()
      setSelectedOrder(data.order)
      setIsModalOpen(true)
    } catch (err) {
      console.error("Error fetching order details:", err)
      setError("Възникна грешка при зареждане на детайли за поръчката.")
    }
  }

  // Форматиране на дата
  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return new Intl.DateTimeFormat("bg-BG", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(date)
  }

  // Статус на поръчката
  const getStatusBadge = (status: string) => {
    switch (status.toLowerCase()) {
      case "delivered":
      case "доставена":
        return <Badge className="bg-green-500">Доставена</Badge>
      case "processing":
      case "обработва се":
        return <Badge className="bg-blue-500">Обработва се</Badge>
      case "shipped":
      case "изпратена":
        return <Badge className="bg-purple-500">Изпратена</Badge>
      case "cancelled":
      case "отказана":
        return <Badge className="bg-red-500">Отказана</Badge>
      default:
        return <Badge>{status}</Badge>
    }
  }

  // Форматиране на цена
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("bg-BG", {
      style: "currency",
      currency: "BGN",
    }).format(price)
  }

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-green-500"></div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative" role="alert">
          <strong className="font-bold">Грешка!</strong>
          <span className="block sm:inline"> {error}</span>
        </div>
        <Button className="mt-4" onClick={() => router.refresh()}>
          Опитайте отново
        </Button>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <div className="flex items-center gap-2 mb-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => router.push("/account")}
            className="hover:bg-gray-100"
            aria-label="Назад към акаунта"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="text-3xl font-bold">История на поръчките</h1>
        </div>
        <p className="text-gray-600">Преглед на всички ваши поръчки и техния статус</p>
      </div>

      {/* Филтри и търсене */}
      <div className="mb-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="relative w-full md:w-1/3">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
          <Input
            placeholder="Търсене по номер на поръчка"
            className="pl-10"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-full md:w-[200px]">
            <div className="flex items-center">
              <Filter className="mr-2" size={16} />
              <SelectValue placeholder="Филтър по статус" />
            </div>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Всички поръчки</SelectItem>
            <SelectItem value="delivered">Доставени</SelectItem>
            <SelectItem value="processing">Обработват се</SelectItem>
            <SelectItem value="shipped">Изпратени</SelectItem>
            <SelectItem value="cancelled">Отказани</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Списък с поръчки */}
      {filteredOrders.length === 0 ? (
        <div className="bg-white rounded-lg shadow-md p-8 text-center">
          <ShoppingBag className="mx-auto h-12 w-12 text-gray-400 mb-4" />
          <h3 className="text-lg font-medium mb-2">Нямате поръчки</h3>
          <p className="text-gray-500 mb-4">
            {searchTerm || statusFilter !== "all"
              ? "Няма поръчки, отговарящи на зададените критерии."
              : "Все още не сте направили поръчка."}
          </p>
          <Button onClick={() => router.push("/catalog")}>Разгледайте продуктите</Button>
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          {/* Заглавие на таблицата */}
          <div className="p-4 bg-gray-50 border-b hidden md:block">
            <div className="grid grid-cols-6 gap-4 font-medium text-gray-500">
              <div>Поръчка №</div>
              <div>Дата</div>
              <div>Статус</div>
              <div>Плащане</div>
              <div>Сума</div>
              <div className="text-right">Действия</div>
            </div>
          </div>

          {/* Редове с поръчки */}
          {filteredOrders.map((order) => (
            <div key={order.order_id} className="p-4 border-b hover:bg-gray-50">
              <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
                <div className="flex flex-col">
                  <span className="md:hidden font-medium text-gray-500">Поръчка №:</span>
                  <span className="font-medium">#{order.order_id}</span>
                  <span className="text-sm text-gray-500 md:hidden">{order.item_count} продукта</span>
                </div>

                <div className="flex flex-col">
                  <span className="md:hidden font-medium text-gray-500">Дата:</span>
                  <span>{formatDate(order.created_at)}</span>
                </div>

                <div className="flex flex-col">
                  <span className="md:hidden font-medium text-gray-500">Статус:</span>
                  {getStatusBadge(order.status)}
                </div>

                <div className="flex flex-col">
                  <span className="md:hidden font-medium text-gray-500">Плащане:</span>
                  <span>{order.payment_method}</span>
                </div>

                <div className="flex flex-col">
                  <span className="md:hidden font-medium text-gray-500">Сума:</span>
                  <span className="font-medium">{formatPrice(order.total_amount)}</span>
                </div>

                <div className="flex justify-start md:justify-end gap-2">
                  <Button variant="outline" size="sm" onClick={() => loadOrderDetails(order.order_id)}>
                    <Eye className="h-4 w-4 mr-1" />
                    <span className="hidden sm:inline">Детайли</span>
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      // Тук ще добавим функционалност за изтегляне на фактура
                      alert("Функционалността за изтегляне на фактура ще бъде добавена скоро!")
                    }}
                  >
                    <FileText className="h-4 w-4 mr-1" />
                    <span className="hidden sm:inline">Фактура</span>
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Модален прозорец с детайли за поръчката */}
      {selectedOrder && (
        <OrderDetailsModal
          order={selectedOrder}
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          formatPrice={formatPrice}
          formatDate={formatDate}
          getStatusBadge={getStatusBadge}
        />
      )}
    </div>
  )
}
