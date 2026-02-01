"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { ArrowLeft, FileText, Download, Eye } from "lucide-react"
import Link from "next/link"
import { useAuth } from "@/components/auth-provider"

export default function DownloadsPage() {
  const [invoices, setInvoices] = useState([])
  const [loading, setLoading] = useState(true)
  const { user } = useAuth()

  useEffect(() => {
    const fetchInvoices = async () => {
      try {
        setLoading(true)
        // In a real app, you would fetch invoices from an API
        // For now, we'll just simulate an empty list or sample data

        // Simulate API call delay
        await new Promise((resolve) => setTimeout(resolve, 500))

        // Sample data - in production, this would come from your API
        const sampleInvoices = []

        setInvoices(sampleInvoices)
      } catch (error) {
        console.error("Error fetching invoices:", error)
      } finally {
        setLoading(false)
      }
    }

    if (user) {
      fetchInvoices()
    } else {
      setLoading(false)
    }
  }, [user])

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex items-center mb-6">
        <Link href="/account">
          <Button variant="ghost" size="sm" className="mr-2">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Назад
          </Button>
        </Link>
        <h1 className="text-3xl font-bold">Свалени файлове</h1>
      </div>

      <Card>
        <CardContent className="p-6">
          {loading ? (
            <div className="flex justify-center items-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
            </div>
          ) : invoices.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-3 px-4">Номер на поръчка</th>
                    <th className="text-left py-3 px-4">Дата</th>
                    <th className="text-left py-3 px-4">Сума</th>
                    <th className="text-right py-3 px-4">Действия</th>
                  </tr>
                </thead>
                <tbody>
                  {invoices.map((invoice) => (
                    <tr key={invoice.id} className="border-b hover:bg-gray-50">
                      <td className="py-3 px-4">{invoice.orderNumber}</td>
                      <td className="py-3 px-4">{invoice.date}</td>
                      <td className="py-3 px-4">{invoice.amount} лв.</td>
                      <td className="py-3 px-4 text-right">
                        <Button variant="outline" size="sm" className="mr-2">
                          <Eye className="h-4 w-4 mr-1" />
                          Преглед
                        </Button>
                        <Button variant="outline" size="sm">
                          <Download className="h-4 w-4 mr-1" />
                          Изтегли
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-12">
              <FileText className="h-16 w-16 text-gray-300 mb-4" />
              <p className="text-xl font-medium text-gray-500">Нямате свалени файлове</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
