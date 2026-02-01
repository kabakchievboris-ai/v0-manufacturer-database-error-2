import type { Metadata } from "next"
import ReturnsClient from "./returns-client"

export const metadata: Metadata = {
  title: "Политика за Връщане | Наслука | Условия за Връщане на Стоки",
  description:
    "Политика за връщане на продукти в Наслука. 14 дни право на връщане за повечето продукти. Лесна процедура, пълно възстановяване на средства. Прочетете условията за връщане и замяна на стоки.",
  keywords: [
    "връщане продукти",
    "политика връщане",
    "как да върна",
    "замяна продукти",
    "право на връщане",
    "14 дни връщане",
    "условия връщане",
    "възстановяване пари",
    "процедура връщане",
    "рекламация",
    "гаранция",
  ].join(", "),
  openGraph: {
    title: "Политика за Връщане | 14 Дни Право на Връщане",
    description: "Лесна процедура за връщане на продукти. 14 дни право на връщане. Прочетете условията.",
    type: "website",
    url: "https://nasluka-shop.com/returns",
    siteName: "Наслука",
    locale: "bg_BG",
  },
  alternates: {
    canonical: "https://nasluka-shop.com/returns",
  },
  robots: {
    index: true,
    follow: true,
  },
}

export default function ReturnsPage() {
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: [
      {
        "@type": "Question",
        name: "Какъв е срокът за връщане на продукти?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Имате право да върнете продукти в рамките на 14 дни от получаването им, съгласно Закона за защита на потребителите.",
        },
      },
      {
        "@type": "Question",
        name: "Как мога да върна продукт?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Можете да върнете продукта лично в нашия магазин или чрез куриер. Свържете се с нас за инструкции.",
        },
      },
      {
        "@type": "Question",
        name: "Кога ще получа възстановяване на средствата?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "След получаване и проверка на върнатия продукт, възстановяването се извършва в рамките на 14 дни.",
        },
      },
    ],
  }

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <ReturnsClient />
    </>
  )
}
