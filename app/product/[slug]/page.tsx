import type { Metadata, ResolvingMetadata } from "next/navigation"
import { Suspense } from "react"
import "./product-mobile.css"
import "./product-spacing-fix.css"
import { getProductBySlug } from "@/lib/db"
import { ProductPageClient } from "./ProductPageClient"
import { notFound } from "next/navigation"
import { generateProductSEO, generateOrganizationSchema, generateWebSiteSchema } from "@/lib/seo-utils"

interface ProductPageProps {
  params: {
    slug: string
  }
}

export async function generateMetadata(
  { params }: { params: { slug: string } },
  parent: ResolvingMetadata,
): Promise<Metadata> {
  const { slug } = params

  try {
    console.log(`Generating metadata for product with slug: ${slug}`)
    const { data: product, error } = await getProductBySlug(slug)

    if (!product || error) {
      console.error(`Error generating metadata: Product not found`)
      return {
        title: "Продуктът не е намерен | НАСЛУКА",
        description: "Съжаляваме, продуктът който търсите не може да бъде намерен.",
      }
    }

    console.log(`Generated metadata for product: ${product.name_bg || product.name}`)

    const seoData = generateProductSEO(product, process.env.NEXT_PUBLIC_BASE_URL || "https://nasluka-shop.com")

    // Add organization and website schemas
    const organizationSchema = generateOrganizationSchema(process.env.NEXT_PUBLIC_BASE_URL)
    const websiteSchema = generateWebSiteSchema(process.env.NEXT_PUBLIC_BASE_URL)

    return {
      title: seoData.title,
      description: seoData.description,
      keywords: seoData.keywords,
      openGraph: seoData.openGraph,
      twitter: seoData.twitter,
      alternates: seoData.alternates,
      other: seoData.other,
      // Add structured data schemas
      additionalMetaTags: [
        {
          name: "keywords",
          content: seoData.keywords,
        },
      ],
      // JSON-LD structured data will be added in the component
    }
  } catch (error) {
    console.error(`Unexpected error in generateMetadata: ${error}`)
    return {
      title: "Грешка | НАСЛУКА",
      description: "Възникна грешка при зареждането на продукта.",
    }
  }
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = params

  try {
    console.log(`Rendering product page for slug: ${slug}`)
    const { data: product, error } = await getProductBySlug(slug)

    if (!product || error) {
      console.error(`Error rendering product page: Product not found`)
      return notFound()
    }

    console.log(`Successfully rendering product page for: ${product.name_bg || product.name}`)

    const seoData = generateProductSEO(product, process.env.NEXT_PUBLIC_BASE_URL || "https://nasluka-shop.com")
    const organizationSchema = generateOrganizationSchema(process.env.NEXT_PUBLIC_BASE_URL)
    const websiteSchema = generateWebSiteSchema(process.env.NEXT_PUBLIC_BASE_URL)

    return (
      <>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(seoData.schemas.product) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(seoData.schemas.breadcrumb) }}
        />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema) }} />

        <div className="product-page-container pt-6 pb-0 main-content">
          <Suspense fallback={<div>Loading...</div>}>
            <ProductPageClient product={product} />
          </Suspense>
        </div>
      </>
    )
  } catch (error) {
    console.error(`Unexpected error in ProductPage: ${error}`)
    return (
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold mb-4">Грешка при зареждането на продукта</h1>
        <p>Съжаляваме, възникна грешка при зареждането на продукта. Моля, опитайте отново по-късно.</p>
      </div>
    )
  }
}
