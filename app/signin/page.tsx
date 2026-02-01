"use client"

import type React from "react"
import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Loader2 } from "lucide-react"

export default function SignInPage() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setIsLoading(true)

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      })

      const data = await response.json()

      if (data.success) {
        router.push("/account")
        router.refresh()
      } else {
        setError(data.error || "Неуспешен вход. Моля, проверете вашите данни.")
      }
    } catch (err) {
      console.error("Login error:", err)
      setError("Възникна грешка при входа. Моля, опитайте отново.")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#f3f3f3] py-12 px-4 sm:px-6 lg:px-8">
      <div className="w-full max-w-6xl grid md:grid-cols-2 gap-8">
        <div className="bg-white rounded-3xl shadow-lg p-12 flex flex-col justify-center">
          <h2 className="text-4xl font-bold text-center mb-8 bg-gradient-to-br from-blue-500 via-blue-600 to-blue-700 bg-clip-text text-transparent">
            Вход
          </h2>

          {error && (
            <div className="mb-6 p-4 bg-[#ffe2e3] border border-[#f04444] rounded-full text-[#f04444] text-sm text-center">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="email" className="block text-base font-medium text-gray-700 mb-2">
                Email:
              </label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full px-6 py-4 border border-[#e5e5e5] rounded-full shadow-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors text-base bg-[#f9f9f9]"
                placeholder="Въведете потребителско име"
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-base font-medium text-gray-700 mb-2">
                Парола:
              </label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full px-6 py-4 border border-[#e5e5e5] rounded-full shadow-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors text-base bg-[#f9f9f9]"
                placeholder="Въведете парола"
              />
            </div>

            <Button
              type="submit"
              className="w-full py-4 px-6 text-base font-semibold rounded-full text-white bg-gradient-to-br from-blue-500 via-blue-600 to-blue-700 hover:from-blue-600 hover:via-blue-700 hover:to-blue-800 transition-all duration-200 shadow-md disabled:opacity-50"
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin inline" /> Вход...
                </>
              ) : (
                "ВХОД"
              )}
            </Button>
          </form>

          <div className="mt-8 text-center">
            <Link
              href="/forgot-password"
              className="text-sm text-gray-700 hover:text-gray-900 underline transition-colors"
            >
              Забравена парола?
            </Link>
          </div>
        </div>

        <div className="bg-gradient-to-br from-blue-500 via-blue-600 to-blue-700 rounded-3xl shadow-lg p-12 flex flex-col justify-center text-white">
          <h2 className="text-4xl font-bold mb-6">Нямате профил?</h2>

          <p className="text-lg mb-8 leading-relaxed">
            Регистрирайте се в praktis.bg, за да получите достъп до своите поръчки, да следите практиките или направите
            списък с покупки.
          </p>

          <Link href="/register">
            <Button
              variant="outline"
              className="w-full max-w-xs py-4 px-8 text-base font-semibold rounded-full bg-transparent border-2 border-white text-white hover:bg-white hover:text-blue-600 transition-all duration-200"
            >
              РЕГИСТРАЦИЯ
            </Button>
          </Link>
        </div>
      </div>
    </div>
  )
}
