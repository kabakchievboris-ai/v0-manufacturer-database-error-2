import { NextResponse } from "next/server"
import { sql } from "@/lib/db"

function createSlugFromName(name: string): string {
  return name.toLowerCase().replace(/\s+/g, "-")
}

export async function GET(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  try {
    const { slug } = await params

    // Decode URL-encoded characters (handles Cyrillic)
    const decodedSlug = decodeURIComponent(slug)
    const normalizedSlug = decodedSlug.toLowerCase().trim()

    console.log("[v0] Original slug:", slug)
    console.log("[v0] Decoded slug:", decodedSlug)
    console.log("[v0] Normalized slug:", normalizedSlug)

    const allSubCategories = await sql`
      SELECT sc.*, mc.name_bg as main_category_name
      FROM sub_category sc
      JOIN main_category mc ON sc.main_category_id = mc.id
      WHERE sc.status = true
    `

    console.log("[v0] Found", allSubCategories.length, "sub-categories in database")

    // Find matching sub-category by comparing slugs
    let subCategory = null
    for (const sc of allSubCategories) {
      const generatedSlug = createSlugFromName(sc.name_bg)
      console.log(`[v0] Comparing: "${normalizedSlug}" vs "${generatedSlug}" (from "${sc.name_bg}")`)

      if (generatedSlug === normalizedSlug) {
        subCategory = sc
        console.log("[v0] Match found!")
        break
      }
    }

    if (!subCategory) {
      console.log("[v0] No match found. Available slugs:")
      allSubCategories.forEach((sc: any) => {
        console.log(`  - "${createSlugFromName(sc.name_bg)}" (from "${sc.name_bg}")`)
      })

      return NextResponse.json(
        {
          success: false,
          error: "Sub-category not found",
          debug: {
            searchedFor: normalizedSlug,
            availableSlugs: allSubCategories.map((sc: any) => ({
              name: sc.name_bg,
              slug: createSlugFromName(sc.name_bg),
            })),
          },
        },
        { status: 404 },
      )
    }

    console.log("[v0] Found sub-category:", subCategory.name_bg)

    // Get all sub-sub-categories for this sub-category
    const subSubCategories = await sql`
      SELECT * FROM sub_sub_category
      WHERE sub_category_id = ${subCategory.id}
      AND status = true
      ORDER BY sort_order, name_bg
    `

    return NextResponse.json({
      success: true,
      subCategory: subCategory,
      subSubCategories: subSubCategories,
    })
  } catch (error) {
    console.error("Error fetching sub-category data:", error)
    return NextResponse.json({ success: false, error: "Failed to fetch data" }, { status: 500 })
  }
}
