"use client"
import Link from "next/link"
import { CheckCircle2 } from "lucide-react"
import { Button } from "@/components/ui/button"

export default function RegistrationSuccessPage() {
  return (
    <div className="min-h-screen flex items-center justify-center py-12 px-4" style={{ backgroundColor: "#f3f3f3" }}>
      <div className="w-full max-w-2xl">
        <div className="bg-white rounded-3xl shadow-lg p-12 text-center">
          <div className="flex justify-center mb-6">
            <div className="bg-gradient-to-br from-orange-400 to-orange-500 rounded-full p-8">
              <CheckCircle2 className="h-24 w-24 text-white" />
            </div>
          </div>

          <h1 className="text-2xl font-semibold text-gray-800 mb-4">Успешно завършихте своята</h1>

          <Link href="/signin">
            <Button className="bg-gradient-to-br from-orange-400 to-orange-500 hover:from-orange-500 hover:to-orange-600 text-white text-lg font-semibold py-6 px-12 rounded-full transition-all duration-200 shadow-md">
              Регистрация
            </Button>
          </Link>
        </div>
      </div>
    </div>
  )
}
