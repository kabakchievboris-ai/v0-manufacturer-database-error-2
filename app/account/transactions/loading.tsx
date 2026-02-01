import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export default function TransactionsLoading() {
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex items-center mb-6">
        <div className="h-10 w-20 bg-gray-200 rounded animate-pulse mr-2"></div>
        <div className="h-10 w-64 bg-gray-200 rounded animate-pulse"></div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>
            <div className="h-7 w-48 bg-gray-200 rounded animate-pulse"></div>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="h-10 w-full bg-gray-200 rounded animate-pulse"></div>
            <div className="h-10 w-full bg-gray-200 rounded animate-pulse"></div>
            <div className="h-10 w-full bg-gray-200 rounded animate-pulse"></div>
            <div className="h-10 w-full bg-gray-200 rounded animate-pulse"></div>
            <div className="h-10 w-full bg-gray-200 rounded animate-pulse"></div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
