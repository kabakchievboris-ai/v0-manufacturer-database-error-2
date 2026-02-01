import type { Metadata } from "next"
import ContactUsClientPage from "./ContactUsClientPage"

// SEO metadata for contact page
export const metadata: Metadata = {
  title: "Контакти - Наслука | Свържете се с Нас | Телефон, Имейл, Адрес",
  description:
    "Свържете се с Наслука за всички ваши нужди за риболовно оборудване. Телефон: +359 2 987 6543, Имейл: info@nasluka-shop.com. Работно време: Пон-Пет 9:00-18:00. Експертни съвети и бърза помощ.",
  keywords: [
    "контакти наслука",
    "телефон наслука",
    "имейл наслука",
    "адрес магазин наслука",
    "работно време наслука",
    "свържете се с нас",
    "помощ риболов",
    "поддръжка клиенти",
    "консултация риболов",
    "локация магазин",
    "посока наслука",
    "обратна връзка",
    "запитване продукти",
    "експертни съвети риболов",
  ].join(", "),
  openGraph: {
    title: "Контакти - Наслука | Свържете се с Експертите по Риболов",
    description:
      "Нуждаете се от помощ или съвет? Свържете се с екипа на Наслука. Телефон, имейл, адрес и работно време. Готови сме да ви помогнем!",
    type: "website",
    url: "https://nasluka-shop.com/contact-us",
    siteName: "Наслука",
    locale: "bg_BG",
  },
  twitter: {
    card: "summary",
    title: "Контакти - Наслука",
    description: "Свържете се с нас за експертни съвети и помощ с риболовното оборудване.",
  },
  alternates: {
    canonical: "https://nasluka-shop.com/contact-us",
  },
  robots: {
    index: true,
    follow: true,
  },
}

export default function ContactUsPage() {
  return <ContactUsClientPage />
}
