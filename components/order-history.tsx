"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Search, Filter, ShoppingBag, ArrowLeft } from "lucide-react"
import { useToast } from "@/components/ui/use-toast"

export default function OrderHistory() {
  const router = useRouter()
  const [searchTerm, setSearchTerm] = useState("")
  const [filterStatus, setFilterStatus] = useState("all")
  const [orders, setOrders] = useState([])

  const { toast } = useToast()

  const handleFilter = () => {
    toast({
      title: "Филтър приложен",
      description: `Филтриране на поръчки по статус: ${filterStatus === "all" ? "Всички" : filterStatus}`,
      variant: "success",
    })

    // In a real implementation, you would fetch filtered orders from your API
    console.log("Filtering orders by status:", filterStatus)
  }

  // Тук бихте заредили поръчките от API
  // useEffect(() => {
  //   async function fetchOrders() {
  //     const response = await fetch('/api/orders')
  //     const data = await response.json()
  //     setOrders(data)
  //   }
  //   fetchOrders()
  // }, [])

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => router.push("/account")}
              className="hover:bg-gray-100 -ml-2"
              aria-label="Назад към акаунта"
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div>
              <CardTitle>История на поръчките</CardTitle>
              <CardDescription>Преглед на всички ваши поръчки</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col md:flex-row gap-4 mb-6">
            <div className="relative flex-grow">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500 h-4 w-4" />
              <Input
                placeholder="Търсене по номер на поръчка"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="flex gap-2">
              <Select value={filterStatus} onValueChange={setFilterStatus}>
                <SelectTrigger className="w-[180px]">
                  <div className="flex items-center gap-2">
                    <Filter className="h-4 w-4" />
                    <SelectValue placeholder="Филтрирай по статус" />
                  </div>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Всички поръчки</SelectItem>
                  <SelectItem value="processing">В обработка</SelectItem>
                  <SelectItem value="shipped">Изпратена</SelectItem>
                  <SelectItem value="delivered">Доставена</SelectItem>
                  <SelectItem value="cancelled">Отказана</SelectItem>
                </SelectContent>
              </Select>
              <Button variant="outline" onClick={handleFilter}>
                Филтрирай
              </Button>
            </div>
          </div>

          {orders.length > 0 ? (
            <div className="space-y-4">
              {/* Тук бихте показали списъка с поръчки */}
              <p>Списък с поръчки ще бъде показан тук</p>
            </div>
          ) : (
            <div className="text-center py-12">
              <ShoppingBag className="h-12 w-12 mx-auto text-gray-400 mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-1">Нямате поръчки</h3>
              <p className="text-gray-500 mb-4">Все още не сте направили поръчка.</p>
              <Button asChild>
                <a href="/catalog">Разгледайте продуктите</a>
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
