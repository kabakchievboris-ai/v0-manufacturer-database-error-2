"use client"

import type React from "react"

import { useState } from "react"
import Link from "next/link"
import Image from "next/image"
import { ArrowLeft, Check, Mail, ArrowRight } from "lucide-react"

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSubmitted, setIsSubmitted] = useState(false)
  const [error, setError] = useState("")

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!email.trim()) {
      setError("Имейлът е задължителен")
      return
    }

    if (!/\S+@\S+\.\S+/.test(email)) {
      setError("Моля, въведете валиден имейл адрес")
      return
    }

    setError("")
    setIsSubmitting(true)

    // Simulate API call
    setTimeout(() => {
      setIsSubmitting(false)
      setIsSubmitted(true)
      // In a real app, you would handle password reset request here
      console.log("Password reset requested for:", email)
    }, 1500)
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-gradient-to-b from-blue-50 to-white py-12 px-4 sm:px-6 lg:px-8">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-lg shadow-lg overflow-hidden border-0">
          {/* Header */}
          <div className="bg-gradient-to-r from-blue-50 to-blue-100 p-6 border-b border-gray-100">
            <div className="flex justify-center mb-4">
              <Link href="/">
                <Image
                  src="/images/spados-logo-01.avif"
                  alt="SPADOS Logo"
                  width={200}
                  height={80}
                  priority
                  className="h-auto"
                />
              </Link>
            </div>
            <h1 className="text-2xl font-bold text-center text-gray-800">Възстановяване на парола</h1>
            <p className="text-center text-gray-600 mt-2">
              Въведете вашия имейл и ще ви изпратим линк за възстановяване на паролата
            </p>
          </div>

          {/* Form */}
          <div className="p-6">
            {!isSubmitted ? (
              <form onSubmit={handleSubmit}>
                {/* Email Field */}
                <div className="mb-6">
                  <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                    <Mail className="h-4 w-4 inline mr-1 opacity-70" />
                    Имейл адрес
                  </label>
                  <input
                    type="email"
                    id="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value)
                      if (error) setError("")
                    }}
                    className={`w-full px-3 py-2 border ${error ? "border-red-500" : "border-gray-300"} rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50`}
                    placeholder="example@email.com"
                  />
                  {error && <p className="mt-1 text-sm text-red-600 animate-fadeIn">{error}</p>}
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className={`w-full bg-[#2AABE2] hover:bg-[#1E8CBF] text-white font-medium py-3 px-4 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors flex items-center justify-center ${
                    isSubmitting ? "opacity-70 cursor-not-allowed" : ""
                  }`}
                >
                  {isSubmitting ? (
                    <>
                      <svg
                        className="animate-spin -ml-1 mr-2 h-4 w-4 text-white"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                      >
                        <circle
                          className="opacity-25"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="4"
                        ></circle>
                        <path
                          className="opacity-75"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                        ></path>
                      </svg>
                      Изпращане...
                    </>
                  ) : (
                    <>
                      Изпрати линк за възстановяване
                      <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                    </>
                  )}
                </button>

                {/* Back to Sign In */}
                <div className="mt-4 text-center">
                  <Link
                    href="/signin"
                    className="inline-flex items-center text-blue-500 hover:text-blue-700 transition-colors"
                  >
                    <ArrowLeft size={16} className="mr-1" />
                    Обратно към вход
                  </Link>
                </div>
              </form>
            ) : (
              <div className="text-center py-6 animate-fadeIn">
                <div className="mx-auto w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mb-4">
                  <Check size={32} className="text-blue-600" />
                </div>
                <h2 className="text-xl font-bold mb-2 text-gray-800">Проверете вашия имейл</h2>
                <p className="text-gray-600 mb-6">
                  Изпратихме линк за възстановяване на паролата на <span className="font-medium">{email}</span>
                </p>
                <p className="text-sm text-gray-500 mb-6">
                  Ако не виждате имейла, проверете и в други папки като спам, социални или други папки.
                </p>
                <button
                  onClick={() => setIsSubmitted(false)}
                  className="text-blue-500 hover:text-blue-700 hover:underline transition-colors"
                >
                  Опитайте с друг имейл
                </button>
                <div className="mt-4">
                  <Link
                    href="/signin"
                    className="inline-flex items-center text-blue-500 hover:text-blue-700 transition-colors"
                  >
                    <ArrowLeft size={16} className="mr-1" />
                    Обратно към вход
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  )
}
