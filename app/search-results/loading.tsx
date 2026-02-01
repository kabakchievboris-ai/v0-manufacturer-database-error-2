import { Skeleton } from "@/components/ui/skeleton"
import { MobileBottomNav } from "@/components/mobile-bottom-nav"

export default function SearchResultsLoading() {
  return (
    <div className="flex flex-col min-h-screen bg-gray-50">
      <main className="flex-grow">
        <div className="container mx-auto px-4 py-8">
          <div className="mb-6">
            <Skeleton className="h-6 w-40" />
          </div>

          <Skeleton className="h-10 w-3/4 max-w-md mb-6" />

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {Array(10)
              .fill(0)
              .map((_, index) => (
                <div key={index} className="bg-white rounded-lg shadow overflow-hidden">
                  <Skeleton className="h-40 w-full" />
                  <div className="p-4">
                    <Skeleton className="h-4 w-full mb-2" />
                    <Skeleton className="h-4 w-3/4 mb-4" />
                    <Skeleton className="h-6 w-1/2" />
                  </div>
                </div>
              ))}
          </div>
        </div>
      </main>
      <MobileBottomNav />
    </div>
  )
}
