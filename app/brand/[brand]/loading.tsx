import { Skeleton } from "@/components/ui/skeleton"

export default function BrandLoading() {
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-4">
        <Skeleton className="h-8 w-64" />
      </div>

      <div className="mb-6">
        <Skeleton className="h-12 w-full mb-4" />
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
        {Array(10)
          .fill(0)
          .map((_, i) => (
            <div key={i} className="bg-white rounded-lg overflow-hidden shadow-sm">
              <Skeleton className="h-40 w-full" />
              <div className="p-3">
                <Skeleton className="h-4 w-full mb-2" />
                <Skeleton className="h-4 w-2/3 mb-2" />
                <Skeleton className="h-6 w-1/2 mb-2" />
                <Skeleton className="h-8 w-full" />
              </div>
            </div>
          ))}
      </div>
    </div>
  )
}
