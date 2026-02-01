import { Home } from "lucide-react"
import Link from "next/link"

interface BreadcrumbNavProps {
  currentPage: string
}

export function BreadcrumbNav({ currentPage }: BreadcrumbNavProps) {
  return (
    <div className="w-full max-w-[1400px] mx-auto px-4 mb-6 lg:px-8">
      <div className="bg-white rounded-2xl h-14 flex items-center pl-0 pr-4 border-b border-[#e5e5e5] relative overflow-hidden">
        <Link href="/" className="flex items-center gap-2 relative group h-full pl-4">
          <div className="w-10 h-10 rounded-full flex items-center justify-center relative z-10">
            <Home className="w-5 h-5 text-gray-700 group-hover:text-white transition-colors" />
          </div>
          <div
            className="absolute left-0 top-0 h-full bg-green-600 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"
            style={{
              clipPath: "polygon(0 0, calc(100% - 12px) 0, 100% 50%, calc(100% - 12px) 100%, 0 100%)",
              width: "120px",
              borderTopLeftRadius: "1rem",
              borderBottomLeftRadius: "1rem",
            }}
          />
        </Link>
        <span className="text-gray-900 text-lg font-medium ml-24">{currentPage}</span>
      </div>
    </div>
  )
}
