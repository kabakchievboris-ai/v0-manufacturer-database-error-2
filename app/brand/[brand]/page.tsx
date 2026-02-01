import { sql } from "@/lib/db"
import { redirect } from "next/navigation"
import BrandClientPage from "./BrandClientPage"
import type { Metadata } from "next"

export async function generateMetadata({ params }: { params: { brand: string } }): Promise<Metadata> {
  const decodedBrand = decodeURIComponent(params.brand)

  return {
    title: `${decodedBrand} - Продукти | Наслука | Риболовно Оборудване`,
    description: `Разгледайте всички продукти от ${decodedBrand} в Наслука. Автентично риболовно оборудване с гаранция, конкурентни цени и бърза доставка. Въдици, макари, примамки и аксесоари ${decodedBrand}.`,
    keywords: [
      `${decodedBrand}`,
      `${decodedBrand} българия`,
      `продукти ${decodedBrand}`,
      `${decodedBrand} риболов`,
      `${decodedBrand} въдици`,
      `${decodedBrand} макари`,
      `${decodedBrand} екипировка`,
      `оригинални ${decodedBrand}`,
      `${decodedBrand} цени`,
      `купи ${decodedBrand}`,
    ].join(", "),
    openGraph: {
      title: `${decodedBrand} Риболовно Оборудване | Наслука`,
      description: `Пълна гама продукти ${decodedBrand}. Автентични, с гаранция, конкурентни цени.`,
      type: "website",
      url: `https://nasluka-shop.com/brand/${encodeURIComponent(decodedBrand)}`,
      siteName: "Наслука",
      locale: "bg_BG",
    },
    alternates: {
      canonical: `https://nasluka-shop.com/brand/${encodeURIComponent(decodedBrand)}`,
    },
    robots: {
      index: true,
      follow: true,
    },
  }
}

async function getBrandProducts(brand: string) {
  try {
    const result = await sql`
     SELECT * FROM product 
     WHERE manufacturer = ${brand} 
     AND status::integer = 1
     ORDER BY sort_order ASC, date_added DESC
     LIMIT 20
   `

    return result
  } catch (error) {
    console.error("Error fetching brand products:", error)
    return []
  }
}

// Добавяме функция за извличане на броя продукти
async function getBrandProductsCount(brand: string) {
  try {
    const result = await sql`
     SELECT COUNT(*) as total
     FROM product 
     WHERE manufacturer = ${brand} 
     AND status::integer = 1
   `

    return result[0]?.total || 0
  } catch (error) {
    console.error("Error counting brand products:", error)
    return 0
  }
}

export default async function BrandPage({ params }: { params: { brand: string } }) {
  const decodedBrand = decodeURIComponent(params.brand)

  // Проверяваме дали имаме валиден бранд
  if (!decodedBrand) {
    redirect("/")
  }

  // Извличаме продуктите за дадения бранд
  const products = await getBrandProducts(decodedBrand)

  // Извличаме общия брой продукти
  const totalProducts = await getBrandProductsCount(decodedBrand)

  // Добавяме структурирана информация за бранда и страницата с колекция
  const brandSchema = {
    "@context": "https://schema.org",
    "@type": "Brand",
    name: decodedBrand,
    url: `https://nasluka-shop.com/brand/${encodeURIComponent(decodedBrand)}`,
  }

  const collectionPageSchema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: `${decodedBrand} Продукти`,
    description: `Всички продукти от ${decodedBrand} налични в Наслука`,
    url: `https://nasluka-shop.com/brand/${encodeURIComponent(decodedBrand)}`,
    numberOfItems: totalProducts,
  }

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(brandSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionPageSchema) }} />
      <BrandClientPage products={products} totalProducts={totalProducts} decodedBrand={decodedBrand} />
    </>
  )
}
