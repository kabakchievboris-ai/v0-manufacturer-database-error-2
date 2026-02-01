import { Skeleton } from "@/components/ui/skeleton"

export default function Loading() {
  return (
    <div className="flex flex-col min-h-screen bg-gray-50">
      {/* Header Skeleton */}
      <header className="sticky top-0 z-50 bg-white shadow-sm">
        <div className="container mx-auto px-4 py-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <Skeleton className="h-10 w-10 rounded-full" />
              <Skeleton className="h-8 w-24 ml-2" />
            </div>
            <Skeleton className="h-10 w-48 md:w-96 rounded-full" />
            <div className="flex items-center space-x-4">
              <Skeleton className="h-8 w-8 rounded-full" />
              <Skeleton className="h-8 w-8 rounded-full" />
              <Skeleton className="h-8 w-8 rounded-full" />
            </div>
          </div>
        </div>
      </header>

      <main className="flex-grow">
        {/* Promotional Banner Skeleton */}
        <Skeleton className="w-full h-10" />

        {/* Temu Features Banner Skeleton */}
        <Skeleton className="w-full h-10 mt-2" />

        <div className="container mx-auto px-4 py-4">
          {/* Product Gallery and Info Skeleton */}
          <div className="flex flex-col md:flex-row md:space-x-6 mb-8">
            {/* Product Gallery Skeleton */}
            <div className="md:w-1/2 mb-6 md:mb-0">
              <Skeleton className="w-full h-[300px] sm:h-[400px] md:h-[500px] rounded-lg mb-2" />
              <div className="flex space-x-2">
                {[1, 2, 3, 4, 5].map((i) => (
                  <Skeleton key={i} className="w-16 h-16 rounded-md" />
                ))}
              </div>
            </div>

            {/* Product Info Skeleton */}
            <div className="md:w-1/2">
              <Skeleton className="w-full h-8 mb-2" />
              <Skeleton className="w-24 h-6 mb-2" />
              <Skeleton className="w-48 h-10 mb-2" />
              <Skeleton className="w-full h-6 mb-4" />
              <Skeleton className="w-full h-16 mb-4 rounded-md" />
              <Skeleton className="w-full h-16 mb-4 rounded-md" />
              <Skeleton className="w-full h-12 mb-4" />
              <Skeleton className="w-full h-12 mb-6" />
              <Skeleton className="w-full h-12 mb-6" />
              <div className="flex space-x-4 mb-6">
                <Skeleton className="flex-1 h-12 rounded-full" />
                <Skeleton className="flex-1 h-12 rounded-full" />
              </div>
              <div className="flex space-x-4 mb-6">
                <Skeleton className="w-12 h-12 rounded-full" />
                <Skeleton className="w-12 h-12 rounded-full" />
                <Skeleton className="w-12 h-12 rounded-full" />
              </div>
              <Skeleton className="w-full h-24 rounded-md mb-6" />
              <Skeleton className="w-full h-16 rounded-md" />
            </div>
          </div>

          {/* Navigation Tabs Skeleton */}
          <div className="flex mb-6 overflow-x-auto">
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="w-32 h-10 mr-2" />
            ))}
          </div>

          {/* Content Sections Skeleton */}
          <Skeleton className="w-full h-96 mb-8 rounded-lg" />
          <Skeleton className="w-full h-64 mb-8 rounded-lg" />
          <Skeleton className="w-full h-96 mb-8 rounded-lg" />
          <Skeleton className="w-full h-96 mb-8 rounded-lg" />

          {/* Related Products Skeleton */}
          <Skeleton className="w-48 h-8 mb-4" />
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="w-full h-64 rounded-lg" />
            ))}
          </div>
        </div>
      </main>

      {/* Footer Skeleton */}
      <Skeleton className="w-full h-24" />
    </div>
  )
}
