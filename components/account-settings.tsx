"use client"

import type React from "react"

import { useState } from "react"
import { User, Lock, Bell, Shield, LogOut, Mail, Phone, Save, Eye, EyeOff } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { useRouter } from "next/navigation"
import { stackAuthClient } from "@/lib/stack-auth-client"
import { useToast } from "@/components/ui/use-toast"

// Define the light yellow color
const LIGHT_YELLOW = "#FFD700" // This is a bright light yellow color
const LIGHT_YELLOW_HOVER = "#F0C800" // Slightly darker for hover states

interface AccountSettingsProps {
  user: any
}

export default function AccountSettings({ user }: AccountSettingsProps) {
  const router = useRouter()
  const { toast } = useToast()
  const [activeTab, setActiveTab] = useState("profile")
  const [showCurrentPassword, setShowCurrentPassword] = useState(false)
  const [showNewPassword, setShowNewPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  const [profileForm, setProfileForm] = useState({
    firstName: user?.name?.split(" ")[0] || "Иван",
    lastName: user?.name?.split(" ")[1] || "Иванов",
    email: user?.email || "ivan@example.com",
    phone: "+359 888 123 456",
  })

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  })

  const [notifications, setNotifications] = useState({
    orderUpdates: true,
    promotions: true,
    newProducts: false,
    newsletter: true,
  })

  const [privacy, setPrivacy] = useState({
    savePaymentInfo: true,
    saveSearchHistory: true,
    shareDataForAnalytics: false,
  })

  const handleProfileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setProfileForm({
      ...profileForm,
      [name]: value,
    })
  }

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setPasswordForm({
      ...passwordForm,
      [name]: value,
    })
  }

  const handleNotificationChange = (name: string, checked: boolean) => {
    setNotifications({
      ...notifications,
      [name]: checked,
    })
  }

  const handlePrivacyChange = (name: string, checked: boolean) => {
    setPrivacy({
      ...privacy,
      [name]: checked,
    })
  }

  const handleProfileSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    // In a real implementation, you would send these data to your API
    console.log("Profile updated:", profileForm)

    // Show success message
    toast({
      title: "Профил обновен",
      description: "Вашият профил беше успешно обновен.",
      variant: "success",
    })
  }

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    // Validate passwords
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      toast({
        title: "Грешка",
        description: "Новите пароли не съвпадат!",
        variant: "destructive",
      })
      return
    }

    if (passwordForm.newPassword.length < 8) {
      toast({
        title: "Грешка",
        description: "Новата парола трябва да бъде поне 8 символа!",
        variant: "destructive",
      })
      return
    }

    // In a real implementation, you would send these data to your API
    console.log("Password updated")

    // Reset form and show success message
    setPasswordForm({
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    })

    toast({
      title: "Парола променена",
      description: "Вашата парола беше успешно променена.",
      variant: "success",
    })
  }

  const handleLogout = async () => {
    await stackAuthClient.signOut()
    router.push("/signin")
  }

  return (
    <div>
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid grid-cols-4 mb-8">
          <TabsTrigger value="profile" className="flex items-center gap-2">
            <User className="h-4 w-4" />
            <span className="hidden sm:inline">Профил</span>
          </TabsTrigger>
          <TabsTrigger value="password" className="flex items-center gap-2">
            <Lock className="h-4 w-4" />
            <span className="hidden sm:inline">Парола</span>
          </TabsTrigger>
          <TabsTrigger value="notifications" className="flex items-center gap-2">
            <Bell className="h-4 w-4" />
            <span className="hidden sm:inline">Известия</span>
          </TabsTrigger>
          <TabsTrigger value="privacy" className="flex items-center gap-2">
            <Shield className="h-4 w-4" />
            <span className="hidden sm:inline">Поверителност</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="profile">
          <Card>
            <CardHeader>
              <CardTitle>Лична информация</CardTitle>
              <CardDescription>Управлявайте вашата лична информация и данни за контакт</CardDescription>
            </CardHeader>
            <form onSubmit={handleProfileSubmit}>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="firstName">Име</Label>
                    <Input
                      id="firstName"
                      name="firstName"
                      value={profileForm.firstName}
                      onChange={handleProfileChange}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="lastName">Фамилия</Label>
                    <Input id="lastName" name="lastName" value={profileForm.lastName} onChange={handleProfileChange} />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email">Имейл адрес</Label>
                  <div className="flex">
                    <div className="relative flex-grow">
                      <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500 h-4 w-4" />
                      <Input
                        id="email"
                        name="email"
                        type="email"
                        value={profileForm.email}
                        onChange={handleProfileChange}
                        className="pl-10"
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="phone">Телефонен номер</Label>
                  <div className="flex">
                    <div className="relative flex-grow">
                      <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500 h-4 w-4" />
                      <Input
                        id="phone"
                        name="phone"
                        type="tel"
                        value={profileForm.phone}
                        onChange={handleProfileChange}
                        className="pl-10"
                      />
                    </div>
                  </div>
                </div>
              </CardContent>
              <CardFooter className="flex justify-between">
                <Button variant="outline" type="button" onClick={() => router.push("/account")}>
                  Отказ
                </Button>
                <Button type="submit" className="gap-2 bg-[#FFD700] hover:bg-[#F0C800] text-gray-800">
                  <Save className="h-4 w-4" />
                  Запази промените
                </Button>
              </CardFooter>
            </form>
          </Card>
        </TabsContent>

        <TabsContent value="password">
          <Card>
            <CardHeader>
              <CardTitle>Промяна на парола</CardTitle>
              <CardDescription>Обновете вашата парола, за да поддържате сигурността на акаунта си</CardDescription>
            </CardHeader>
            <form onSubmit={handlePasswordSubmit}>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="currentPassword">Текуща парола</Label>
                  <div className="relative">
                    <Input
                      id="currentPassword"
                      name="currentPassword"
                      type={showCurrentPassword ? "text" : "password"}
                      value={passwordForm.currentPassword}
                      onChange={handlePasswordChange}
                    />
                    <button
                      type="button"
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500"
                      onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                    >
                      {showCurrentPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="newPassword">Нова парола</Label>
                  <div className="relative">
                    <Input
                      id="newPassword"
                      name="newPassword"
                      type={showNewPassword ? "text" : "password"}
                      value={passwordForm.newPassword}
                      onChange={handlePasswordChange}
                    />
                    <button
                      type="button"
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500"
                      onClick={() => setShowNewPassword(!showNewPassword)}
                    >
                      {showNewPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                  <p className="text-xs text-gray-500">
                    Паролата трябва да бъде поне 8 символа и да съдържа букви и цифри.
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="confirmPassword">Потвърди нова парола</Label>
                  <div className="relative">
                    <Input
                      id="confirmPassword"
                      name="confirmPassword"
                      type={showConfirmPassword ? "text" : "password"}
                      value={passwordForm.confirmPassword}
                      onChange={handlePasswordChange}
                    />
                    <button
                      type="button"
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    >
                      {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>
              </CardContent>
              <CardFooter className="flex justify-between">
                <Button variant="outline" type="button" onClick={() => router.push("/account")}>
                  Отказ
                </Button>
                <Button type="submit" className="bg-[#FFD700] hover:bg-[#F0C800] text-gray-800">
                  Промени паролата
                </Button>
              </CardFooter>
            </form>
          </Card>
        </TabsContent>

        <TabsContent value="notifications">
          <Card>
            <CardHeader>
              <CardTitle>Настройки за известия</CardTitle>
              <CardDescription>Изберете кои известия искате да получавате и как да ги получавате</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label htmlFor="orderUpdates">Обновления на поръчки</Label>
                    <p className="text-sm text-gray-500">Получавайте известия за статуса на вашите поръчки</p>
                  </div>
                  <Switch
                    id="orderUpdates"
                    checked={notifications.orderUpdates}
                    onCheckedChange={(checked) => handleNotificationChange("orderUpdates", checked)}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label htmlFor="promotions">Промоции и отстъпки</Label>
                    <p className="text-sm text-gray-500">Получавайте известия за специални оферти и промоции</p>
                  </div>
                  <Switch
                    id="promotions"
                    checked={notifications.promotions}
                    onCheckedChange={(checked) => handleNotificationChange("promotions", checked)}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label htmlFor="newProducts">Нови продукти</Label>
                    <p className="text-sm text-gray-500">Получавайте известия, когато добавим нови продукти</p>
                  </div>
                  <Switch
                    id="newProducts"
                    checked={notifications.newProducts}
                    onCheckedChange={(checked) => handleNotificationChange("newProducts", checked)}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label htmlFor="newsletter">Бюлетин</Label>
                    <p className="text-sm text-gray-500">Получавайте нашия месечен бюлетин с новини и съвети</p>
                  </div>
                  <Switch
                    id="newsletter"
                    checked={notifications.newsletter}
                    onCheckedChange={(checked) => handleNotificationChange("newsletter", checked)}
                  />
                </div>
              </div>
            </CardContent>
            <CardFooter>
              <Button
                className="ml-auto bg-[#FFD700] hover:bg-[#F0C800] text-gray-800"
                onClick={() => {
                  toast({
                    title: "Настройки запазени",
                    description: "Вашите настройки за известия бяха запазени.",
                    variant: "success",
                  })
                }}
              >
                Запази настройките
              </Button>
            </CardFooter>
          </Card>
        </TabsContent>

        <TabsContent value="privacy">
          <Card>
            <CardHeader>
              <CardTitle>Настройки за поверителност</CardTitle>
              <CardDescription>Управлявайте как се използват вашите данни</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label htmlFor="savePaymentInfo">Запазване на информация за плащане</Label>
                    <p className="text-sm text-gray-500">
                      Запазвайте информацията за плащане за по-бързо плащане в бъдеще
                    </p>
                  </div>
                  <Switch
                    id="savePaymentInfo"
                    checked={privacy.savePaymentInfo}
                    onCheckedChange={(checked) => handlePrivacyChange("savePaymentInfo", checked)}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label htmlFor="saveSearchHistory">История на търсенията</Label>
                    <p className="text-sm text-gray-500">Запазвайте историята на търсенията за по-добри препоръки</p>
                  </div>
                  <Switch
                    id="saveSearchHistory"
                    checked={privacy.saveSearchHistory}
                    onCheckedChange={(checked) => handlePrivacyChange("saveSearchHistory", checked)}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label htmlFor="shareDataForAnalytics">Споделяне на данни за анализ</Label>
                    <p className="text-sm text-gray-500">
                      Споделяйте анонимни данни за използване за подобряване на услугите
                    </p>
                  </div>
                  <Switch
                    id="shareDataForAnalytics"
                    checked={privacy.shareDataForAnalytics}
                    onCheckedChange={(checked) => handlePrivacyChange("shareDataForAnalytics", checked)}
                  />
                </div>
              </div>

              <div className="pt-4 border-t">
                <h3 className="font-medium mb-2">Изтриване на акаунт</h3>
                <p className="text-sm text-gray-500 mb-4">
                  Изтриването на вашия акаунт ще премахне всички ваши лични данни от нашата система. Тази операция не
                  може да бъде отменена.
                </p>
                <Button
                  variant="destructive"
                  className="bg-red-600 hover:bg-red-700"
                  onClick={() => {
                    if (
                      confirm(
                        "Сигурни ли сте, че искате да изтриете акаунта си? Това действие не може да бъде отменено.",
                      )
                    ) {
                      toast({
                        title: "Заявка за изтриване",
                        description: "Вашата заявка за изтриване на акаунта беше изпратена.",
                        variant: "default",
                      })
                    }
                  }}
                >
                  Изтрий акаунта
                </Button>
              </div>
            </CardContent>
            <CardFooter>
              <Button
                className="ml-auto bg-[#FFD700] hover:bg-[#F0C800] text-gray-800"
                onClick={() => {
                  toast({
                    title: "Настройки запазени",
                    description: "Вашите настройки за поверителност бяха запазени.",
                    variant: "success",
                  })
                }}
              >
                Запази настройките
              </Button>
            </CardFooter>
          </Card>
        </TabsContent>
      </Tabs>

      <div className="mt-8 pt-6 border-t">
        <Button
          variant="outline"
          className="gap-2 text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200"
          onClick={handleLogout}
        >
          <LogOut className="h-4 w-4" />
          Изход от акаунта
        </Button>
      </div>
    </div>
  )
}
