import { Loader2 } from "lucide-react"

export default function ManufacturersLoading() {
  return (
    <div className="flex justify-center items-center min-h-[400px]">
      <Loader2 className="h-8 w-8 animate-spin text-yellow-500" />
    </div>
  )
}
