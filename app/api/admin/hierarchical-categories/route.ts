import { NextResponse } from "next/server"
import { sql } from "@/lib/db"

export async function GET() {
  try {
    const mainCategories = await sql`
      SELECT * FROM main_category ORDER BY sort_order, name_bg
    `

    const result = []

    for (const mainCat of mainCategories) {
      const subCategories = await sql`
        SELECT * FROM sub_category 
        WHERE main_category_id = ${mainCat.id}
        ORDER BY sort_order, name_bg
      `

      const subCatsWithSubSub = []

      for (const subCat of subCategories) {
        const subSubCategories = await sql`
          SELECT * FROM sub_sub_category 
          WHERE sub_category_id = ${subCat.id}
          ORDER BY sort_order, name_bg
        `

        subCatsWithSubSub.push({
          sub_category_id: subCat.id,
          main_category_id: subCat.main_category_id,
          name_bg: subCat.name_bg,
          description_bg: subCat.description_bg,
          image: subCat.image,
          status: subCat.status,
          sort_order: subCat.sort_order,
          sub_sub_categories: subSubCategories.map((ssc: any) => ({
            sub_sub_category_id: ssc.id,
            sub_category_id: ssc.sub_category_id,
            name_bg: ssc.name_bg,
            description_bg: ssc.description_bg,
            image: ssc.image,
            status: ssc.status,
            sort_order: ssc.sort_order,
          })),
        })
      }

      result.push({
        main_category_id: mainCat.id,
        name_bg: mainCat.name_bg,
        description_bg: mainCat.description_bg,
        image: mainCat.image,
        status: mainCat.status,
        sort_order: mainCat.sort_order,
        sub_categories: subCatsWithSubSub,
      })
    }

    return NextResponse.json({
      success: true,
      categories: result,
    })
  } catch (error) {
    console.error("Error fetching hierarchical categories:", error)
    return NextResponse.json({ success: false, error: "Failed to fetch categories" }, { status: 500 })
  }
}
