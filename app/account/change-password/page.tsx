"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useToast } from "@/components/ui/use-toast"
import { ArrowLeft, Save } from "lucide-react"

export default function ChangePasswordPage() {
  const router = useRouter()
  const { toast } = useToast()
  const [isLoading, setIsLoading] = useState(false)

  const [formData, setFormData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  })

  const [errors, setErrors] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
    general: "",
  })

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))

    // Clear error when typing
    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: "",
      }))
    }
  }

  const validateForm = () => {
    let isValid = true
    const newErrors = {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
      general: "",
    }

    if (!formData.currentPassword) {
      newErrors.currentPassword = "Моля, въведете текущата парола"
      isValid = false
    }

    if (!formData.newPassword) {
      newErrors.newPassword = "Моля, въведете нова парола"
      isValid = false
    } else if (formData.newPassword.length < 6) {
      newErrors.newPassword = "Паролата трябва да бъде поне 6 символа"
      isValid = false
    }

    if (!formData.confirmPassword) {
      newErrors.confirmPassword = "Моля, потвърдете новата парола"
      isValid = false
    } else if (formData.newPassword !== formData.confirmPassword) {
      newErrors.confirmPassword = "Паролите не съвпадат"
      isValid = false
    }

    setErrors(newErrors)
    return isValid
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!validateForm()) return

    setIsLoading(true)
    setErrors({ currentPassword: "", newPassword: "", confirmPassword: "", general: "" })

    try {
      const response = await fetch("/api/change-password", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          currentPassword: formData.currentPassword,
          newPassword: formData.newPassword,
        }),
        credentials: "include",
      })

      const data = await response.json()

      if (!response.ok) {
        if (response.status === 400 && data.error === "Текущата парола е грешна") {
          setErrors((prev) => ({ ...prev, currentPassword: data.error }))
        } else {
          setErrors((prev) => ({ ...prev, general: data.error || "Възникна грешка при промяната на паролата" }))
        }
        toast({
          title: "Грешка",
          description: data.error || "Възникна грешка при промяната на паролата",
          variant: "destructive",
        })
      } else {
        toast({
          title: "Успех",
          description: "Паролата е променена успешно",
        })

        // Reset form
        setFormData({
          currentPassword: "",
          newPassword: "",
          confirmPassword: "",
        })

        // Redirect back to account page after a short delay
        setTimeout(() => {
          router.push("/account")
        }, 1500)
      }
    } catch (error) {
      console.error("Error changing password:", error)
      setErrors((prev) => ({ ...prev, general: "Възникна грешка при промяната на паролата" }))
      toast({
        title: "Грешка",
        description: "Възникна грешка при промяната на паролата",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <Button variant="ghost" onClick={() => router.back()} className="mb-4 gap-2">
        <ArrowLeft className="h-4 w-4" />
        Назад
      </Button>

      <h1 className="text-3xl font-bold mb-6">Смяна на парола</h1>

      <Card>
        <CardHeader>
          <CardTitle>Променете вашата парола</CardTitle>
        </CardHeader>
        <form onSubmit={handleSubmit}>
          <CardContent className="space-y-4">
            {errors.general && (
              <div className="bg-red-50 p-3 rounded-md border border-red-200">
                <p className="text-sm text-red-600">{errors.general}</p>
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="currentPassword">
                Текуща парола <span className="text-red-500">*</span>
              </Label>
              <Input
                id="currentPassword"
                name="currentPassword"
                type="password"
                value={formData.currentPassword}
                onChange={handleChange}
                disabled={isLoading}
              />
              {errors.currentPassword && <p className="text-sm text-red-500">{errors.currentPassword}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="newPassword">
                Нова парола <span className="text-red-500">*</span>
              </Label>
              <Input
                id="newPassword"
                name="newPassword"
                type="password"
                value={formData.newPassword}
                onChange={handleChange}
                disabled={isLoading}
              />
              {errors.newPassword && <p className="text-sm text-red-500">{errors.newPassword}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="confirmPassword">
                Потвърдете новата парола <span className="text-red-500">*</span>
              </Label>
              <Input
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                value={formData.confirmPassword}
                onChange={handleChange}
                disabled={isLoading}
              />
              {errors.confirmPassword && <p className="text-sm text-red-500">{errors.confirmPassword}</p>}
            </div>
          </CardContent>
          <CardFooter>
            <Button type="submit" className="gap-2" disabled={isLoading}>
              {isLoading ? (
                <>
                  <span className="animate-spin h-4 w-4 border-2 border-current border-t-transparent rounded-full mr-2"></span>
                  Обработка...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" />
                  Запази промените
                </>
              )}
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  )
}
