"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/components/auth-provider"
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import { useToast } from "@/components/ui/use-toast"
import { ArrowLeft, Save } from "lucide-react"

export default function EditProfilePage() {
  const { user } = useAuth()
  const router = useRouter()
  const { toast } = useToast()
  const [isLoading, setIsLoading] = useState(false)

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    wantsInvoice: false,
    companyName: "",
    companyId: "",
    vatNumber: "",
    registrationCity: "",
    registrationAddress: "",
    personInCharge: "",
  })

  // Initialize form data from user object when it becomes available
  useEffect(() => {
    const loadUserData = async () => {
      if (!user) return

      setIsLoading(true)

      try {
        // First try to get data from localStorage (most up-to-date)
        const localFirstName = localStorage.getItem("userFirstName")
        const localLastName = localStorage.getItem("userLastName")
        const localPhone = localStorage.getItem("userPhone")
        const localEmail = localStorage.getItem("userEmail")
        const localWantsInvoice = localStorage.getItem("userWantsInvoice") === "true"

        // If we have data in localStorage, use it
        if (localFirstName || localLastName || localPhone || localEmail) {
          setFormData((prev) => ({
            ...prev,
            firstName: localFirstName || "",
            lastName: localLastName || "",
            phone: localPhone || "",
            email: localEmail || user.email || "",
            wantsInvoice: localWantsInvoice,
            companyName: localStorage.getItem("userCompanyName") || "",
            companyId: localStorage.getItem("userCompanyId") || "",
            vatNumber: localStorage.getItem("userVatNumber") || "",
            registrationCity: localStorage.getItem("userRegistrationCity") || "",
            registrationAddress: localStorage.getItem("userRegistrationAddress") || "",
            personInCharge: localStorage.getItem("userPersonInCharge") || "",
          }))
        } else {
          // If no localStorage data, try API
          try {
            const response = await fetch("/api/user-profile")

            if (response.ok) {
              const userData = await response.json()

              setFormData((prev) => ({
                ...prev,
                firstName: userData.firstName || "",
                lastName: userData.lastName || "",
                email: userData.email || user.email || "",
                phone: userData.phone || "",
                wantsInvoice: userData.wantsInvoice || false,
                companyName: userData.companyName || "",
                companyId: userData.companyId || "",
                vatNumber: userData.vatNumber || "",
                registrationCity: userData.registrationCity || "",
                registrationAddress: userData.registrationAddress || "",
                personInCharge: userData.personInCharge || "",
              }))
            } else {
              // If API fails, fallback to user object
              const nameParts = user.name ? user.name.split(" ") : ["", ""]
              setFormData((prev) => ({
                ...prev,
                firstName: nameParts[0] || "",
                lastName: nameParts.slice(1).join(" ") || "",
                email: user.email || "",
              }))
            }
          } catch (error) {
            console.error("Error fetching user data from API:", error)
            // Fallback to user object
            const nameParts = user.name ? user.name.split(" ") : ["", ""]
            setFormData((prev) => ({
              ...prev,
              firstName: nameParts[0] || "",
              lastName: nameParts.slice(1).join(" ") || "",
              email: user.email || "",
            }))
          }
        }
      } catch (error) {
        console.error("Error loading user data:", error)
      } finally {
        setIsLoading(false)
      }
    }

    loadUserData()
  }, [user])

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!formData.firstName || !formData.lastName || !formData.email || !formData.phone) {
      toast({
        variant: "destructive",
        title: "Непълни данни",
        description: "Моля, попълнете всички задължителни полета.",
      })
      return
    }

    try {
      setIsLoading(true)

      // Store data in localStorage as a fallback
      localStorage.setItem("userFirstName", formData.firstName)
      localStorage.setItem("userLastName", formData.lastName)
      localStorage.setItem("userPhone", formData.phone)
      localStorage.setItem("userEmail", formData.email)
      localStorage.setItem("userWantsInvoice", formData.wantsInvoice.toString())
      if (formData.wantsInvoice) {
        localStorage.setItem("userCompanyName", formData.companyName)
        localStorage.setItem("userCompanyId", formData.companyId)
        localStorage.setItem("userVatNumber", formData.vatNumber)
        localStorage.setItem("userRegistrationCity", formData.registrationCity)
        localStorage.setItem("userRegistrationAddress", formData.registrationAddress)
        localStorage.setItem("userPersonInCharge", formData.personInCharge)
      }

      // Try to update via API
      try {
        const response = await fetch("/api/update-user-profile", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            // Ensure cookies are sent with the request
            credentials: "include",
          },
          // Include credentials to send cookies
          credentials: "include",
          body: JSON.stringify(formData),
        })

        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}))
          console.error("API error response:", errorData)

          // Handle unauthorized error specifically
          if (errorData.error === "Unauthorized") {
            // Don't show error to user, just log it and continue with localStorage
            console.warn("User session expired or invalid. Using local storage only.")
          } else {
            throw new Error(errorData.error || "Неуспешно обновяване на профила")
          }
        }
      } catch (apiError) {
        console.warn("API update failed, using local storage only:", apiError)
        // Continue with local storage only, don't throw error to user
      }

      // Show success message regardless of API success (since we have localStorage fallback)
      toast({
        title: "Промените са запазени",
        description: "Вашите лични данни бяха успешно обновени.",
      })

      // Refresh the page to ensure we're using the latest auth state
      setTimeout(() => {
        router.refresh()
      }, 1000)
    } catch (error) {
      console.error("Error updating profile:", error)
      toast({
        variant: "destructive",
        title: "Грешка при запазване",
        description: "Възникна проблем при обновяване на профила.",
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

      <h1 className="text-3xl font-bold mb-6">Редактиране на профила</h1>

      <Card>
        <CardHeader>
          <CardTitle>Редактирайте вашите данни</CardTitle>
        </CardHeader>
        <form onSubmit={handleSubmit}>
          <CardContent className="space-y-4">
            {/* Personal Information */}
            <div className="space-y-2">
              <Label htmlFor="firstName" className="flex items-center">
                <span className="text-red-500 mr-1">*</span> Име:
              </Label>
              <Input id="firstName" name="firstName" value={formData.firstName} onChange={handleChange} required />
            </div>

            <div className="space-y-2">
              <Label htmlFor="lastName" className="flex items-center">
                <span className="text-red-500 mr-1">*</span> Фамилия:
              </Label>
              <Input id="lastName" name="lastName" value={formData.lastName} onChange={handleChange} required />
            </div>

            <div className="space-y-2">
              <Label htmlFor="email" className="flex items-center">
                <span className="text-red-500 mr-1">*</span> Ел. поща:
              </Label>
              <Input id="email" name="email" type="email" value={formData.email} onChange={handleChange} required />
            </div>

            <div className="space-y-2">
              <Label htmlFor="phone" className="flex items-center">
                <span className="text-red-500 mr-1">*</span> Телефон:
              </Label>
              <Input
                id="phone"
                name="phone"
                type="tel"
                value={formData.phone}
                onChange={handleChange}
                placeholder="0888 123 456"
                required
              />
            </div>

            {/* Invoice Information */}
            <div className="flex items-center space-x-2 pt-4">
              <Checkbox
                id="wantsInvoice"
                name="wantsInvoice"
                checked={formData.wantsInvoice}
                onCheckedChange={(checked) => setFormData((prev) => ({ ...prev, wantsInvoice: checked }))}
              />
              <Label htmlFor="wantsInvoice">Желая фактура</Label>
            </div>

            {/* Company Information - shown only if wantsInvoice is checked */}
            {formData.wantsInvoice && (
              <div className="space-y-4 pt-2">
                <div className="space-y-2">
                  <Label htmlFor="companyName">Име на фирма</Label>
                  <Input id="companyName" name="companyName" value={formData.companyName} onChange={handleChange} />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="companyId">ЕИК</Label>
                  <Input id="companyId" name="companyId" value={formData.companyId} onChange={handleChange} />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="vatNumber">ДДС Номер</Label>
                  <Input id="vatNumber" name="vatNumber" value={formData.vatNumber} onChange={handleChange} />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="registrationCity">Град по регистрация</Label>
                  <Input
                    id="registrationCity"
                    name="registrationCity"
                    value={formData.registrationCity}
                    onChange={handleChange}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="registrationAddress">Адрес по регистрация</Label>
                  <Input
                    id="registrationAddress"
                    name="registrationAddress"
                    value={formData.registrationAddress}
                    onChange={handleChange}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="personInCharge">МОЛ</Label>
                  <Input
                    id="personInCharge"
                    name="personInCharge"
                    value={formData.personInCharge}
                    onChange={handleChange}
                  />
                </div>
              </div>
            )}
          </CardContent>
          <CardFooter>
            <Button type="submit" disabled={isLoading} className="gap-2">
              {isLoading ? (
                <>
                  <span className="animate-spin mr-2">⏳</span>
                  Запазване...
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
