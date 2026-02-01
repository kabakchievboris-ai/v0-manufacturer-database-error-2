"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ArrowLeft, PackageX } from "lucide-react"
import { useAuth } from "@/components/auth-provider"

// Define the return item type
interface ReturnItem {
  id: string
  orderId: string
  productName: string
  returnDate: string
  reason: string
  status: "pending" | "approved" | "rejected"
}

export default function ReturnsPage() {
  const router = useRouter()
  const { user } = useAuth()
  const [returns, setReturns] = useState<ReturnItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchReturns = async () => {
      try {
        setLoading(true)
        // In a real app, this would fetch from an API
        // For now, we'll just simulate an empty list
        const mockReturns: ReturnItem[] = []
        setReturns(mockReturns)
      } catch (err) {
        console.error("Error fetching returns:", err)
        setError("Възникна грешка при зареждане на върнатите продукти.")
      } finally {
        setLoading(false)
      }
    }

    if (user) {
      fetchReturns()
    } else {
      setLoading(false)
    }
  }, [user])

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex items-center mb-6">
        <Button variant="ghost" size="sm" className="mr-2" onClick={() => router.push("/account")}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Назад
        </Button>
        <h1 className="text-3xl font-bold">Върната стока</h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>История на върнатите продукти</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
            </div>
          ) : error ? (
            <div className="text-center text-red-500 py-4">{error}</div>
          ) : returns.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-3 px-2">Поръчка №</th>
                    <th className="text-left py-3 px-2">Продукт</th>
                    <th className="text-left py-3 px-2">Дата на връщане</th>
                    <th className="text-left py-3 px-2">Причина</th>
                    <th className="text-left py-3 px-2">Статус</th>
                  </tr>
                </thead>
                <tbody>
                  {returns.map((item) => (
                    <tr key={item.id} className="border-b">
                      <td className="py-3 px-2">{item.orderId}</td>
                      <td className="py-3 px-2">{item.productName}</td>
                      <td className="py-3 px-2">{item.returnDate}</td>
                      <td className="py-3 px-2">{item.reason}</td>
                      <td className="py-3 px-2">
                        <span
                          className={`px-2 py-1 rounded-full text-xs ${
                            item.status === "approved"
                              ? "bg-green-100 text-green-800"
                              : item.status === "rejected"
                                ? "bg-red-100 text-red-800"
                                : "bg-yellow-100 text-yellow-800"
                          }`}
                        >
                          {item.status === "approved"
                            ? "Одобрено"
                            : item.status === "rejected"
                              ? "Отказано"
                              : "В процес"}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-8">
              <PackageX className="mx-auto h-12 w-12 text-gray-400 mb-3" />
              <h3 className="text-lg font-medium text-gray-900 mb-1">Нямате върната стока</h3>
              <p className="text-gray-500">Тук ще се показват продуктите, които сте върнали.</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
