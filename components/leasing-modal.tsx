"use client"

import { useState } from "react"
import { X } from "lucide-react"

interface LeasingModalProps {
  isOpen: boolean
  onClose: () => void
  productPrice: number
  productName: string
}

export function LeasingModal({ isOpen, onClose, productPrice, productName }: LeasingModalProps) {
  const [activeTab, setActiveTab] = useState<"tbi" | "pb">("tbi")
  const [selectedPlan, setSelectedPlan] = useState<"equal" | "custom">("equal")

  if (!isOpen) return null

  // Calculate example monthly payments
  const monthlyPayment12 = (productPrice / 12).toFixed(2)
  const monthlyPayment24 = (productPrice / 24).toFixed(2)
  const monthlyPayment36 = (productPrice / 36).toFixed(2)
  const monthlyPayment48 = (productPrice / 48).toFixed(2)

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-[99999] flex items-center justify-center p-2 sm:p-4">
      <div className="bg-white rounded-lg w-full max-w-[95vw] sm:max-w-2xl max-h-[90vh] overflow-y-auto relative">
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-500 hover:text-gray-700 z-10"
          aria-label="Затвори"
        >
          <X size={24} />
        </button>

        {/* Header */}
        <div className="p-4 sm:p-6 pb-4">
          <h2 className="text-xl sm:text-2xl font-bold text-gray-800">Вземи на лизинг</h2>
        </div>

        {/* Tabs */}
        <div className="px-4 sm:px-6">
          <div className="flex border rounded-lg overflow-hidden">
            <button
              onClick={() => setActiveTab("tbi")}
              className={`flex-1 py-2 sm:py-3 px-2 sm:px-4 flex items-center justify-center gap-1 sm:gap-2 transition-colors ${
                activeTab === "tbi" ? "bg-white border-2 border-orange-500" : "bg-gray-50 hover:bg-gray-100"
              }`}
            >
              <div className="bg-black text-white px-1.5 sm:px-2 py-0.5 sm:py-1 rounded text-xs font-bold">tbi</div>
              <span className="font-medium text-xs sm:text-sm">TBI Лизингов калкулатор</span>
            </button>
            <button
              onClick={() => setActiveTab("pb")}
              className={`flex-1 py-2 sm:py-3 px-2 sm:px-4 flex items-center justify-center gap-1 sm:gap-2 transition-colors ${
                activeTab === "pb" ? "bg-white border-2 border-orange-500" : "bg-gray-50 hover:bg-gray-100"
              }`}
            >
              <span className="text-blue-600 font-bold text-xs sm:text-sm">ПБ</span>
              <span className="font-medium text-xs sm:text-sm">ПБ Лични Финаси</span>
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-4 sm:p-6">
          {activeTab === "tbi" ? (
            <div>
              {/* TBI Bank Logo */}
              <div className="flex items-center gap-3 mb-4 sm:mb-6">
                <div className="bg-black text-white px-2 sm:px-3 py-1.5 sm:py-2 rounded-lg">
                  <span className="text-orange-500 font-bold">tbi</span>
                </div>
                <span className="text-xl sm:text-2xl font-bold text-gray-800">bank</span>
              </div>

              {/* Description */}
              <p className="text-sm sm:text-base text-gray-700 mb-4">
                Вземи желания продукт сега, избери подходяща за теб схема на изплащане:
              </p>

              {/* Radio option */}
              <div className="mb-4 sm:mb-6">
                <label className="flex items-center gap-2 sm:gap-3 cursor-pointer">
                  <input
                    type="radio"
                    name="payment-plan"
                    checked={selectedPlan === "equal"}
                    onChange={() => setSelectedPlan("equal")}
                    className="w-4 sm:w-5 h-4 sm:h-5 text-orange-500 accent-orange-500"
                  />
                  <span className="text-orange-500 font-semibold text-sm sm:text-base">
                    На равни вноски до 48 месеца
                  </span>
                </label>
              </div>

              {/* Info text */}
              <div className="text-gray-600 space-y-1.5 sm:space-y-2 mb-4 sm:mb-6 text-sm sm:text-base">
                <p>Не е нужно да избираш, може да имаш всичко!</p>
                <p>Купи на равни вноски стоки от 51.13 до 15338.76 лв., избери най-подходящата за теб вноска.</p>
                <p>С TBI Pay, пазаруването е лесно, гъвкаво и напълно онлайн.</p>
                <p>Контролът е в твоите ръце, не чакай.</p>
                <p className="font-medium">Пазарувай!</p>
              </div>

              {/* Monthly payment examples */}
              <div className="bg-gray-50 rounded-lg p-3 sm:p-4 mb-4 sm:mb-6">
                <h4 className="font-semibold text-gray-800 mb-2 sm:mb-3 text-sm sm:text-base">
                  Примерни месечни вноски за {productName}:
                </h4>
                <div className="grid grid-cols-2 gap-2 sm:gap-3 text-xs sm:text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">12 месеца:</span>
                    <span className="font-semibold">{monthlyPayment12} лв./мес.</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">24 месеца:</span>
                    <span className="font-semibold">{monthlyPayment24} лв./мес.</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">36 месеца:</span>
                    <span className="font-semibold">{monthlyPayment36} лв./мес.</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">48 месеца:</span>
                    <span className="font-semibold">{monthlyPayment48} лв./мес.</span>
                  </div>
                </div>
                <p className="text-xs text-gray-500 mt-2">
                  * Примерните вноски са без лихва. Крайната вноска може да варира.
                </p>
              </div>

              {/* CTA Button */}
              <button
                className="w-full py-3 sm:py-4 px-4 sm:px-6 bg-orange-500 hover:bg-orange-600 text-white font-bold rounded-full transition-colors text-base sm:text-lg"
                onClick={() => {
                  window.open("https://tbibank.bg/", "_blank")
                }}
              >
                ВИЖ СХЕМИТЕ, КОИТО ПРЕДЛАГАМЕ
              </button>
            </div>
          ) : (
            <div>
              {/* PB Personal Finance */}
              <div className="flex items-center gap-3 mb-4 sm:mb-6">
                <span className="text-blue-600 font-bold text-xl sm:text-2xl">ПБ</span>
                <span className="text-xl sm:text-2xl font-bold text-gray-800">Лични Финанси</span>
              </div>

              <p className="text-sm sm:text-base text-gray-700 mb-4">
                Кандидатствай за потребителски кредит от Пощенска банка и получи одобрение до минути!
              </p>

              <div className="text-gray-600 space-y-1.5 sm:space-y-2 mb-4 sm:mb-6 text-sm sm:text-base">
                <p>• Бързо онлайн одобрение</p>
                <p>• Атрактивни лихвени условия</p>
                <p>• Гъвкави срокове на изплащане</p>
                <p>• Без скрити такси</p>
              </div>

              {/* CTA Button */}
              <button
                className="w-full py-3 sm:py-4 px-4 sm:px-6 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-full transition-colors text-base sm:text-lg"
                onClick={() => {
                  window.open("https://www.postbank.bg/", "_blank")
                }}
              >
                КАНДИДАТСТВАЙ СЕГА
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
