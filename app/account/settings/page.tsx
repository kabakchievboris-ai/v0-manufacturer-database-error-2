"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/components/auth-provider"
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useToast } from "@/components/ui/use-toast"
import { ArrowLeft, Save } from "lucide-react"

export default function AccountSettingsPage() {
  const { user } = useAuth()
  const router = useRouter()
  const { toast } = useToast()

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
  })

  // Initialize form data from user object when it becomes available
  useEffect(() => {
    if (user) {
      // Split name into first and last name
      const nameParts = user.name ? user.name.split(" ") : ["", ""]
      const firstName = nameParts[0] || ""
      const lastName = nameParts.slice(1).join(" ") || ""

      // Set initial form data
      setFormData({
        firstName,
        lastName,
        email: user.email || "",
        phone: "", // Default to empty string if not available
      })

      // Try to get phone from localStorage as a fallback
      const savedPhone = localStorage.getItem("userPhone")
      if (savedPhone) {
        setFormData((prev) => ({
          ...prev,
          phone: savedPhone,
        }))
      }
    }
  }, [user])

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))

    // Save phone to localStorage when it changes
    if (name === "phone") {
      localStorage.setItem("userPhone", value)
    }
  }

  const handleSubmit = (e) => {
    e.preventDefault()

    // Save to localStorage as a simple solution
    localStorage.setItem("userFirstName", formData.firstName)
    localStorage.setItem("userLastName", formData.lastName)
    localStorage.setItem("userPhone", formData.phone)

    toast({
      title: "Промените са запазени",
      description: "Вашите лични данни бяха успешно обновени.",
    })
  }

  // If no user is logged in, show a message
  if (!user) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Button variant="ghost" onClick={() => router.push("/signin")} className="mb-4 gap-2">
          <ArrowLeft className="h-4 w-4" />
          Към вход
        </Button>

        <Card className="p-8 text-center">
          <h2 className="text-xl font-semibold mb-4">Трябва да влезете в профила си</h2>
          <p className="mb-4">За да видите личните си данни, трябва първо да влезете в профила си.</p>
          <Button onClick={() => router.push("/signin")}>Вход</Button>
        </Card>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <Button variant="ghost" onClick={() => router.back()} className="mb-4 gap-2">
        <ArrowLeft className="h-4 w-4" />
        Назад
      </Button>

      <h1 className="text-3xl font-bold mb-6">Лични данни</h1>

      <Card>
        <CardHeader>
          <CardTitle>Редактирайте вашите данни</CardTitle>
        </CardHeader>
        <form onSubmit={handleSubmit}>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="firstName">Име</Label>
                <Input id="firstName" name="firstName" value={formData.firstName} onChange={handleChange} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="lastName">Фамилия</Label>
                <Input id="lastName" name="lastName" value={formData.lastName} onChange={handleChange} />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Имейл адрес</Label>
              <Input id="email" name="email" type="email" value={formData.email} onChange={handleChange} disabled />
              <p className="text-sm text-gray-500">Имейл адресът не може да бъде променен</p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="phone">Телефонен номер</Label>
              <Input
                id="phone"
                name="phone"
                type="tel"
                value={formData.phone}
                onChange={handleChange}
                placeholder="+359 888 123 456"
              />
            </div>
          </CardContent>
          <CardFooter>
            <Button type="submit" className="gap-2">
              <Save className="h-4 w-4" />
              Запази промените
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  )
}
