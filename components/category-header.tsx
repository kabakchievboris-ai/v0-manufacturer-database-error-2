import { Breadcrumbs } from "./breadcrumbs"

interface CategoryHeaderProps {
  categoryName: string
  parentCategory?: string
}

export function CategoryHeader({ categoryName, parentCategory }: CategoryHeaderProps) {
  return (
    <div className="mb-4">
      <Breadcrumbs category={parentCategory} subcategory={parentCategory ? categoryName : undefined} />
      <h1 className="text-2xl font-bold">{categoryName}</h1>
    </div>
  )
}
