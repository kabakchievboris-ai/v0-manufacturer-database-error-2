"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"

export default function DebugSessionPage() {
  const [sessionInfo, setSessionInfo] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    checkSession()
  }, [])

  const checkSession = async () => {
    setIsLoading(true)
    setError("")

    try {
      const response = await fetch("/api/auth/me")
      const data = await response.json()
      setSessionInfo(data)
    } catch (err) {
      console.error("Error checking session:", err)
      setError(err.toString())
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <Card className="mb-6">
        <CardHeader className="bg-gray-100">
          <CardTitle className="text-xl">Диагностика на сесията</CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          <div className="mb-4">
            <Button onClick={checkSession} disabled={isLoading}>
              {isLoading ? "Проверка..." : "Провери сесията"}
            </Button>
          </div>

          {error && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
              <p className="font-bold">Грешка:</p>
              <p>{error}</p>
            </div>
          )}

          <div className="bg-gray-100 p-4 rounded">
            <h3 className="font-bold mb-2">Информация за сесията:</h3>
            <pre className="whitespace-pre-wrap">{JSON.stringify(sessionInfo, null, 2)}</pre>
          </div>

          <div className="mt-4">
            <h3 className="font-bold mb-2">Бисквитки:</h3>
            <pre className="whitespace-pre-wrap bg-gray-100 p-4 rounded">{document.cookie || "Няма бисквитки"}</pre>
          </div>

          <div className="mt-4">
            <h3 className="font-bold mb-2">localStorage:</h3>
            <pre className="whitespace-pre-wrap bg-gray-100 p-4 rounded">
              {Object.keys(localStorage)
                .map((key) => `${key}: ${localStorage.getItem(key)}`)
                .join("\n") || "Няма данни в localStorage"}
            </pre>
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-center space-x-4">
        <Button onClick={() => (window.location.href = "/signin")} variant="outline">
          Към страницата за вход
        </Button>
        <Button onClick={() => (window.location.href = "/account")} variant="outline">
          Към акаунт страницата
        </Button>
      </div>
    </div>
  )
}
