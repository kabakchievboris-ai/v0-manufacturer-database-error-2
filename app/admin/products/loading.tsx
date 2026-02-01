import { Loader2 } from "lucide-react"

export default function Loading() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[400px]">
      <Loader2 className="h-12 w-12 animate-spin text-yellow-400" />
      <p className="mt-4 text-gray-500">Loading products...</p>
    </div>
  )
}
