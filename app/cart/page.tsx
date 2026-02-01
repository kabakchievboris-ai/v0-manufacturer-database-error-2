import type { Metadata } from "next"
import CartClientPage from "./cart-client-page"

export const metadata: Metadata = {
  title: "Кошница | Наслука | Вашите Продукти за Риболов",
  description:
    "Прегледайте продуктите в кошницата си. Безплатна доставка за поръчки над 100 лв. Сигурно плащане, бърза доставка до 2-3 работни дни.",
  robots: {
    index: false,
    follow: true,
  },
}

export default function CartPage() {
  return <CartClientPage />
}
