"use client"

import { useEffect, useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { User, Plus } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"

interface UserProfile {
  firstName: string
  lastName: string
  email: string
  phone: string
}

export default function AccountPage() {
  const [user, setUser] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState("")
  const [activeTab, setActiveTab] = useState("general")
  const [profileTab, setProfileTab] = useState("profile")
  const router = useRouter()
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [isLoadingProfile, setIsLoadingProfile] = useState(true)
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    deliveryAddress: "",
    billingAddress: "",
    receiveEmails: false,
  })

  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  })

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const response = await fetch("/api/auth/me")
        const data = await response.json()

        if (data.authenticated && data.user) {
          setUser(data.user)
          fetchUserProfile()
        } else {
          setError("Не сте влезли в акаунта си")
        }
      } catch (err) {
        console.error("Error checking auth:", err)
        setError("Възникна грешка при проверка на автентикацията")
      } finally {
        setIsLoading(false)
      }
    }

    checkAuth()
  }, [router])

  const fetchUserProfile = async () => {
    try {
      setIsLoadingProfile(true)
      const response = await fetch("/api/user-profile")
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || "Failed to fetch profile")
      }

      setProfile(data)
    } catch (error) {
      console.error("Error fetching user profile:", error)
    } finally {
      setIsLoadingProfile(false)
    }
  }

  useEffect(() => {
    if (profile) {
      setFormData((prev) => ({
        ...prev,
        firstName: profile.firstName || "",
        lastName: profile.lastName || "",
        email: profile.email || "",
      }))
    }
  }, [profile])

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/signout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
      })

      router.push("/signin")
    } catch (error) {
      console.error("Error signing out:", error)
    }
  }

  const handleSaveProfile = async () => {
    try {
      const response = await fetch("/api/user-profile", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      })

      if (response.ok) {
        alert("Профилът е запазен успешно!")
        fetchUserProfile()
      } else {
        alert("Възникна грешка при записване на профила")
      }
    } catch (error) {
      console.error("Error saving profile:", error)
      alert("Възникна грешка при записване на профила")
    }
  }

  const handleChangePassword = async () => {
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      alert("Новата парола и потвърдената парола не съвпадат")
      return
    }

    try {
      const response = await fetch("/api/auth/change-password", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          currentPassword: passwordData.currentPassword,
          newPassword: passwordData.newPassword,
        }),
      })

      if (response.ok) {
        alert("Паролата е променена успешно!")
        setPasswordData({
          currentPassword: "",
          newPassword: "",
          confirmPassword: "",
        })
      } else {
        const data = await response.json()
        alert(data.error || "Възникна грешка при промяна на паролата")
      }
    } catch (error) {
      console.error("Error changing password:", error)
      alert("Възникна грешка при промяна на паролата")
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#f3f3f3] flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mx-auto"></div>
          <p className="mt-4 text-lg text-gray-600">Зареждане на вашия профил...</p>
        </div>
      </div>
    )
  }

  if (error || !user) {
    return (
      <div className="min-h-screen bg-[#f3f3f3] flex flex-col items-center justify-center px-4">
        <div className="bg-red-50 border border-red-200 rounded-lg p-8 max-w-md w-full text-center">
          <div className="bg-red-100 rounded-full p-4 w-20 h-20 flex items-center justify-center mx-auto mb-4">
            <User className="h-10 w-10 text-red-500" />
          </div>
          <h2 className="text-2xl font-semibold text-gray-800 mb-2">Необходима е автентикация</h2>
          <p className="text-gray-600 mb-6">Не сте влезли в акаунта си</p>
          <Button
            onClick={() => router.push("/signin")}
            className="bg-yellow-500 hover:bg-yellow-600 text-gray-800 w-full py-3"
          >
            Към страницата за вход
          </Button>
        </div>
      </div>
    )
  }

  const userName =
    profile?.firstName && profile?.lastName
      ? `${profile.firstName} ${profile.lastName}`
      : user?.name || user?.email?.split("@")[0] || "Потребител"

  return (
    <div className="min-h-screen bg-[#f3f3f3] py-8">
      <div className="container mx-auto px-4 max-w-7xl">
        <div className="flex flex-col lg:flex-row gap-6">
          <aside className="lg:w-64">
            <Card className="bg-white shadow-md rounded-xl overflow-hidden border border-[#e5e5e5]">
              <CardContent className="p-0">
                <nav>
                  <button
                    onClick={() => setActiveTab("general")}
                    className={`w-full text-left px-6 py-4 transition-colors ${
                      activeTab === "general"
                        ? "bg-gray-800 text-white font-semibold"
                        : "text-gray-700 hover:bg-gray-50"
                    }`}
                  >
                    Обща информация
                  </button>
                  <button
                    onClick={() => setActiveTab("profile")}
                    className={`w-full text-left px-6 py-4 transition-colors border-t border-[#e5e5e5] ${
                      activeTab === "profile"
                        ? "bg-gray-800 text-white font-semibold"
                        : "text-gray-700 hover:bg-gray-50"
                    }`}
                  >
                    Информация за профила
                  </button>
                  <button
                    onClick={() => setActiveTab("orders")}
                    className={`w-full text-left px-6 py-4 transition-colors border-t border-[#e5e5e5] ${
                      activeTab === "orders" ? "bg-gray-800 text-white font-semibold" : "text-gray-700 hover:bg-gray-50"
                    }`}
                  >
                    Поръчки
                  </button>
                  <button
                    onClick={() => setActiveTab("favorites")}
                    className={`w-full text-left px-6 py-4 transition-colors border-t border-[#e5e5e5] ${
                      activeTab === "favorites"
                        ? "bg-gray-800 text-white font-semibold"
                        : "text-gray-700 hover:bg-gray-50"
                    }`}
                  >
                    Любими продукти
                  </button>
                  <button
                    onClick={handleLogout}
                    className="w-full text-left px-6 py-4 text-gray-700 hover:bg-gray-50 transition-colors border-t border-[#e5e5e5]"
                  >
                    Изход
                  </button>
                </nav>
              </CardContent>
            </Card>
          </aside>

          <main className="flex-1">
            {activeTab === "general" && (
              <div className="space-y-6">
                <Card className="bg-white shadow-md rounded-xl border border-[#e5e5e5]">
                  <CardContent className="p-8">
                    <div className="flex justify-between items-start mb-6">
                      <h1 className="text-2xl font-bold text-gray-800">Моят профил</h1>
                      <Link href="#" className="text-orange-500 hover:text-orange-600 font-medium">
                        Редактирай
                      </Link>
                    </div>
                    <div className="space-y-3">
                      <div>
                        <span className="text-gray-600 font-medium">Имена: </span>
                        <span className="text-gray-800">{userName}</span>
                      </div>
                      <div>
                        <span className="text-gray-600 font-medium">Имейл: </span>
                        <span className="text-gray-800">{profile?.email || user?.email}</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <Card className="bg-white shadow-md rounded-xl border border-[#e5e5e5]">
                    <CardContent className="p-6">
                      <h2 className="text-lg font-semibold text-gray-800 mb-3">Бюлетин</h2>
                      <p className="text-gray-500 text-sm mb-4">Вие не сте се абонирали</p>
                      <Link href="#" className="text-orange-500 hover:text-orange-600 font-medium text-sm">
                        Абонирайте се
                      </Link>
                    </CardContent>
                  </Card>

                  <Card className="bg-white shadow-md rounded-xl border border-[#e5e5e5]">
                    <CardContent className="p-6">
                      <h2 className="text-lg font-semibold text-gray-800 mb-3">Адрес за доставка</h2>
                      <p className="text-gray-400 text-sm mb-4">Нямате добавени адреси</p>
                      <Link href="#" className="text-orange-500 hover:text-orange-600 font-medium text-sm">
                        Добави адрес
                      </Link>
                    </CardContent>
                  </Card>

                  <Card className="bg-white shadow-md rounded-xl border border-[#e5e5e5]">
                    <CardContent className="p-6">
                      <h2 className="text-lg font-semibold text-gray-800 mb-3">Данни за фактуриране</h2>
                      <p className="text-gray-400 text-sm mb-4">Нямате добавени адреси</p>
                      <Link href="#" className="text-orange-500 hover:text-orange-600 font-medium text-sm">
                        Добави адрес
                      </Link>
                    </CardContent>
                  </Card>
                </div>
              </div>
            )}

            {activeTab === "profile" && (
              <Card className="bg-white shadow-md rounded-xl border border-[#e5e5e5]">
                <CardContent className="p-8">
                  <div className="flex gap-0 mb-8 border-b border-[#e5e5e5]">
                    <button
                      onClick={() => setProfileTab("profile")}
                      className={`flex-1 px-8 py-4 font-medium transition-all border-b-2 ${
                        profileTab === "profile"
                          ? "bg-gradient-to-br from-blue-500 via-blue-600 to-blue-700 text-white border-blue-600 -mb-[1px]"
                          : "bg-transparent text-gray-600 hover:bg-gray-50 border-transparent"
                      }`}
                    >
                      Профил
                    </button>
                    <button
                      onClick={() => setProfileTab("password")}
                      className={`flex-1 px-8 py-4 font-medium transition-all border-b-2 border-l border-[#e5e5e5] ${
                        profileTab === "password"
                          ? "bg-gradient-to-br from-blue-500 via-blue-600 to-blue-700 text-white border-blue-600 -mb-[1px]"
                          : "bg-transparent text-gray-600 hover:bg-gray-50 border-transparent"
                      }`}
                    >
                      Парола
                    </button>
                    <button
                      onClick={() => setProfileTab("addresses")}
                      className={`flex-1 px-8 py-4 font-medium transition-all border-b-2 border-l border-[#e5e5e5] ${
                        profileTab === "addresses"
                          ? "bg-gradient-to-br from-blue-500 via-blue-600 to-blue-700 text-white border-blue-600 -mb-[1px]"
                          : "bg-transparent text-gray-600 hover:bg-gray-50 border-transparent"
                      }`}
                    >
                      Адреси
                    </button>
                  </div>

                  {profileTab === "profile" && (
                    <>
                      <h2 className="text-2xl font-bold bg-gradient-to-r from-blue-500 to-blue-700 bg-clip-text text-transparent mb-8 text-center">
                        Обновяване на профил
                      </h2>

                      <div className="space-y-6 max-w-4xl mx-auto">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <div>
                            <Label htmlFor="firstName" className="text-gray-700 mb-2 block">
                              Име
                            </Label>
                            <Input
                              id="firstName"
                              value={formData.firstName}
                              onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                              className="w-full px-6 py-4 rounded-full border border-[#e5e5e5] shadow-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
                            />
                          </div>
                          <div>
                            <Label htmlFor="lastName" className="text-gray-700 mb-2 block">
                              Фамилия
                            </Label>
                            <Input
                              id="lastName"
                              value={formData.lastName}
                              onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                              className="w-full px-6 py-4 rounded-full border border-[#e5e5e5] shadow-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
                            />
                          </div>
                        </div>

                        <div>
                          <Label htmlFor="email" className="text-gray-700 mb-2 block">
                            Имейл
                          </Label>
                          <Input
                            id="email"
                            type="email"
                            value={formData.email}
                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                            className="w-full px-6 py-4 rounded-full border border-[#e5e5e5] shadow-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
                          />
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <div>
                            <Label htmlFor="deliveryAddress" className="text-gray-700 mb-2 block">
                              Адрес за доставка
                            </Label>
                            <Input
                              id="deliveryAddress"
                              placeholder="Нямате добавени адреси"
                              value={formData.deliveryAddress}
                              onChange={(e) => setFormData({ ...formData, deliveryAddress: e.target.value })}
                              className="w-full px-6 py-4 rounded-full border border-[#e5e5e5] shadow-sm focus:outline-none focus:ring-2 focus:ring-orange-500 placeholder:text-gray-300"
                            />
                          </div>
                          <div>
                            <Label htmlFor="billingAddress" className="text-gray-700 mb-2 block">
                              Адрес за фактуриране
                            </Label>
                            <Input
                              id="billingAddress"
                              placeholder="Нямате добавени адреси"
                              value={formData.billingAddress}
                              onChange={(e) => setFormData({ ...formData, billingAddress: e.target.value })}
                              className="w-full px-6 py-4 rounded-full border border-[#e5e5e5] shadow-sm focus:outline-none focus:ring-2 focus:ring-orange-500 placeholder:text-gray-300"
                            />
                          </div>
                        </div>

                        <button className="flex items-center gap-2 text-gray-700 hover:text-orange-500 transition-colors">
                          <div className="w-6 h-6 rounded-full bg-orange-500 flex items-center justify-center">
                            <Plus className="w-4 h-4 text-white" />
                          </div>
                          <span>Добавяне на нов адрес</span>
                        </button>

                        <div className="flex items-center gap-3 pt-4">
                          <Checkbox
                            id="receiveEmails"
                            checked={formData.receiveEmails}
                            onCheckedChange={(checked) =>
                              setFormData({ ...formData, receiveEmails: checked as boolean })
                            }
                            className="w-5 h-5 border-2 border-gray-300 rounded"
                          />
                          <Label htmlFor="receiveEmails" className="text-gray-700 cursor-pointer">
                            Искам да получавам имейли
                          </Label>
                        </div>

                        <div className="flex justify-center pt-6">
                          <Button
                            onClick={handleSaveProfile}
                            className="bg-gradient-to-br from-blue-500 via-blue-600 to-blue-700 hover:from-blue-600 hover:to-blue-800 text-white px-12 py-6 text-lg rounded-full shadow-lg"
                          >
                            ЗАПАЗИ
                          </Button>
                        </div>
                      </div>
                    </>
                  )}

                  {profileTab === "password" && (
                    <>
                      <h2 className="text-2xl font-bold bg-gradient-to-r from-blue-500 to-blue-700 bg-clip-text text-transparent mb-8 text-center">
                        Промяна на парола
                      </h2>

                      <div className="space-y-6 max-w-4xl mx-auto">
                        <div>
                          <Label htmlFor="currentPassword" className="text-gray-700 mb-2 block">
                            Текуща Парола
                          </Label>
                          <Input
                            id="currentPassword"
                            type="password"
                            value={passwordData.currentPassword}
                            onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })}
                            className="w-full px-6 py-4 rounded-full border border-[#e5e5e5] shadow-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
                          />
                        </div>

                        <div>
                          <Label htmlFor="newPassword" className="text-gray-700 mb-2 block">
                            Нова парола
                          </Label>
                          <Input
                            id="newPassword"
                            type="password"
                            value={passwordData.newPassword}
                            onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                            className="w-full px-6 py-4 rounded-full border border-[#e5e5e5] shadow-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
                          />
                        </div>

                        <div>
                          <Label htmlFor="confirmPassword" className="text-gray-700 mb-2 block">
                            Повторете новата парола
                          </Label>
                          <Input
                            id="confirmPassword"
                            type="password"
                            value={passwordData.confirmPassword}
                            onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
                            className="w-full px-6 py-4 rounded-full border border-[#e5e5e5] shadow-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
                          />
                        </div>

                        <div className="flex justify-center pt-6">
                          <Button
                            onClick={handleChangePassword}
                            className="bg-gradient-to-br from-blue-500 via-blue-600 to-blue-700 hover:from-blue-600 hover:to-blue-800 text-white px-12 py-6 text-lg rounded-full shadow-lg"
                          >
                            ПРОМЯНА НА ПАРОЛА
                          </Button>
                        </div>
                      </div>
                    </>
                  )}

                  {profileTab === "addresses" && (
                    <div className="py-12">
                      <p className="text-center text-gray-400 mb-8">Нямате добавени адреси.</p>
                      <div className="flex justify-center">
                        <Button className="bg-gradient-to-br from-blue-500 via-blue-600 to-blue-700 hover:from-blue-600 hover:to-blue-800 text-white px-12 py-6 text-lg rounded-full shadow-lg">
                          ДОБАВИ НОВ АДРЕС
                        </Button>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {activeTab === "orders" && (
              <Card className="bg-white shadow-md rounded-xl border border-[#e5e5e5]">
                <CardContent className="p-8">
                  <h2 className="text-2xl font-bold text-gray-800 mb-6">История на поръчките</h2>
                  <div className="text-center py-12">
                    <p className="text-gray-400">Нямате направени поръчки</p>
                  </div>
                </CardContent>
              </Card>
            )}

            {activeTab === "favorites" && (
              <div className="space-y-6">
                <h2 className="text-2xl font-bold text-gray-800">Списък с любими продукти</h2>
                <Card className="bg-white shadow-md rounded-xl border border-[#e5e5e5]">
                  <CardContent className="p-8">
                    <div className="text-center py-12">
                      <p className="text-gray-400">Нямате добавени продукти в списъка с любими</p>
                    </div>

                    {/* Example product grid (uncomment and populate with actual favorites data) */}
                    {/* <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                      {favoriteProducts.map((product) => (
                        <ProductCard key={product.product_id} product={product} />
                      ))}
                    </div> */}
                  </CardContent>
                </Card>
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  )
}
