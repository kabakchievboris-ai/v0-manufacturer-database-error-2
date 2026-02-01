import type React from "react"
import type { Metadata } from "next"
import { Analytics } from "@vercel/analytics/react"
import ClientLayout from "./client-layout"
import { getCurrentUser } from "@/app/actions/auth-actions"
import {
  generateOrganizationSchema,
  generateWebSiteSchema,
  generateStoreSchema,
  generatePlaceSchema,
  generateFAQSchema,
  generateLocalBusinessSchema,
  generateOfferCatalogSchema,
} from "@/lib/seo-utils"
import { Montserrat } from "next/font/google"

import "./globals.css"

const montserrat = Montserrat({
  subsets: ["latin", "cyrillic"],
  variable: "--font-montserrat",
  display: "swap",
})

export const metadata: Metadata = {
  title: {
    default: "НАСЛУКА | Всичко за риболова - Въдици, Макари, Примамки ✅ Топ цени ⭐ Безплатна доставка",
    template: "%s | НАСЛУКА",
  },
  description:
    "НАСЛУКА - Водещ риболовен магазин в България с над 10 000 продукта ✅ Въдици, Макари, Воблери, Блесни, Силикони ⭐ Оборудване за къмпинг и туризъм ✔️ Дрехи за риболов ⚡ Безплатна доставка над 100 лв | Плащане с карта | Лизинг на изплащане ➡️ За фидер, спининг, шаран, морски и плувка риболов | 24-48ч доставка 🚚 Официален дистрибутор | Гаранция",
  keywords: [
    // Main brand keywords
    "Наслука",
    "риболовен магазин",
    "риболов българия",
    "риболовен онлайн магазин",
    // Product categories
    "въдици",
    "макари",
    "куки за риболов",
    "захранки",
    "изкуствени примамки",
    "воблери",
    "блесни",
    "силикони",
    "джигове",
    "спинери",
    // Fishing types
    "фидер риболов",
    "спининг риболов",
    "риболов на шаран",
    "риболов на плувка",
    "риболов на сом",
    "морски риболов",
    "троллинг",
    // Related products
    "риболовни аксесоари",
    "риболовни принадлежности",
    "риболовни комплекти",
    "къмпинг оборудване",
    "къмпинг и туризъм",
    "outdoor оборудване",
    "дрехи за риболов",
    "обувки за риболов",
    "палатки за риболов",
    // Brands and quality
    "оригинални продукти",
    "качествено риболовно оборудване",
    "топ марки",
    "европейски производители",
    // Commercial terms
    "безплатна доставка",
    "ниски цени",
    "топ цени",
    "промоции риболов",
    "стоки на склад",
    "лизинг",
    "плащане с карта",
    "бърза доставка",
    "24-48 часа доставка",
    // Location
    "свищов",
    "риболов свищов",
    "магазин свищов",
  ].join(", "),
  generator: "Next.js",
  applicationName: "НАСЛУКА",
  referrer: "origin-when-cross-origin",
  authors: [{ name: "НАСЛУКА", url: "https://nasluka-shop.com" }],
  creator: "НАСЛУКА",
  publisher: "НАСЛУКА",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  metadataBase: new URL(process.env.NEXT_PUBLIC_BASE_URL || "https://nasluka-shop.com"),
  alternates: {
    canonical: "/",
    languages: {
      bg: "/",
      "x-default": "/",
    },
  },
  openGraph: {
    type: "website",
    locale: "bg_BG",
    url: "/",
    siteName: "НАСЛУКА | Всичко за риболова",
    title: "НАСЛУКА | Всичко за риболова - Въдици, Макари, Примамки ✅ Топ цени ⭐ Безплатна доставка",
    description:
      "НАСЛУКА - Водещ риболовен магазин в България ✅ Въдици, Макари, Воблери, Блесни, Силикони ⭐ Оборудване за къмпинг и туризъм ✔️ Дрехи за риболов ⚡ Безплатна доставка над 100 лв | Плащане с карта | Лизинг ➡️ 24-48ч доставка",
    images: [
      {
        url: "/logo.png",
        width: 1200,
        height: 630,
        alt: "НАСЛУКА - Водещ риболовен магазин в България",
        type: "image/png",
      },
      {
        url: "/og-fishing.jpg",
        width: 1200,
        height: 630,
        alt: "Риболовно оборудване НАСЛУКА",
        type: "image/jpeg",
      },
    ],
    emails: ["info@nasluka-shop.com"],
    phoneNumbers: ["+359875322088", "+359875322080"],
    countryName: "Bulgaria",
  },
  twitter: {
    card: "summary_large_image",
    site: "@nasluka_shop",
    creator: "@nasluka_shop",
    title: "НАСЛУКА | Всичко за риболова - Топ цени и безплатна доставка",
    description:
      "Водещ риболовен магазин в България - Въдици, Макари, Примамки, Къмпинг оборудване. Безплатна доставка над 100 лв. Плащане с карта и лизинг.",
    images: [
      {
        url: "/logo.png",
        alt: "НАСЛУКА - Риболовен магазин",
      },
    ],
  },
  robots: {
    index: true,
    follow: true,
    nocache: false,
    googleBot: {
      index: true,
      follow: true,
      noimageindex: false,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  icons: {
    icon: [
      { url: "/favicon.ico" },
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
    ],
    shortcut: "/favicon.ico",
    apple: [
      { url: "/apple-touch-icon.png" },
      { url: "/apple-touch-icon-72x72.png", sizes: "72x72", type: "image/png" },
      { url: "/apple-touch-icon-114x114.png", sizes: "114x114", type: "image/png" },
    ],
    other: [
      {
        rel: "mask-icon",
        url: "/safari-pinned-tab.svg",
      },
    ],
  },
  manifest: "/site.webmanifest",
  verification: {
    google: "your-google-verification-code",
    yandex: "your-yandex-verification-code",
    other: {
      "msvalidate.01": "your-bing-verification-code",
    },
  },
  category: "shopping",
  other: {
    "mobile-web-app-capable": "yes",
    "apple-mobile-web-app-capable": "yes",
    "apple-mobile-web-app-status-bar-style": "default",
    "apple-mobile-web-app-title": "НАСЛУКА",
    "application-name": "НАСЛУКА",
    "msapplication-TileColor": "#0066cc",
    "theme-color": "#ffffff",
    rating: "General",
    distribution: "Global",
    "revisit-after": "1 days",
    target: "all",
    audience: "all",
    coverage: "Worldwide",
    classification: "E-commerce, Fishing, Outdoor, Camping",
    language: "Bulgarian",
    "geo.region": "BG",
    "geo.placename": "Svishtov",
    "geo.position": "43.619827;25.346414",
    ICBM: "43.619827, 25.346414",
  },
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const user = await getCurrentUser()

  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "https://nasluka-shop.com"
  const organizationSchema = generateOrganizationSchema(baseUrl)
  const websiteSchema = generateWebSiteSchema(baseUrl)
  const storeSchema = generateStoreSchema(baseUrl)
  const placeSchema = generatePlaceSchema(baseUrl)
  const faqSchema = generateFAQSchema()
  const localBusinessSchema = generateLocalBusinessSchema(baseUrl)
  const offerCatalogSchema = generateOfferCatalogSchema(baseUrl)

  return (
    <html lang="bg" className={montserrat.variable}>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=5" />
        <meta httpEquiv="X-UA-Compatible" content="IE=edge" />
        <link rel="alternate" href={baseUrl} hrefLang="bg" />
        <link rel="alternate" href={baseUrl} hrefLang="x-default" />

        {/* Structured Data Schemas */}
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema) }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(storeSchema) }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(placeSchema) }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessSchema) }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(offerCatalogSchema) }} />
      </head>
      <body>
        <ClientLayout initialUser={user}>{children}</ClientLayout>
        <Analytics />
      </body>
    </html>
  )
}
