import Link from "next/link"
import Image from "next/image"
import { Scissors } from "lucide-react"

interface DepartmentCouponProps {
  name: string
  count: number
  gradient: string
  icon: string
}

export function DepartmentCoupon({ name, count, gradient, icon }: DepartmentCouponProps) {
  return (
    <Link
      href={`/catalog?department=${encodeURIComponent(name)}`}
      className={`block rounded-lg p-4 bg-gradient-to-br ${gradient} hover:shadow-md transition-shadow`}
    >
      <div className="flex items-center gap-3">
        <Image src={icon || "/placeholder.svg"} alt={name} width={32} height={32} className="rounded-full" />
        <div className="flex-1">
          <h3 className="font-medium text-sm text-gray-800 line-clamp-1">{name}</h3>
          <div className="flex items-center gap-1 text-xs text-gray-500">
            <Scissors size={12} className="rotate-[-45deg]" />
            <span>{count} купона</span>
          </div>
        </div>
      </div>
    </Link>
  )
}
