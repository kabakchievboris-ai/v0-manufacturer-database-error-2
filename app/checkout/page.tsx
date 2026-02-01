import type { Metadata } from "next"
import CheckoutClient from "./checkout-client"

export const metadata: Metadata = {
  title: "Завършване на Поръчка | Наслука | Checkout",
  description: "Завършете поръчката си безопасно и лесно. Множество опции за доставка и плащане.",
  robots: {
    index: false,
    follow: false,
  },
}

export default function CheckoutPage() {
  return <CheckoutClient />
}
