import { type NextRequest, NextResponse } from "next/server"
import { getBrands, getPriceRange, getSubcategories } from "@/lib/db"

export async function GET(request: NextRequest, { params }: { params: { category: string } }) {
  const categoryPath = params.category || ""

  try {
    console.log(`Fetching filter options for category: ${categoryPath}`)

    // Get brands
    const { data: brands, error: brandsError } = await getBrands()
    if (brandsError) {
      console.error("Error fetching brands:", brandsError)
    }

    // Get price range
    const { data: priceRange, error: priceRangeError } = await getPriceRange()
    if (priceRangeError) {
      console.error("Error fetching price range:", priceRangeError)
    }

    // Get subcategories for the given category path
    const { data: subcategories, error: subcategoriesError } = await getSubcategories(categoryPath)
    if (subcategoriesError) {
      console.error("Error fetching subcategories:", subcategoriesError)
    }

    // Get category-specific filters
    const categoryFilters = getCategorySpecificFilters(categoryPath)

    return NextResponse.json({
      success: true,
      data: {
        brands: brands || [],
        priceRange: priceRange || { min: 0, max: 1000 },
        subcategories: subcategories || [],
        ...categoryFilters,
      },
    })
  } catch (error) {
    console.error("Exception in catalog filters API:", error)
    return NextResponse.json({ success: false, error: "An unexpected error occurred" }, { status: 500 })
  }
}

// Helper function to determine category-specific filters
function getCategorySpecificFilters(categoryPath: string) {
  const categoryLower = categoryPath.toLowerCase()
  const filters: Record<string, any> = {
    attributes: [],
    features: [],
    materials: [],
    sizes: [],
    colors: [],
    weights: [],
    powerRatings: [],
    lengths: [],
    technologies: [],
  }

  // Example: if the category is related to electronics
  if (
    categoryLower.includes("електроника") ||
    categoryLower.includes("компютри") ||
    categoryLower.includes("лаптопи")
  ) {
    filters.attributes = [
      {
        name: "Процесор",
        values: [
          "Intel Core i3",
          "Intel Core i5",
          "Intel Core i7",
          "Intel Core i9",
          "AMD Ryzen 3",
          "AMD Ryzen 5",
          "AMD Ryzen 7",
          "AMD Ryzen 9",
          "Apple M1",
          "Apple M2",
          "Apple M3",
        ],
      },
      {
        name: "RAM",
        values: ["4GB", "8GB", "16GB", "32GB", "64GB", "128GB"],
      },
      {
        name: "Дисково пространство",
        values: ["128GB SSD", "256GB SSD", "512GB SSD", "1TB SSD", "2TB SSD", "4TB SSD"],
      },
      {
        name: "Графична карта",
        values: ["Integrated", "NVIDIA GTX", "NVIDIA RTX", "AMD Radeon", "Apple GPU"],
      },
    ]
    filters.features = ["Touchscreen", "Backlit Keyboard", "Fingerprint Reader", "Webcam", "Bluetooth", "WiFi 6"]
  }

  // Example: if the category is related to clothing
  else if (categoryLower.includes("облекло") || categoryLower.includes("дрехи") || categoryLower.includes("облекла")) {
    filters.sizes = ["XS", "S", "M", "L", "XL", "XXL", "3XL"]
    filters.colors = ["Черен", "Бял", "Червен", "Син", "Зелен", "Жълт", "Оранжев", "Лилав", "Розов", "Сив", "Кафяв"]
    filters.materials = ["Памук", "Полиестер", "Вълна", "Коприна", "Лен", "Деним", "Кожа", "Велур"]
    filters.features = ["Водоустойчив", "Ветроустойчив", "С качулка", "С цип", "С джобове", "Еластичен"]
  }

  // Example: if the category is related to fishing
  else if (categoryLower.includes("риболов") || categoryLower.includes("въдици") || categoryLower.includes("такъми")) {
    filters.lengths = ["1.8m", "2.1m", "2.4m", "2.7m", "3.0m", "3.3m", "3.6m", "3.9m", "4.2m", "4.5m"]
    filters.weights = ["Light", "Medium", "Heavy", "Extra Heavy"]
    filters.materials = ["Carbon Fiber", "Fiberglass", "Composite", "Aluminum", "Graphite"]
    filters.features = ["Телескопична", "Сгъваема", "С водачи", "С макара", "С калъф"]
  }

  // Example: if the category is related to food
  else if (
    categoryLower.includes("храни") ||
    categoryLower.includes("хранителни") ||
    categoryLower.includes("напитки")
  ) {
    filters.features = ["Organic", "Gluten-Free", "Vegan", "Vegetarian", "Sugar-Free", "Low Fat", "High Protein"]
    filters.attributes = [
      {
        name: "Срок на годност",
        values: ["1 седмица", "2 седмици", "1 месец", "3 месеца", "6 месеца", "1 година"],
      },
      {
        name: "Съхранение",
        values: ["Стайна температура", "Хладилник", "Фризер"],
      },
    ]
  }

  // Example: if the category is related to home appliances
  else if (
    categoryLower.includes("уреди") ||
    categoryLower.includes("техника") ||
    categoryLower.includes("електроуреди")
  ) {
    filters.powerRatings = ["500W", "750W", "1000W", "1500W", "2000W", "2500W", "3000W"]
    filters.features = ["Energy Efficient", "Smart Home Compatible", "Timer", "Remote Control", "LED Display"]
    filters.colors = ["Бял", "Черен", "Сребрист", "Инокс", "Червен"]
  }

  // Example: if the category is related to smartphones
  else if (
    categoryLower.includes("телефони") ||
    categoryLower.includes("смартфони") ||
    categoryLower.includes("мобилни")
  ) {
    filters.attributes = [
      {
        name: "Операционна система",
        values: ["Android", "iOS", "HarmonyOS"],
      },
      {
        name: "RAM",
        values: ["4GB", "6GB", "8GB", "12GB", "16GB"],
      },
      {
        name: "Памет",
        values: ["64GB", "128GB", "256GB", "512GB", "1TB"],
      },
      {
        name: "Камера",
        values: ["12MP", "48MP", "50MP", "64MP", "108MP"],
      },
    ]
    filters.features = [
      "5G",
      "Dual SIM",
      "Wireless Charging",
      "Fast Charging",
      "Water Resistant",
      "Face ID",
      "Fingerprint",
    ]
    filters.colors = ["Черен", "Бял", "Син", "Зелен", "Червен", "Златен", "Сребрист"]
  }

  // Example: if the category is related to furniture
  else if (categoryLower.includes("мебели") || categoryLower.includes("обзавеждане")) {
    filters.materials = ["Дърво", "МДФ", "ПДЧ", "Метал", "Стъкло", "Пластмаса", "Текстил", "Кожа"]
    filters.colors = ["Бял", "Черен", "Сив", "Кафяв", "Бежов", "Син", "Зелен", "Червен"]
    filters.features = ["Сглобяем", "С чекмеджета", "С рафтове", "Регулируем", "Разтегателен", "С матрак"]
  }

  // Example: if the category is related to tools
  else if (categoryLower.includes("инструменти") || categoryLower.includes("машини")) {
    filters.powerRatings = ["500W", "750W", "1000W", "1500W", "2000W", "2500W", "3000W"]
    filters.features = ["Безжичен", "С батерия", "С куфар", "Професионален", "Акумулаторен"]
    filters.attributes = [
      {
        name: "Напрежение",
        values: ["12V", "18V", "20V", "24V", "36V", "220V"],
      },
    ]
  }

  return filters
}
