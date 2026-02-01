export default function ProductLoading() {
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex flex-col lg:flex-row lg:space-x-8 mb-8">
        {/* Placeholder за изображението */}
        <div className="lg:w-2/5 mb-6 lg:mb-0">
          <div className="bg-gray-200 rounded-lg overflow-hidden animate-pulse">
            <div className="h-[400px]"></div>
          </div>
        </div>

        {/* Placeholder за информацията */}
        <div className="lg:w-3/5">
          <div className="h-8 bg-gray-200 rounded animate-pulse mb-4 w-3/4"></div>
          <div className="h-4 bg-gray-200 rounded animate-pulse mb-6 w-1/2"></div>
          <div className="h-10 bg-gray-200 rounded animate-pulse mb-6 w-1/3"></div>

          <div className="space-y-2 mb-6">
            <div className="h-4 bg-gray-200 rounded animate-pulse w-full"></div>
            <div className="h-4 bg-gray-200 rounded animate-pulse w-full"></div>
            <div className="h-4 bg-gray-200 rounded animate-pulse w-3/4"></div>
          </div>

          <div className="h-12 bg-gray-200 rounded animate-pulse mb-4"></div>

          <div className="flex space-x-4 mb-6">
            <div className="h-12 bg-gray-200 rounded animate-pulse w-1/2"></div>
            <div className="h-12 bg-gray-200 rounded animate-pulse w-1/2"></div>
          </div>
        </div>
      </div>

      {/* Placeholder за описанието */}
      <div className="mb-8">
        <div className="h-6 bg-gray-200 rounded animate-pulse mb-4 w-1/4"></div>
        <div className="bg-gray-100 rounded-lg p-4">
          <div className="space-y-2">
            <div className="h-4 bg-gray-200 rounded animate-pulse w-full"></div>
            <div className="h-4 bg-gray-200 rounded animate-pulse w-full"></div>
            <div className="h-4 bg-gray-200 rounded animate-pulse w-full"></div>
            <div className="h-4 bg-gray-200 rounded animate-pulse w-3/4"></div>
          </div>
        </div>
      </div>
    </div>
  )
}
