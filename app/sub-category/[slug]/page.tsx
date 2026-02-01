import type { Metadata } from "next"
import { SubCategoryClient } from "./sub-category-client"
import { BreadcrumbNav } from "@/components/breadcrumb-nav"
import { sql } from "@/lib/db"

interface Props {
  params: Promise<{
    slug: string
  }>
}

function createSlugFromName(name: string): string {
  return name.toLowerCase().replace(/\s+/g, "-")
}

async function getSubCategoryData(slug: string) {
  try {
    const decodedSlug = decodeURIComponent(slug)
    const normalizedSlug = decodedSlug.toLowerCase().trim()

    // Get all sub-categories
    const allSubCategories = await sql`
      SELECT sc.*, mc.name_bg as main_category_name
      FROM sub_category sc
      JOIN main_category mc ON sc.main_category_id = mc.id
      WHERE sc.status = true
    `

    // Find matching sub-category by comparing slugs
    let subCategory = null
    for (const sc of allSubCategories) {
      const generatedSlug = createSlugFromName(sc.name_bg)
      if (generatedSlug === normalizedSlug) {
        subCategory = sc
        break
      }
    }

    if (!subCategory) {
      return null
    }

    // Get all sub-sub-categories for this sub-category
    const subSubCategories = await sql`
      SELECT * FROM sub_sub_category
      WHERE sub_category_id = ${subCategory.id}
      AND status = true
      ORDER BY sort_order, name_bg
    `

    return {
      success: true,
      subCategory: subCategory,
      subSubCategories: subSubCategories,
    }
  } catch (error) {
    console.error("Error fetching sub-category data:", error)
    return null
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const data = await getSubCategoryData(slug)

  if (!data) {
    return {
      title: "Категорията не е намерена | НАСЛУКА",
      description: "Съжаляваме, категорията която търсите не може да бъде намерена.",
    }
  }

  return {
    title: `${data.subCategory.name_bg} | НАСЛУКА`,
    description: data.subCategory.description_bg || `Разгледайте всички продукти от ${data.subCategory.name_bg}`,
  }
}

export default async function SubCategoryPage({ params }: Props) {
  const { slug } = await params
  const data = await getSubCategoryData(slug)

  if (!data) {
    return (
      <div className="min-h-screen bg-[#f3f3f3] py-8">
        <div className="container mx-auto px-4">
          <h1 className="text-2xl font-bold mb-4">Категорията не е намерена</h1>
          <p>Заявената категория не съществува.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#f3f3f3] py-8">
      <BreadcrumbNav
        items={[
          { label: data.subCategory.main_category_name, href: "/" },
          { label: data.subCategory.name_bg, href: `/sub-category/${slug}` },
        ]}
        currentPage={data.subCategory.name_bg}
      />

      <SubCategoryClient subCategory={data.subCategory} subSubCategories={data.subSubCategories} />
    </div>
  )
}
