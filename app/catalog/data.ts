import { getProducts } from "@/lib/db"

export async function getProductsData(limit = 100, offset = 0) {
  try {
    console.log("Fetching products from Neon...")
    const { data, error } = await getProducts(limit, offset)

    if (error) {
      console.error("Error fetching products:", error)
      return []
    }

    console.log(`Fetched ${data ? (data as any[]).length : 0} products from Neon`)
    return data || []
  } catch (error) {
    console.error("Exception fetching products:", error)
    return []
  }
}

// Update the getCategoriesData function to properly fetch categories
export async function getCategoriesData() {
  try {
    console.log("Fetching categories data...")

    // First try to get hierarchical categories
    const hierarchicalResponse = await fetch("/api/categories/hierarchical", {
      cache: "no-store",
    })

    if (hierarchicalResponse.ok) {
      const data = await hierarchicalResponse.json()
      console.log(`Fetched ${data.categories?.length || 0} hierarchical categories`)
      return data.categories || []
    }

    // Fallback to main categories if hierarchical fails
    console.log("Hierarchical categories failed, trying main categories...")
    const mainResponse = await fetch("/api/main-categories", {
      cache: "no-store",
    })

    if (mainResponse.ok) {
      const data = await mainResponse.json()
      console.log(`Fetched ${data.data?.length || 0} main categories`)

      // Transform the data to match the expected format
      return data.data.map((category: any) => ({
        name_bg: category.name,
        full_path_bg: category.name,
        subcategories: [],
        level: 0,
      }))
    }

    console.error("Both category fetch methods failed")
    return []
  } catch (error) {
    console.error("Error fetching categories:", error)
    return []
  }
}

// Updated function to process categories from product_category field
function processCategories(categories: any[]) {
  console.log("Processing categories to create hierarchical structure...")

  // Create a map of all unique categories
  const categoryMap: Record<string, any> = {}

  // First pass: identify all categories and their levels
  categories.forEach((category) => {
    const path = category.full_path_bg
    if (!path) return

    // Split the path into parts
    const parts = path.split(">")

    // Process each level of the path
    for (let i = 0; i < parts.length; i++) {
      const currentParts = parts.slice(0, i + 1)
      const currentPath = currentParts.join(" > ")
      const name = currentParts[currentParts.length - 1].trim()
      const parentPath = i > 0 ? currentParts.slice(0, i).join(" > ") : null

      // Add to map if not already present
      if (!categoryMap[currentPath]) {
        categoryMap[currentPath] = {
          full_path_bg: currentPath,
          name_bg: name,
          parent_path: parentPath,
          level: i,
          children: [],
          is_leaf: i === parts.length - 1 && category.is_leaf,
        }
      }
    }
  })

  // Log the number of categories at each level
  const levelCounts = Object.values(categoryMap).reduce((acc: Record<number, number>, cat: any) => {
    acc[cat.level] = (acc[cat.level] || 0) + 1
    return acc
  }, {})

  console.log("Categories by level:", levelCounts)

  // Second pass: build the hierarchy
  Object.values(categoryMap).forEach((category) => {
    if (category.parent_path && categoryMap[category.parent_path]) {
      categoryMap[category.parent_path].children.push(category)
    }
  })

  // Extract top-level categories
  const topLevelCategories = Object.values(categoryMap)
    .filter((category: any) => category.level === 0)
    .map((category: any) => {
      // Recursively build the subcategories
      const buildSubcategories = (cat: any): any => {
        return {
          ...cat,
          subcategories: cat.children.map(buildSubcategories),
        }
      }

      return buildSubcategories(category)
    })

  console.log(`Created ${topLevelCategories.length} top-level categories with full hierarchy`)

  return topLevelCategories
}

// Add a new function to get products by category path
export async function getProductsByCategoryPath(categoryPath: string) {
  try {
    const { getProductsByCategory } = await import("@/lib/db")
    const { data, error } = await getProductsByCategory(categoryPath)

    if (error) {
      console.error("Error fetching products by category:", error)
      return []
    }

    return data || []
  } catch (error) {
    console.error("Exception fetching products by category:", error)
    return []
  }
}
