"use client"

import { useEffect, useState } from "react"
import { Heart, X } from "lucide-react"

interface WishlistNotificationProps {
  show: boolean
  isAdded: boolean
  onClose: () => void
}

export default function WishlistNotification({ show, isAdded, onClose }: WishlistNotificationProps) {
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    if (show) {
      setIsVisible(true)
      const timer = setTimeout(() => {
        setIsVisible(false)
        onClose()
      }, 3000)

      return () => clearTimeout(timer)
    }
  }, [show, onClose])

  if (!show) return null

  return (
    <div
      className={`fixed bottom-4 right-4 z-50 flex items-center p-4 rounded-lg shadow-lg transition-opacity duration-300 ${
        isVisible ? "opacity-100" : "opacity-0"
      } ${isAdded ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}
    >
      <div className="mr-3">
        {isAdded ? (
          <Heart className="h-5 w-5 text-green-500 fill-green-500" />
        ) : (
          <Heart className="h-5 w-5 text-red-500" />
        )}
      </div>
      <div className="mr-2">
        {isAdded ? "Продуктът е добавен в списъка с желания" : "Продуктът е премахнат от списъка с желания"}
      </div>
      <button
        onClick={() => {
          setIsVisible(false)
          onClose()
        }}
        className="ml-auto"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  )
}
