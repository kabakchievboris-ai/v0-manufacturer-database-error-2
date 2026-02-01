"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { LogOut, Menu, X, ChevronRight, FolderPlus, Users, Package, ImageIcon, Building2, Factory } from "lucide-react"
import Image from "next/image"
import { Button } from "@/components/ui/button"

export default function AdminLayout({ children }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const pathname = usePathname()
  const router = useRouter()

  useEffect(() => {
    // Проверка дали потребителят е автентикиран
    const adminAuth = localStorage.getItem("admin-auth")
    if (!adminAuth && !pathname.includes("/admin/login")) {
      router.push("/admin/login")
    } else {
      setIsAuthenticated(true)
    }

    // Пренасочване от /admin към /admin/categories
    if (pathname === "/admin") {
      router.push("/admin/categories")
    }
  }, [pathname, router])

  const handleLogout = () => {
    localStorage.removeItem("admin-auth")
    router.push("/admin/login")
  }

  if (!isAuthenticated && !pathname.includes("/admin/login")) {
    return null
  }

  if (pathname.includes("/admin/login")) {
    return <>{children}</>
  }

  return (
    <div className="flex h-screen bg-gray-100">
      {/* Фон на мобилната странична лента */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 bg-black/50 lg:hidden" onClick={() => setSidebarOpen(false)}></div>
      )}

      {/* Странична лента */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-white border-r transform transition-transform duration-200 ease-in-out lg:translate-x-0 lg:static lg:inset-auto ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between h-16 px-4 border-b">
          <Link href="/admin/categories" className="flex items-center">
            <Image src="/images/spados-logo-01.avif" alt="Лого Spados" width={40} height={40} className="mr-2" />
            <span className="text-lg font-bold">Spados Админ</span>
          </Link>
          <Button variant="ghost" size="icon" onClick={() => setSidebarOpen(false)} className="lg:hidden">
            <X className="h-5 w-5" />
          </Button>
        </div>

        <nav className="p-4 space-y-1">
          <NavItem
            href="/admin/categories"
            icon={<FolderPlus className="h-5 w-5" />}
            label="Категории"
            active={pathname.includes("/admin/categories")}
            onClick={() => setSidebarOpen(false)}
          />
          <NavItem
            href="/admin/banners"
            icon={<ImageIcon className="h-5 w-5" />}
            label="Банери"
            active={pathname.includes("/admin/banners")}
            onClick={() => setSidebarOpen(false)}
          />
          <NavItem
            href="/admin/manufacturers"
            icon={<Factory className="h-5 w-5" />}
            label="Производители"
            active={pathname.includes("/admin/manufacturers")}
            onClick={() => setSidebarOpen(false)}
          />
          <NavItem
            href="/admin/wms"
            icon={<Building2 className="h-5 w-5" />}
            label="WMS"
            active={pathname.includes("/admin/wms")}
            onClick={() => setSidebarOpen(false)}
          />
          <NavItem
            href="/admin/customers"
            icon={<Users className="h-5 w-5" />}
            label="Клиенти"
            active={pathname.includes("/admin/customers")}
            onClick={() => setSidebarOpen(false)}
          />
          <NavItem
            href="/admin/orders"
            icon={<Package className="h-5 w-5" />}
            label="Поръчки"
            active={pathname.includes("/admin/orders")}
            onClick={() => setSidebarOpen(false)}
          />
          <NavItem
            href="/admin/users"
            icon={<Users className="h-5 w-5" />}
            label="Админ потребители"
            active={pathname.includes("/admin/users")}
            onClick={() => setSidebarOpen(false)}
          />
          <hr className="my-4" />
          <button
            onClick={handleLogout}
            className="flex items-center w-full px-3 py-2 text-sm rounded-md text-gray-700 hover:bg-gray-100"
          >
            <LogOut className="h-5 w-5 mr-3 text-gray-500" />
            Изход
          </button>
        </nav>
      </aside>

      {/* Основно съдържание */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Горен хедър */}
        <header className="bg-white border-b h-16 flex items-center justify-between px-4">
          <Button variant="ghost" size="icon" onClick={() => setSidebarOpen(true)} className="lg:hidden">
            <Menu className="h-5 w-5" />
          </Button>
          <div className="flex items-center space-x-4 ml-auto">
            <div className="text-sm font-medium">Николай</div>
            <div className="h-8 w-8 rounded-full bg-yellow-400 flex items-center justify-center text-gray-800 font-medium">
              Н
            </div>
          </div>
        </header>

        {/* Област с основно съдържание */}
        <main className="flex-1 overflow-auto p-6">{children}</main>
      </div>
    </div>
  )
}

function NavItem({ href, icon, label, active, onClick }) {
  return (
    <Link
      href={href}
      className={`flex items-center px-3 py-2 text-sm rounded-md ${
        active ? "bg-yellow-100 text-yellow-700" : "text-gray-700 hover:bg-gray-100"
      }`}
      onClick={onClick}
    >
      <span className="mr-3 text-gray-500">{icon}</span>
      <span>{label}</span>
      {active && <ChevronRight className="ml-auto h-4 w-4" />}
    </Link>
  )
}
