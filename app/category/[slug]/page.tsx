import type { Metadata } from "next"
import { getCategoryBySlug, getProductsByCategory } from "@/lib/data"
import { generateCategorySEO, generateOrganizationSchema, generateWebSiteSchema } from "@/lib/seo-utils"
import { CategoryPageClient } from "./category-client"

interface Props {
  params: {
    slug: string
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const category = await getCategoryBySlug(params.slug)

  if (!category) {
    return {
      title: "Категорията не е намерена | НАСЛУКА",
      description: "Съжаляваме, категорията която търсите не може да бъде намерена.",
    }
  }

  const products = await getProductsByCategory(category.id)

  const seoData = generateCategorySEO(
    category,
    products.length,
    process.env.NEXT_PUBLIC_BASE_URL || "https://nasluka-shop.com",
  )

  return {
    title: seoData.title,
    description: seoData.description,
    keywords: seoData.keywords,
    openGraph: seoData.openGraph,
    twitter: seoData.twitter,
    alternates: seoData.alternates,
    additionalMetaTags: [
      {
        name: "keywords",
        content: seoData.keywords,
      },
    ],
  }
}

export default async function CategoryPage({ params }: Props) {
  const { slug } = params
  const category = await getCategoryBySlug(slug)

  if (!category) {
    return (
      <div className="container mx-auto py-10">
        <h1 className="text-2xl font-bold mb-4">Категорията не е намерена</h1>
        <p>Заявената категория не съществува.</p>
      </div>
    )
  }

  const products = await getProductsByCategory(category.id)

  const seoData = generateCategorySEO(
    category,
    products.length,
    process.env.NEXT_PUBLIC_BASE_URL || "https://nasluka-shop.com",
  )
  const organizationSchema = generateOrganizationSchema(process.env.NEXT_PUBLIC_BASE_URL)
  const websiteSchema = generateWebSiteSchema(process.env.NEXT_PUBLIC_BASE_URL)

  const priceRange = products.reduce(
    (acc, product) => {
      const price = product.price || 0
      return {
        min: Math.min(acc.min, price),
        max: Math.max(acc.max, price),
      }
    },
    { min: 0, max: 1298 },
  )

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(seoData.schemas.collectionPage) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(seoData.schemas.itemList) }}
      />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema) }} />

      <CategoryPageClient category={category} products={products} priceRange={priceRange} />
    </>
  )
}
