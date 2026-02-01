"use client"

import type React from "react"
import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useAuth } from "@/components/auth-provider"

export default function RegisterPage() {
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
    showCompany: false,
    receiveEmails: false,
    terms: false,
  })
  const [error, setError] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()
  const { updateUser } = useAuth()

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target
    setFormData({
      ...formData,
      [name]: type === "checkbox" ? checked : value,
    })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setIsLoading(true)

    if (formData.password !== formData.confirmPassword) {
      setError("Паролите не съвпадат")
      setIsLoading(false)
      return
    }

    if (!formData.terms) {
      setError("Трябва да приемете условията за ползване")
      setIsLoading(false)
      return
    }

    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          firstName: formData.firstName,
          lastName: formData.lastName,
          email: formData.email,
          phone: formData.phone,
          password: formData.password,
        }),
      })

      const data = await response.json()

      if (data.success) {
        router.push("/register/success")
      } else {
        setError(data.error || "Регистрацията е неуспешна. Моля, опитайте отново.")
      }
    } catch (err) {
      setError("Възникна грешка при регистрацията. Моля, опитайте отново.")
      console.error("Registration error:", err)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center py-12 px-4" style={{ backgroundColor: "#f3f3f3" }}>
      <div className="w-full max-w-2xl">
        <div className="bg-white rounded-3xl shadow-lg p-12">
          <h1 className="text-4xl font-bold text-center mb-8 bg-gradient-to-br from-blue-500 via-blue-600 to-blue-700 bg-clip-text text-transparent">
            Регистрация
          </h1>

          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">{error}</div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-2 gap-6">
              <div>
                <label className="block text-gray-800 font-medium mb-2">Име</label>
                <input
                  type="text"
                  name="firstName"
                  value={formData.firstName}
                  onChange={handleChange}
                  required
                  className="w-full px-6 py-3 border-2 border-gray-200 rounded-full focus:border-blue-500 focus:outline-none transition-colors"
                />
              </div>
              <div>
                <label className="block text-gray-800 font-medium mb-2">Фамилия</label>
                <input
                  type="text"
                  name="lastName"
                  value={formData.lastName}
                  onChange={handleChange}
                  required
                  className="w-full px-6 py-3 border-2 border-gray-200 rounded-full focus:border-blue-500 focus:outline-none transition-colors"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-6">
              <div>
                <label className="block text-gray-800 font-medium mb-2">Имейл</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  className="w-full px-6 py-3 border-2 border-gray-200 rounded-full focus:border-blue-500 focus:outline-none transition-colors"
                />
              </div>
              <div>
                <label className="block text-gray-800 font-medium mb-2">Телефон</label>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  className="w-full px-6 py-3 border-2 border-gray-200 rounded-full focus:border-blue-500 focus:outline-none transition-colors"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-6">
              <div>
                <label className="block text-gray-800 font-medium mb-2">Парола</label>
                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  required
                  className="w-full px-6 py-3 border-2 border-gray-200 rounded-full focus:border-blue-500 focus:outline-none transition-colors"
                />
              </div>
              <div>
                <label className="block text-gray-800 font-medium mb-2">Потвърди парола</label>
                <input
                  type="password"
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  required
                  className="w-full px-6 py-3 border-2 border-gray-200 rounded-full focus:border-blue-500 focus:outline-none transition-colors"
                />
              </div>
            </div>

            <div className="space-y-3 mt-6">
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  name="showCompany"
                  checked={formData.showCompany}
                  onChange={handleChange}
                  className="w-5 h-5 rounded border-2 border-gray-300 text-blue-500 focus:ring-blue-500"
                />
                <span className="text-gray-800">Покажи данни за фирма</span>
              </label>

              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  name="receiveEmails"
                  checked={formData.receiveEmails}
                  onChange={handleChange}
                  className="w-5 h-5 rounded border-2 border-gray-300 text-blue-500 focus:ring-blue-500"
                />
                <span className="text-gray-800">Искам да получавам имейли</span>
              </label>

              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  name="terms"
                  checked={formData.terms}
                  onChange={handleChange}
                  className="w-5 h-5 rounded border-2 border-gray-300 text-blue-500 focus:ring-blue-500"
                />
                <span className="text-gray-800">
                  Запознах се и приемам{" "}
                  <Link href="/terms" className="text-blue-500 hover:text-blue-700 underline">
                    общите условия
                  </Link>
                </span>
              </label>
            </div>

            <div className="flex items-center gap-4 mt-8">
              <button
                type="submit"
                disabled={isLoading}
                className="flex-1 py-3 px-8 bg-gradient-to-br from-blue-500 via-blue-600 to-blue-700 text-white font-semibold rounded-full hover:shadow-lg transition-all disabled:opacity-50"
              >
                {isLoading ? "ЗАРЕЖДАНЕ..." : "РЕГИСТРАЦИЯ"}
              </button>
              <Link href="/signin" className="text-blue-600 hover:text-blue-700 font-medium underline">
                ВХОД
              </Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
