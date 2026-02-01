"use client"

import { useState, useEffect } from "react"
import Image from "next/image"

interface ManufacturerLogoProps {
  name: string
  size?: number
  className?: string
}

export default function ManufacturerLogo({ name, size = 32, className = "" }: ManufacturerLogoProps) {
  const [logo, setLogo] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchLogo = async () => {
      if (!name) {
        setLoading(false)
        return
      }

      try {
        setLoading(true)
        const response = await fetch(`/api/manufacturer?name=${encodeURIComponent(name)}`)

        if (response.ok) {
          const data = await response.json()
          if (data.manufacturer && data.manufacturer.image) {
            setLogo(data.manufacturer.image)
          }
        } else {
          const errorData = await response.json()
          setError(errorData.error || "Failed to fetch manufacturer logo")
        }
      } catch (error) {
        console.error("Error fetching manufacturer logo:", error)
        setError("Failed to fetch manufacturer logo")
      } finally {
        setLoading(false)
      }
    }

    fetchLogo()
  }, [name])

  if (loading) {
    return (
      <div
        className={`w-${size / 4} h-${size / 4} bg-gray-200 rounded-full animate-pulse ${className}`}
        style={{ width: size, height: size }}
      />
    )
  }

  if (error || !logo) {
    // Fallback to initials if no logo is found
    return (
      <div
        className={`w-${size / 4} h-${size / 4} bg-gray-100 border border-gray-200 rounded-full flex items-center justify-center text-gray-500 font-medium ${className}`}
        style={{ width: size, height: size }}
      >
        {name ? name.substring(0, 2).toUpperCase() : "BR"}
      </div>
    )
  }

  return (
    <div
      className={`relative w-${size / 4} h-${size / 4} rounded-full overflow-hidden ${className}`}
      style={{ width: size, height: size }}
    >
      <Image src={logo || "/placeholder.svg"} alt={name} fill className="object-contain" />
    </div>
  )
}
