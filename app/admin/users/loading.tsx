import { Loader2 } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export default function AdminUsersLoading() {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold tracking-tight">Admin Users</h1>
        <div className="h-10 w-28 bg-gray-200 animate-pulse rounded-md"></div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Manage Admin Users</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex justify-center items-center py-16">
            <Loader2 className="h-12 w-12 animate-spin text-yellow-500" />
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
