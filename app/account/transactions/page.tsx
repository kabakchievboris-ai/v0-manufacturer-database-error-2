"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ArrowLeft, CreditCard, AlertCircle } from "lucide-react"
import Link from "next/link"
import { useAuth } from "@/components/auth-provider"

interface Transaction {
  id: string
  date: string
  amount: number
  type: string
  status: string
  orderId?: string
}

export default function TransactionsPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const { user } = useAuth()

  useEffect(() => {
    const fetchTransactions = async () => {
      try {
        setLoading(true)
        // In a real app, this would fetch from an API
        // For now, we'll just simulate an empty list
        setTransactions([])
        setLoading(false)
      } catch (err) {
        console.error("Error fetching transactions:", err)
        setError("Възникна грешка при зареждане на транзакциите.")
        setLoading(false)
      }
    }

    fetchTransactions()
  }, [user?.email])

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case "completed":
      case "успешна":
        return "text-green-600"
      case "pending":
      case "в процес":
        return "text-yellow-600"
      case "failed":
      case "неуспешна":
        return "text-red-600"
      default:
        return "text-gray-600"
    }
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex items-center mb-6">
        <Link href="/account">
          <Button variant="ghost" size="sm" className="mr-2">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Назад
          </Button>
        </Link>
        <h1 className="text-3xl font-bold">Вашите транзакции</h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>История на транзакциите</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center items-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
            </div>
          ) : error ? (
            <div className="flex justify-center items-center py-8 text-red-500">
              <AlertCircle className="h-5 w-5 mr-2" />
              <p>{error}</p>
            </div>
          ) : transactions.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-3 px-4">ID</th>
                    <th className="text-left py-3 px-4">Дата</th>
                    <th className="text-left py-3 px-4">Сума</th>
                    <th className="text-left py-3 px-4">Тип</th>
                    <th className="text-left py-3 px-4">Статус</th>
                    <th className="text-left py-3 px-4">Поръчка</th>
                  </tr>
                </thead>
                <tbody>
                  {transactions.map((transaction) => (
                    <tr key={transaction.id} className="border-b hover:bg-gray-50">
                      <td className="py-3 px-4">{transaction.id}</td>
                      <td className="py-3 px-4">{transaction.date}</td>
                      <td className="py-3 px-4">{transaction.amount.toFixed(2)} лв.</td>
                      <td className="py-3 px-4">{transaction.type}</td>
                      <td className={`py-3 px-4 ${getStatusColor(transaction.status)}`}>{transaction.status}</td>
                      <td className="py-3 px-4">
                        {transaction.orderId ? (
                          <Link href={`/order/${transaction.orderId}`} className="text-blue-500 hover:underline">
                            #{transaction.orderId}
                          </Link>
                        ) : (
                          "-"
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <CreditCard className="h-16 w-16 text-gray-400 mb-4" />
              <h3 className="text-xl font-medium mb-2">Нямате транзакции</h3>
              <p className="text-gray-500 max-w-md">
                Тук ще се показват всички ваши транзакции, след като направите поръчка.
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
