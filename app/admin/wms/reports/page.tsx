"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { BarChart3, TrendingUp, AlertTriangle, Package, DollarSign, Warehouse } from "lucide-react"
import { toast } from "sonner"

interface WarehouseValuation {
  warehouse_id: number
  warehouse_name: string
  warehouse_code: string
  product_count: number
  total_items: number
  total_value_at_cost: number
  total_value_at_retail: number
}

interface LowStockItem {
  id: number
  sku: string
  name: string
  brand: string | null
  warehouse_name: string
  quantity: number
  available_quantity: number
  reorder_point: number
  supplier_name: string | null
}

export default function ReportsPage() {
  const [valuation, setValuation] = useState<WarehouseValuation[]>([])
  const [valuationTotals, setValuationTotals] = useState({
    total_items: 0,
    total_value_at_cost: 0,
    total_value_at_retail: 0,
  })
  const [lowStock, setLowStock] = useState<LowStockItem[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    fetchReports()
  }, [])

  const fetchReports = async () => {
    try {
      setLoading(true)

      // Fetch warehouse valuation
      const valuationRes = await fetch("/api/wms/reports/warehouse-valuation")
      const valuationData = await valuationRes.json()
      if (valuationData.success) {
        setValuation(valuationData.valuation)
        setValuationTotals(valuationData.totals)
      }

      // Fetch low stock
      const lowStockRes = await fetch("/api/wms/reports/low-stock")
      const lowStockData = await lowStockRes.json()
      if (lowStockData.success) {
        setLowStock(lowStockData.lowStock)
      }
    } catch (error) {
      console.error("[v0] Error fetching reports:", error)
      toast.error("Грешка при зареждане на отчетите")
    } finally {
      setLoading(false)
    }
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("bg-BG", {
      style: "currency",
      currency: "BGN",
    }).format(amount || 0)
  }

  const calculatePotentialProfit = () => {
    return valuationTotals.total_value_at_retail - valuationTotals.total_value_at_cost
  }

  const calculateMarginPercent = () => {
    if (valuationTotals.total_value_at_retail === 0) return 0
    return ((calculatePotentialProfit() / valuationTotals.total_value_at_retail) * 100).toFixed(1)
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Финансови отчети</h1>
        <p className="text-muted-foreground">Остойностяване на склада и анализ на наличности</p>
        <div className="mt-2">
          <Badge variant="destructive" className="bg-red-600">
            ADMIN ONLY - Видимо само за собственик
          </Badge>
        </div>
      </div>

      <Tabs defaultValue="valuation" className="space-y-6">
        <TabsList>
          <TabsTrigger value="valuation">
            <DollarSign className="mr-2 h-4 w-4" />
            Остойностяване
          </TabsTrigger>
          <TabsTrigger value="low-stock">
            <AlertTriangle className="mr-2 h-4 w-4" />
            Нисък запас
          </TabsTrigger>
          <TabsTrigger value="analytics">
            <BarChart3 className="mr-2 h-4 w-4" />
            Анализи
          </TabsTrigger>
        </TabsList>

        <TabsContent value="valuation" className="space-y-6">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Обща стойност (доставни цени)</CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{formatCurrency(valuationTotals.total_value_at_cost)}</div>
                <p className="text-xs text-muted-foreground">Пари затворени в стока</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Потенциален оборот</CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{formatCurrency(valuationTotals.total_value_at_retail)}</div>
                <p className="text-xs text-muted-foreground">При продажба на всичко</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Потенциална печалба</CardTitle>
                <TrendingUp className="h-4 w-4 text-green-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-600">{formatCurrency(calculatePotentialProfit())}</div>
                <p className="text-xs text-muted-foreground">Марж: {calculateMarginPercent()}%</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Общо артикули</CardTitle>
                <Package className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{valuationTotals.total_items}</div>
                <p className="text-xs text-muted-foreground">Във всички складове</p>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Остойностяване по складове</CardTitle>
              <CardDescription>Стойност на стоката във всеки склад (по доставни цени)</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {valuation.map((warehouse) => {
                  const margin =
                    warehouse.total_value_at_retail > 0
                      ? (
                          ((warehouse.total_value_at_retail - warehouse.total_value_at_cost) /
                            warehouse.total_value_at_retail) *
                          100
                        ).toFixed(1)
                      : "0.0"

                  return (
                    <div key={warehouse.warehouse_id} className="border rounded-lg p-4">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <Warehouse className="h-5 w-5 text-blue-600" />
                          <div>
                            <h3 className="font-semibold">{warehouse.warehouse_name}</h3>
                            <p className="text-sm text-muted-foreground font-mono">{warehouse.warehouse_code}</p>
                          </div>
                        </div>
                        <Badge variant="outline">{warehouse.product_count} продукта</Badge>
                      </div>

                      <div className="grid grid-cols-4 gap-4 mt-4">
                        <div>
                          <p className="text-xs text-muted-foreground">Артикули</p>
                          <p className="text-lg font-bold">{warehouse.total_items}</p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground">Доставна стойност</p>
                          <p className="text-lg font-bold">{formatCurrency(warehouse.total_value_at_cost || 0)}</p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground">Продажна стойност</p>
                          <p className="text-lg font-bold">{formatCurrency(warehouse.total_value_at_retail || 0)}</p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground">Марж</p>
                          <p className={`text-lg font-bold ${Number(margin) < 20 ? "text-red-600" : "text-green-600"}`}>
                            {margin}%
                          </p>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="low-stock" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-orange-600" />
                Продукти с нисък запас
              </CardTitle>
              <CardDescription>Продукти, които са достигнали или са под точката за повторна поръчка</CardDescription>
            </CardHeader>
            <CardContent>
              {lowStock.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <Package className="h-12 w-12 mx-auto mb-3 opacity-50" />
                  <p>Всички продукти са с нормални нива на запас</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {lowStock.map((item) => (
                    <div key={`${item.id}-${item.warehouse_name}`} className="border rounded-lg p-4">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <p className="font-semibold">{item.name}</p>
                          <div className="flex items-center gap-3 text-sm text-muted-foreground mt-1">
                            <span className="font-mono">{item.sku}</span>
                            {item.brand && (
                              <>
                                <span>•</span>
                                <span>{item.brand}</span>
                              </>
                            )}
                            <span>•</span>
                            <span>{item.warehouse_name}</span>
                          </div>
                          {item.supplier_name && (
                            <p className="text-xs text-muted-foreground mt-1">Доставчик: {item.supplier_name}</p>
                          )}
                        </div>
                        <div className="text-right">
                          <Badge
                            variant="destructive"
                            className={item.available_quantity === 0 ? "bg-red-600" : "bg-orange-600"}
                          >
                            {item.available_quantity === 0 ? "Изчерпан" : "Нисък запас"}
                          </Badge>
                          <div className="mt-2">
                            <p className="text-2xl font-bold">{item.available_quantity}</p>
                            <p className="text-xs text-muted-foreground">Точка за поръчка: {item.reorder_point}</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Анализи и статистики</CardTitle>
              <CardDescription>Подробни анализи за работата на склада</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-12 text-muted-foreground">
                <BarChart3 className="h-16 w-16 mx-auto mb-4 opacity-50" />
                <p className="text-lg font-medium">Анализите ще бъдат налични скоро</p>
                <p className="text-sm mt-2">
                  Тук ще се показват анализи за оборот, най-продавани продукти, рентабилност и други метрики
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
