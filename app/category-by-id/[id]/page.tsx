import { sql } from "@/lib/db"
import ProductShowcase from "@/components/product-showcase"

async function getCategoryDetails(categoryId: number) {
  try {
    const category = await sql`
      SELECT * FROM categories WHERE category_id = ${categoryId}
    `
    return category[0] || null
  } catch (error) {
    console.error("Error fetching category:", error)
    return null
  }
}

export default async function CategoryPage({ params }: { params: { id: string } }) {
  const categoryId = Number.parseInt(params.id)
  const category = await getCategoryDetails(categoryId)

  if (!category) {
    return (
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold mb-4">Категорията не е намерена</h1>
        <p>Съжаляваме, но търсената от вас категория не съществува.</p>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-2">{category.name_bg}</h1>

      {category.description_bg && (
        <div className="mb-6 text-gray-600" dangerouslySetInnerHTML={{ __html: category.description_bg }} />
      )}

      <ProductShowcase title="Продукти в тази категория" productSource="category" sourceId={categoryId} limit={20} />

      <ProductShowcase title="Може да ви харесат също" productSource="featured" limit={5} />
    </div>
  )
}
