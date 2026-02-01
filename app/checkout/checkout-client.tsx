"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { useCart } from "@/context/cart-context"
import { processCheckout } from "./actions"
import Link from "next/link"
import Image from "next/image"
import { useAuth } from "@/components/auth-provider"
import { Check, ChevronDown } from "lucide-react"
import CheckoutHeader from "@/components/checkout-header"

export default function CheckoutClient() {
  const { items, totalPrice, clearCart } = useCart()
  const router = useRouter()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const { user, isLoading } = useAuth()
  const [currentStep, setCurrentStep] = useState(1) // 1: Personal, 2: Delivery, 3: Payment
  const [deliveryMethod, setDeliveryMethod] = useState("")
  const [paymentMethod, setPaymentMethod] = useState("")
  const [wantInvoice, setWantInvoice] = useState(false)
  const [wantRegister, setWantRegister] = useState(false)
  const [phonePreference, setPhonePreference] = useState("yes")
  const [discountCode, setDiscountCode] = useState("")
  const [voucherCode, setVoucherCode] = useState("")
  const [newsletter, setNewsletter] = useState(false)
  const [acceptTerms, setAcceptTerms] = useState(false)
  const [isClient, setIsClient] = useState(false)

  const [selectedStore, setSelectedStore] = useState("")
  const [selectedCity, setSelectedCity] = useState("")
  const [postalCode, setPostalCode] = useState("")
  const [selectedOffice, setSelectedOffice] = useState("")
  const [address, setAddress] = useState("")

  const [validationErrors, setValidationErrors] = useState<{
    firstName?: string
    lastName?: string
    phone?: string
    email?: string
  }>({})

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    phone: "",
    email: "",
  })

  const [orderComment, setOrderComment] = useState("")
  const [agreeToTerms, setAgreeToTerms] = useState(false)
  const [isOver18, setIsOver18] = useState(false)
  const [subscribeNewsletter, setSubscribeNewsletter] = useState(false)

  useEffect(() => {
    setIsClient(true)
  }, [])

  const formatEUR = (price: number) => {
    return new Intl.NumberFormat("de-DE", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(price)
  }

  const formatBGN = (price: number) => {
    return new Intl.NumberFormat("de-DE", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(price * 1.9558)
  }

  const getShippingCost = () => {
    switch (deliveryMethod) {
      case "office_speedy":
        return 0.0
      case "address_speedy":
        return 7.85
      case "office_econt":
        return 9.93
      case "address_econt":
        return 11.98
      case "store_pickup":
        return 0.0
      default:
        return 0.0
    }
  }

  const shippingCost = getShippingCost()
  const finalTotal = totalPrice + shippingCost

  const ensureNumber = (value: any) => {
    if (typeof value === "string") {
      return Number.parseFloat(value) || 0
    }
    return typeof value === "number" ? value : 0
  }

  const validatePersonalData = () => {
    const errors: typeof validationErrors = {}

    if (!formData.firstName || formData.firstName.trim().length < 2) {
      errors.firstName = "Името е невалидно"
    }

    if (!formData.lastName || formData.lastName.trim().length < 2) {
      errors.lastName = "Фамилията е невалидна"
    }

    if (!formData.phone || !/^\+?[\d\s-]{8,}$/.test(formData.phone)) {
      errors.phone = "Невалиден телефон"
    }

    if (!formData.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      errors.email = "Невалиден имейл адрес"
    }

    return errors
  }

  const handleContinue = () => {
    if (currentStep === 1) {
      const errors = validatePersonalData()
      if (Object.keys(errors).length > 0) {
        setValidationErrors(errors)
        setError("Моля, коригирайте грешките във формата.")
        return
      }
      setValidationErrors({})
      setError(null)
      setCurrentStep(2)
    } else if (currentStep === 2) {
      if (!deliveryMethod) {
        setError("Моля, изберете метод за доставка.")
        return
      }
      setError(null)
      setCurrentStep(3)
    } else if (currentStep === 3) {
      if (!paymentMethod) {
        setError("Моля, изберете метод за плащане.")
        return
      }
      setError(null)
      setCurrentStep(4)
    }
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    const formDataToSubmit = new FormData()
    formDataToSubmit.append("firstName", formData.firstName)
    formDataToSubmit.append("lastName", formData.lastName)
    formDataToSubmit.append("phone", formData.phone)
    formDataToSubmit.append("email", formData.email)
    formDataToSubmit.append("deliveryMethod", deliveryMethod)
    formDataToSubmit.append("paymentMethod", paymentMethod)
    formDataToSubmit.append("wantInvoice", wantInvoice.toString())
    formDataToSubmit.append("orderComment", orderComment)
    formDataToSubmit.append("agreeToTerms", agreeToTerms.toString())
    formDataToSubmit.append("isOver18", isOver18.toString())
    formDataToSubmit.append("subscribeNewsletter", subscribeNewsletter.toString())

    // Added delivery form data
    formDataToSubmit.append("selectedStore", selectedStore)
    formDataToSubmit.append("selectedCity", selectedCity)
    formDataToSubmit.append("postalCode", postalCode)
    formDataToSubmit.append("selectedOffice", selectedOffice)
    formDataToSubmit.append("address", address)

    setIsSubmitting(true)
    setError(null)

    try {
      const result = await processCheckout(formDataToSubmit, items)

      if (result.success) {
        clearCart()
        router.push(`/order-confirmation?orderId=${result.orderId}`)
      } else {
        setError(result.message || "Възникна грешка при обработката на поръчката. Моля, опитайте отново.")
      }
    } catch (err) {
      console.error("Checkout error:", err)
      setError("Възникна неочаквана грешка. Моля, опитайте отново.")
    } finally {
      setIsSubmitting(false)
    }
  }

  if (!isClient) {
    return (
      <div className="container mx-auto px-4 py-8 flex justify-center items-center min-h-[60vh]">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-green-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-lg">Loading...</p>
        </div>
      </div>
    )
  }

  if (items.length === 0) {
    return (
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold mb-6">Checkout</h1>
        <div className="bg-white rounded-lg shadow-md p-6 text-center">
          <p className="mb-4">Вашата кошница е празна. Моля, добавете продукти преди да продължите.</p>
          <Link
            href="/home"
            className="inline-block bg-green-600 hover:bg-green-700 text-white font-medium py-2 px-6 rounded-full"
          >
            Разгледай продукти
          </Link>
        </div>
      </div>
    )
  }

  return (
    <>
      <CheckoutHeader />
      <div className="min-h-screen py-8" style={{ backgroundColor: "#f3f3f3" }}>
        <div className="container mx-auto px-2 max-w-7xl">
          {error && <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-6">{error}</div>}

          <form onSubmit={handleSubmit} className="flex flex-col lg:flex-row gap-4">
            <div className="lg:w-2/3 space-y-4">
              {/* Personal Data Section */}
              <div className="bg-white rounded-3xl shadow-sm p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold">Лични данни</h2>
                  {currentStep > 1 && (
                    <div className="w-10 h-10 bg-[#5cb85c] rounded-full flex items-center justify-center">
                      <Check className="w-6 h-6 text-white" />
                    </div>
                  )}
                </div>

                {currentStep === 1 && (
                  <>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                      <div>
                        <label className="block text-sm mb-2">Име</label>
                        <input
                          type="text"
                          value={formData.firstName}
                          onChange={(e) => {
                            setFormData({ ...formData, firstName: e.target.value })
                            setValidationErrors((prev) => ({ ...prev, firstName: undefined }))
                          }}
                          className={`w-full px-4 py-3 rounded-full border focus:outline-none focus:ring-2 shadow-sm transition-colors ${
                            validationErrors.firstName
                              ? "border-[#f04444] bg-[#ffe2e3] focus:ring-red-500 focus:border-[#f04444]"
                              : "border-[#e5e5e5] bg-white focus:ring-blue-500 focus:border-blue-500"
                          }`}
                        />
                        {validationErrors.firstName && (
                          <p className="text-[#f04444] text-sm mt-1">{validationErrors.firstName}</p>
                        )}
                      </div>

                      <div>
                        <label className="block text-sm mb-2">Фамилия</label>
                        <input
                          type="text"
                          value={formData.lastName}
                          onChange={(e) => {
                            setFormData({ ...formData, lastName: e.target.value })
                            setValidationErrors((prev) => ({ ...prev, lastName: undefined }))
                          }}
                          className={`w-full px-4 py-3 rounded-full border focus:outline-none focus:ring-2 shadow-sm transition-colors ${
                            validationErrors.lastName
                              ? "border-[#f04444] bg-[#ffe2e3] focus:ring-red-500 focus:border-[#f04444]"
                              : "border-[#e5e5e5] bg-white focus:ring-blue-500 focus:border-blue-500"
                          }`}
                        />
                        {validationErrors.lastName && (
                          <p className="text-[#f04444] text-sm mt-1">{validationErrors.lastName}</p>
                        )}
                      </div>

                      <div>
                        <label className="block text-sm mb-2">Телефон</label>
                        <input
                          type="tel"
                          value={formData.phone}
                          onChange={(e) => {
                            setFormData({ ...formData, phone: e.target.value })
                            setValidationErrors((prev) => ({ ...prev, phone: undefined }))
                          }}
                          className={`w-full px-4 py-3 rounded-full border focus:outline-none focus:ring-2 shadow-sm transition-colors ${
                            validationErrors.phone
                              ? "border-[#f04444] bg-[#ffe2e3] focus:ring-red-500 focus:border-[#f04444]"
                              : "border-[#e5e5e5] bg-white focus:ring-blue-500 focus:border-blue-500"
                          }`}
                        />
                        {validationErrors.phone && (
                          <p className="text-[#f04444] text-sm mt-1">{validationErrors.phone}</p>
                        )}
                      </div>

                      <div>
                        <label className="block text-sm mb-2">Имейл</label>
                        <input
                          type="email"
                          value={formData.email}
                          onChange={(e) => {
                            setFormData({ ...formData, email: e.target.value })
                            setValidationErrors((prev) => ({ ...prev, email: undefined }))
                          }}
                          className={`w-full px-4 py-3 rounded-full border focus:outline-none focus:ring-2 shadow-sm transition-colors ${
                            validationErrors.email
                              ? "border-[#f04444] bg-[#ffe2e3] focus:ring-red-500 focus:border-[#f04444]"
                              : "border-[#e5e5e5] bg-white focus:ring-blue-500 focus:border-blue-500"
                          }`}
                        />
                        {validationErrors.email && (
                          <p className="text-[#f04444] text-sm mt-1">{validationErrors.email}</p>
                        )}
                      </div>
                    </div>

                    <div className="space-y-3">
                      <label className="flex items-center cursor-pointer border border-[#e5e5e5] rounded-full px-4 py-3 shadow-sm hover:border-gray-400 transition-colors">
                        <input
                          type="checkbox"
                          checked={wantRegister}
                          onChange={(e) => setWantRegister(e.target.checked)}
                          className="w-5 h-5 rounded border-gray-300"
                        />
                        <span className="ml-3 text-sm">Желая да се регистрирам</span>
                      </label>

                      <label className="flex items-center cursor-pointer border border-[#e5e5e5] rounded-full px-4 py-3 shadow-sm hover:border-gray-400 transition-colors">
                        <input
                          type="checkbox"
                          checked={wantInvoice}
                          onChange={(e) => setWantInvoice(e.target.checked)}
                          className="w-5 h-5 rounded border-gray-300"
                        />
                        <span className="ml-3 text-sm">Искам фактура</span>
                      </label>
                    </div>
                  </>
                )}
              </div>

              {/* Delivery Information Section */}
              <div className="bg-white rounded-3xl shadow-sm p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold">Информация за доставка</h2>
                  {currentStep > 2 && (
                    <div className="w-10 h-10 bg-[#5cb85c] rounded-full flex items-center justify-center">
                      <Check className="w-6 h-6 text-white" />
                    </div>
                  )}
                </div>

                {currentStep === 2 && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm mb-2">Опция за доставка</label>
                        <div className="relative">
                          <select
                            value={deliveryMethod}
                            onChange={(e) => setDeliveryMethod(e.target.value)}
                            className="w-full px-4 py-3 rounded-full border-2 bg-white shadow-sm appearance-none focus:outline-none focus:ring-2 focus:ring-blue-500 border-blue-500"
                            style={{
                              borderImage: "linear-gradient(to bottom right, #3b82f6, #2563eb, #1d4ed8) 1",
                            }}
                          >
                            <option value="">Изберете опция</option>
                            <option value="store_pickup">Вземи от магазин</option>
                            <option value="office_econt">Доставка до офис на Еконт</option>
                            <option value="address_delivery">Доставка до адрес</option>
                          </select>
                          <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
                        </div>
                      </div>

                      {deliveryMethod === "store_pickup" && (
                        <div>
                          <label className="block text-sm mb-2">Магазин</label>
                          <div className="relative">
                            <select
                              value={selectedStore}
                              onChange={(e) => setSelectedStore(e.target.value)}
                              className="w-full px-4 py-3 rounded-full border border-[#e5e5e5] bg-white shadow-sm appearance-none focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            >
                              <option value="">Изберете опция</option>
                              <option value="sofia_center">София - Център</option>
                              <option value="plovdiv">Пловдив</option>
                              <option value="varna">Варна</option>
                            </select>
                            <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
                          </div>
                        </div>
                      )}
                    </div>

                    {deliveryMethod === "address_delivery" && (
                      <div className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-sm mb-2">Град/Село:</label>
                            <div className="relative">
                              <select
                                value={selectedCity}
                                onChange={(e) => setSelectedCity(e.target.value)}
                                className="w-full px-4 py-3 rounded-full border border-[#e5e5e5] bg-white shadow-sm appearance-none focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                              >
                                <option value="">ИЗБЕРЕТЕ ГРАД</option>
                                <option value="sofia">София</option>
                                <option value="plovdiv">Пловдив</option>
                                <option value="varna">Варна</option>
                              </select>
                              <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
                            </div>
                          </div>

                          <div>
                            <label className="block text-sm mb-2">Пощенски код</label>
                            <input
                              type="text"
                              value={postalCode}
                              onChange={(e) => setPostalCode(e.target.value)}
                              className="w-full px-4 py-3 rounded-full border border-[#e5e5e5] bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block text-sm mb-2">Адрес</label>
                          <input
                            type="text"
                            value={address}
                            onChange={(e) => setAddress(e.target.value)}
                            className="w-full px-4 py-3 rounded-full border border-[#e5e5e5] bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                          />
                        </div>
                      </div>
                    )}

                    {deliveryMethod === "office_econt" && (
                      <div className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-sm mb-2">Град/Село:</label>
                            <div className="relative">
                              <select
                                value={selectedCity}
                                onChange={(e) => setSelectedCity(e.target.value)}
                                className="w-full px-4 py-3 rounded-full border border-[#e5e5e5] bg-white shadow-sm appearance-none focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                              >
                                <option value="">ИЗБЕРЕТЕ ГРАД</option>
                                <option value="sofia">София</option>
                                <option value="plovdiv">Пловдив</option>
                                <option value="varna">Варна</option>
                              </select>
                              <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
                            </div>
                          </div>

                          <div>
                            <label className="block text-sm mb-2">Пощенски код</label>
                            <input
                              type="text"
                              value={postalCode}
                              onChange={(e) => setPostalCode(e.target.value)}
                              className="w-full px-4 py-3 rounded-full border border-[#e5e5e5] bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block text-sm mb-2">Избор на офис на Еконт:</label>
                          <div className="relative">
                            <select
                              value={selectedOffice}
                              onChange={(e) => setSelectedOffice(e.target.value)}
                              className="w-full px-4 py-3 rounded-full border border-[#e5e5e5] bg-white shadow-sm appearance-none focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            >
                              <option value="">ИЗБЕРЕТЕ ОФИС</option>
                              <option value="office1">Офис 1</option>
                              <option value="office2">Офис 2</option>
                              <option value="office3">Офис 3</option>
                            </select>
                            <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Payment Section */}
              <div className="bg-white rounded-3xl shadow-sm p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold">Плащане</h2>
                  {currentStep > 3 && (
                    <div className="w-8 h-8 bg-[#5cb85c] rounded-full flex items-center justify-center">
                      <Check className="w-5 h-5 text-white" />
                    </div>
                  )}
                </div>

                {currentStep === 3 && (
                  <div className="space-y-6">
                    {/* Payment Methods */}
                    <div
                      className={`grid ${Number.parseFloat(formatBGN(finalTotal)) >= 400 ? "grid-cols-2" : "grid-cols-1"} gap-4`}
                    >
                      <label className="relative cursor-pointer">
                        <input
                          type="radio"
                          name="payment"
                          value="bank"
                          checked={paymentMethod === "bank"}
                          onChange={(e) => setPaymentMethod(e.target.value)}
                          className="peer sr-only"
                        />
                        <div className="border-2 border-[#e5e5e5] rounded-2xl p-6 peer-checked:border-blue-500 hover:border-gray-300 transition-colors">
                          <div className="flex items-center gap-2 mb-3">
                            <div className="w-5 h-5 rounded-full border-2 border-gray-300 peer-checked:border-blue-500 peer-checked:bg-blue-500 flex items-center justify-center">
                              {paymentMethod === "bank" && <div className="w-2 h-2 bg-white rounded-full" />}
                            </div>
                            <span className="font-bold">Банков превод</span>
                          </div>
                          <div className="flex gap-2">
                            <div className="w-10 h-6 bg-[#1434CB] rounded flex items-center justify-center text-white text-xs font-bold">
                              VISA
                            </div>
                            <div className="w-10 h-6 bg-gradient-to-r from-[#EB001B] to-[#F79E1B] rounded flex items-center justify-center">
                              <div className="w-3 h-3 rounded-full bg-[#FF5F00]" />
                            </div>
                          </div>
                        </div>
                      </label>

                      <label className="relative cursor-pointer">
                        <input
                          type="radio"
                          name="payment"
                          value="card"
                          checked={paymentMethod === "card"}
                          onChange={(e) => setPaymentMethod(e.target.value)}
                          className="peer sr-only"
                        />
                        <div className="border-2 border-[#e5e5e5] rounded-2xl p-6 peer-checked:border-blue-500 hover:border-gray-300 transition-colors">
                          <div className="flex items-center gap-2">
                            <div className="w-5 h-5 rounded-full border-2 border-gray-300 peer-checked:border-blue-500 peer-checked:bg-blue-500 flex items-center justify-center">
                              {paymentMethod === "card" && <div className="w-2 h-2 bg-white rounded-full" />}
                            </div>
                            <span className="font-bold">С Карта</span>
                          </div>
                        </div>
                      </label>

                      {Number.parseFloat(formatBGN(finalTotal)) >= 400 && (
                        <label className="relative cursor-pointer">
                          <input
                            type="radio"
                            name="payment"
                            value="tbi_bank"
                            checked={paymentMethod === "tbi_bank"}
                            onChange={(e) => setPaymentMethod(e.target.value)}
                            className="peer sr-only"
                          />
                          <div className="border-2 border-[#e5e5e5] rounded-2xl p-6 peer-checked:border-yellow-500 hover:border-gray-300 transition-colors bg-gradient-to-br from-yellow-400 to-yellow-500">
                            <div className="flex items-center gap-2">
                              <div className="w-5 h-5 rounded-full border-2 border-white bg-white flex items-center justify-center">
                                {paymentMethod === "tbi_bank" && <div className="w-3 h-3 bg-yellow-500 rounded-full" />}
                              </div>
                              <span className="font-bold text-white">TBI BANK</span>
                            </div>
                          </div>
                        </label>
                      )}

                      {Number.parseFloat(formatBGN(finalTotal)) >= 400 && (
                        <label className="relative cursor-pointer">
                          <input
                            type="radio"
                            name="payment"
                            value="pb_finance"
                            checked={paymentMethod === "pb_finance"}
                            onChange={(e) => setPaymentMethod(e.target.value)}
                            className="peer sr-only"
                          />
                          <div className="border-2 border-[#e5e5e5] rounded-2xl p-6 peer-checked:border-blue-500 hover:border-gray-300 transition-colors">
                            <div className="flex items-center gap-2">
                              <div className="w-5 h-5 rounded-full border-2 border-gray-300 peer-checked:border-blue-500 peer-checked:bg-blue-500 flex items-center justify-center">
                                {paymentMethod === "pb_finance" && <div className="w-2 h-2 bg-white rounded-full" />}
                              </div>
                              <span className="font-bold">ПБ Лични Финанси</span>
                            </div>
                          </div>
                        </label>
                      )}
                    </div>

                    {/* Comment Field */}
                    <div>
                      <label className="block text-sm font-medium mb-2">Коментар към поръчката</label>
                      <textarea
                        value={orderComment}
                        onChange={(e) => setOrderComment(e.target.value)}
                        rows={4}
                        className="w-full px-4 py-3 rounded-2xl border border-[#e5e5e5] bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
                      />
                    </div>

                    {/* Checkboxes */}
                    <div className="space-y-3">
                      <label className="flex items-center gap-3 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={agreeToTerms}
                          onChange={(e) => setAgreeToTerms(e.target.checked)}
                          className="w-5 h-5 rounded border-2 border-gray-300 text-blue-500 focus:ring-2 focus:ring-blue-500"
                        />
                        <span className="text-sm">Съгласявам се с общите условия</span>
                      </label>

                      <label className="flex items-center gap-3 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={isOver18}
                          onChange={(e) => setIsOver18(e.target.checked)}
                          className="w-5 h-5 rounded border-2 border-gray-300 text-blue-500 focus:ring-2 focus:ring-blue-500"
                        />
                        <span className="text-sm">Имам навършени 18 години</span>
                      </label>

                      <label className="flex items-center gap-3 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={subscribeNewsletter}
                          onChange={(e) => setSubscribeNewsletter(e.target.checked)}
                          className="w-5 h-5 rounded border-2 border-gray-300 text-blue-500 focus:ring-2 focus:ring-blue-500"
                        />
                        <span className="text-sm">Запишете ме за бюлетин</span>
                      </label>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Product Summary Sidebar */}
            <div className="lg:w-1/3">
              <div className="bg-white rounded-3xl shadow-sm p-6 sticky top-4">
                <h2 className="text-2xl font-bold mb-6">Моите продукти</h2>

                <div className="space-y-4 mb-6">
                  {items.map((item) => (
                    <div key={item.id} className="flex gap-3">
                      <div className="relative">
                        <div className="w-20 h-20 rounded-lg overflow-hidden bg-gray-100 flex items-center justify-center">
                          <Image
                            src={item.image || "/placeholder.svg?height=80&width=80"}
                            alt={item.name}
                            width={80}
                            height={80}
                            className="object-contain"
                          />
                        </div>
                        <div className="absolute -top-2 -right-2 w-7 h-7 bg-gray-900 text-white rounded-full flex items-center justify-center text-xs font-bold">
                          {item.quantity}x
                        </div>
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-medium mb-2 leading-tight">{item.name}</p>
                        <div className="text-base">
                          <div className="font-bold">{formatEUR(ensureNumber(item.price))} €</div>
                          <div className="font-bold">{formatBGN(ensureNumber(item.price))} лв</div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="bg-gray-100 rounded-2xl p-4 space-y-3 mb-6">
                  <div className="flex justify-between items-center text-base">
                    <span className="font-medium">Обща сума:</span>
                    <div className="text-right">
                      <div className="font-bold">{formatEUR(totalPrice)} €</div>
                      <div className="font-bold">{formatBGN(totalPrice)} лв</div>
                    </div>
                  </div>

                  {currentStep >= 2 && deliveryMethod && (
                    <div className="flex justify-between items-center text-sm text-gray-600">
                      <span>
                        {deliveryMethod === "store_pickup" && "Вземи от обект - Вземи от обект:"}
                        {deliveryMethod === "office_econt" && "Доставка до офис на Еконт:"}
                        {deliveryMethod === "address_delivery" && "Доставка до адрес:"}
                      </span>
                      <div className="text-right">
                        <div>{formatEUR(shippingCost)} €</div>
                        <div>{formatBGN(shippingCost)} лв</div>
                      </div>
                    </div>
                  )}

                  <div className="border-t border-gray-300" />

                  <div className="flex justify-between items-center text-base">
                    <span className="font-bold text-[#5cb85c]">Крайна сума:</span>
                    <div className="text-right">
                      <div className="font-bold text-[#5cb85c]">{formatEUR(finalTotal)} €</div>
                      <div className="font-bold text-[#5cb85c]">{formatBGN(finalTotal)} лв</div>
                    </div>
                  </div>
                </div>

                {currentStep > 1 && (
                  <>
                    <div className="text-center font-bold mb-3 uppercase tracking-wide text-sm">ПРЕДИШНА СТЪПКА</div>
                    <button
                      type="button"
                      onClick={() => setCurrentStep(currentStep - 1)}
                      className="w-full mb-3 bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold py-3 rounded-full transition-all uppercase tracking-wide text-sm"
                    >
                      НАЗАД
                    </button>
                  </>
                )}

                {currentStep < 3 ? (
                  <button
                    type="button"
                    onClick={handleContinue}
                    className="w-full bg-gradient-to-br from-[#5cb85c] via-[#4a9d4a] to-[#3d8b3d] hover:from-[#4a9d4a] hover:via-[#3d8b3d] hover:to-[#2d7a2d] text-white font-bold py-3 rounded-full transition-all uppercase tracking-wide text-sm"
                  >
                    {currentStep === 1 ? "ПРОДЪЛЖЕТЕ КЪМ ДОСТАВКА" : "ПРОДЪЛЖЕТЕ КЪМ ПЛАЩАНЕ"}
                  </button>
                ) : (
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full bg-gradient-to-br from-[#5cb85c] via-[#4a9d4a] to-[#3d8b3d] hover:from-[#4a9d4a] hover:via-[#3d8b3d] hover:to-[#2d7a2d] text-white font-bold py-3 rounded-full transition-all disabled:opacity-50 disabled:cursor-not-allowed uppercase tracking-wide text-sm"
                  >
                    {isSubmitting ? "Обработва се..." : "ЗАВЪРШВАНЕ НА ПОРЪЧКА"}
                  </button>
                )}
              </div>
            </div>
          </form>
        </div>
      </div>
    </>
  )
}
