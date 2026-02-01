"use client"

import { useEffect, useState } from "react"

interface CountdownTimerProps {
  endDate: string
  className?: string
}

export function CountdownTimer({ endDate, className = "" }: CountdownTimerProps) {
  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
  })
  const [isExpired, setIsExpired] = useState(false)

  useEffect(() => {
    const calculateTimeLeft = () => {
      const difference = new Date(endDate).getTime() - new Date().getTime()

      if (difference <= 0) {
        setIsExpired(true)
        return
      }

      setTimeLeft({
        days: Math.floor(difference / (1000 * 60 * 60 * 24)),
        hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((difference / 1000 / 60) % 60),
        seconds: Math.floor((difference / 1000) % 60),
      })
    }

    calculateTimeLeft()
    const timer = setInterval(calculateTimeLeft, 1000)

    return () => clearInterval(timer)
  }, [endDate])

  if (isExpired) {
    return <div className={`text-red-600 font-medium ${className}`}>Offer expired</div>
  }

  return (
    <div className={`flex items-center gap-1 text-sm ${className}`}>
      <div className="flex flex-col items-center">
        <span className="text-lg font-bold">{timeLeft.days}</span>
        <span className="text-xs text-gray-500">days</span>
      </div>
      <span className="text-lg">:</span>
      <div className="flex flex-col items-center">
        <span className="text-lg font-bold">{timeLeft.hours.toString().padStart(2, "0")}</span>
        <span className="text-xs text-gray-500">hrs</span>
      </div>
      <span className="text-lg">:</span>
      <div className="flex flex-col items-center">
        <span className="text-lg font-bold">{timeLeft.minutes.toString().padStart(2, "0")}</span>
        <span className="text-xs text-gray-500">min</span>
      </div>
      <span className="text-lg">:</span>
      <div className="flex flex-col items-center">
        <span className="text-lg font-bold">{timeLeft.seconds.toString().padStart(2, "0")}</span>
        <span className="text-xs text-gray-500">sec</span>
      </div>
    </div>
  )
}
