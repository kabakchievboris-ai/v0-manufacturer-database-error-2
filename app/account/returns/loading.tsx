export default function Loading() {
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex items-center mb-6">
        <div className="h-10 w-20 bg-gray-200 rounded animate-pulse mr-2"></div>
        <div className="h-10 w-48 bg-gray-200 rounded animate-pulse"></div>
      </div>

      <div className="bg-white rounded-lg shadow-sm border p-6">
        <div className="h-8 w-64 bg-gray-200 rounded animate-pulse mb-6"></div>

        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900"></div>
        </div>
      </div>
    </div>
  )
}
