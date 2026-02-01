"use client"

import type React from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { useAuth } from "@/components/auth-provider"
import { CalendarDays, Package, ShoppingBag, User } from "lucide-react"
import Link from "next/link"

// Define the light yellow color
const LIGHT_YELLOW = "#FFD700" // This is a bright light yellow color
const LIGHT_YELLOW_HOVER = "#F0C800" // Slightly darker for hover states

export default function AccountDashboard() {
  const { user, isAuthenticated } = useAuth()

  // Получаване на името на потребителя или имейла, ако името не е налично
  const userName = user?.name || user?.email?.split("@")[0] || "Потребител"

  return (
    <div className="w-full max-w-4xl mx-auto">
      <Card className="border-none shadow-sm">
        <CardHeader className="bg-[#FFD700] text-gray-800 rounded-t-lg">
          <CardTitle className="text-2xl font-bold">Здравейте, {userName}!</CardTitle>
          <CardDescription className="text-gray-800/80">Добре дошли обратно във вашия акаунт.</CardDescription>
        </CardHeader>
        <CardContent className="p-6">
          <div>
            {/* Social Login Provider */}
            {user?.userMetadata?.provider && (
              <div className="mb-4">
                <p className="text-sm text-gray-500">
                  Connected with:
                  <span className="ml-1 font-medium capitalize">{user.userMetadata.provider}</span>
                </p>
              </div>
            )}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              <DashboardCard
                icon={<ShoppingBag className="h-5 w-5" />}
                title="Последни поръчки"
                description="Преглед на последните ви поръчки"
                href="/istoriya-na-poruchki"
                active={true}
              />
              <DashboardCard
                icon={<Package className="h-5 w-5" />}
                title="Проследяване"
                description="Проследете вашите пратки"
                href="/order-tracking"
                active={true}
              />
              <DashboardCard
                icon={<User className="h-5 w-5" />}
                title="Лични данни"
                description="Управлявайте вашите лични данни"
                href="/account?tab=settings"
                active={true}
              />
              <DashboardCard
                icon={<CalendarDays className="h-5 w-5" />}
                title="Любими продукти"
                description="Вижте вашите любими продукти"
                href="/wishlist"
                active={true}
              />
            </div>

            <div className="mt-8">
              <h3 className="text-lg font-medium mb-4">Последни поръчки</h3>
              <div className="bg-gray-50 p-6 rounded-lg text-center">
                <p className="text-gray-500">
                  {isAuthenticated
                    ? "Преглед на последните ви поръчки или направете нова поръчка."
                    : "Влезте в акаунта си, за да видите вашите поръчки."}
                </p>
                <Link
                  href={isAuthenticated ? "/catalog" : "/signin"}
                  className="inline-block mt-4 px-4 py-2 bg-[#FFD700] text-gray-800 rounded-md hover:bg-[#F0C800] transition-colors"
                >
                  {isAuthenticated ? "Пазарувайте сега" : "Влезте в акаунта си"}
                </Link>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

interface DashboardCardProps {
  icon: React.ReactNode
  title: string
  description: string
  href: string
  onClick?: () => void
  active: boolean
}

function DashboardCard({ icon, title, description, href, onClick, active }: DashboardCardProps) {
  if (onClick) {
    return (
      <button
        onClick={onClick}
        className={`block w-full text-left p-6 rounded-lg border border-gray-200 hover:border-[#FFD700] hover:shadow-md transition-all ${
          active ? "transform transition-transform hover:scale-105" : ""
        }`}
      >
        <div className="flex items-center space-x-4">
          <div className="bg-[#FFFAE6] p-3 rounded-full text-[#FFD700]">{icon}</div>
          <div>
            <h3 className="font-medium text-gray-900">{title}</h3>
            <p className="text-sm text-gray-500">{description}</p>
          </div>
        </div>
      </button>
    )
  }

  return (
    <Link
      href={href}
      className={`block p-6 rounded-lg border border-gray-200 hover:border-[#FFD700] hover:shadow-md transition-all ${
        active ? "transform transition-transform hover:scale-105" : ""
      }`}
    >
      <div className="flex items-center space-x-4">
        <div className="bg-[#FFFAE6] p-3 rounded-full text-[#FFD700]">{icon}</div>
        <div>
          <h3 className="font-medium text-gray-900">{title}</h3>
          <p className="text-sm text-gray-500">{description}</p>
        </div>
      </div>
    </Link>
  )
}
