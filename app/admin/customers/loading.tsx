import { Loader2 } from "lucide-react"

export default function CustomersLoading() {
  return (
    <div className="container mx-auto p-4 flex justify-center items-center h-[calc(100vh-200px)]">
      <div className="flex flex-col items-center gap-2">
        <Loader2 className="h-8 w-8 animate-spin text-yellow-500" />
        <p className="text-sm text-gray-500">Loading customers...</p>
      </div>
    </div>
  )
}
