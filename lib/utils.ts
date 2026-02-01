import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

// Function to format price with Bulgarian Lev currency
export const formatPrice = (price: number | string | null | undefined) => {
  // Handle null, undefined, or empty values
  if (price === null || price === undefined || price === "") {
    return "N/A"
  }

  // Convert string to number if needed
  const numericPrice = typeof price === "string" ? Number.parseFloat(price) : price

  // Check if it's a valid number
  if (isNaN(numericPrice)) {
    return "N/A"
  }

  // Format the price with Bulgarian locale
  return new Intl.NumberFormat("bg-BG", {
    style: "currency",
    currency: "BGN",
    currencyDisplay: "symbol",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(numericPrice)
}

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
