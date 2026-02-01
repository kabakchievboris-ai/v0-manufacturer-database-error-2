"use client"

import { useState, useEffect, useCallback } from "react"
import { BreadcrumbNav } from "@/components/breadcrumb-nav"
import { ProductCard } from "@/components/product-card"
import { ChevronDown, X, Star, Check, Filter, Tag, Clock } from "lucide-react"
import { FilterSidebar } from "./filter-sidebar"
// Add import for the CategorySpecificFiltersDisplay
import { CategorySpecificFiltersDisplay } from "@/components/category-specific-filters-display"
// Import DesktopFilterPanel
import { DesktopFilterPanel } from "@/components/desktop-filter-panel"

interface Product {
  id: string
  name: string
  name_bg?: string
  price: number
  price_special?: number
  image: string
  manufacturer?: string
  model?: string
  rating?: number
  reviews_count?: number
  weight?: string
  slug?: string
  description_bg?: string
  product_attribute?: string
  product_category?: string
}

interface PriceRange {
  min: number
  max: number
}

interface CatalogWithFiltersProps {
  products: Product[]
  categoryPath: string
  initialFilters: any
}

// Добавяме нови интерфейси за по-подробни филтри
interface AttributeFilter {
  name: string
  values: string[]
}

interface CategorySpecificFilters {
  attributes: AttributeFilter[]
  features: string[]
  materials: string[]
  sizes: string[]
  colors: string[]
  weights: string[]
  powerRatings?: string[]
  lengths?: string[]
  technologies?: string[]
}

// Добавяме нови състояния за разширените филтри
export function CatalogWithFilters({ products, categoryPath, initialFilters }: CatalogWithFiltersProps) {
  const [filteredProducts, setFilteredProducts] = useState<Product[]>(products)
  const [filters, setFilters] = useState(initialFilters)
  const [localFilters, setLocalFilters] = useState(initialFilters)
  const [sortOption, setSortOption] = useState("popularity")
  const [viewMode, setViewMode] = useState("grid")
  const [showSaleOnly, setShowSaleOnly] = useState(false)
  const [showSortDropdown, setShowSortDropdown] = useState(false)
  const [isFilterSidebarOpen, setIsFilterSidebarOpen] = useState(false)
  const [activeQuickFilters, setActiveQuickFilters] = useState<Record<string, any>>({})
  const [availableBrands, setAvailableBrands] = useState<string[]>([])
  const [showBrandDrawer, setShowBrandDrawer] = useState(false)
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false)
  const [priceRange, setPriceRange] = useState<PriceRange>({ min: 0, max: 1000 })
  const [subcategories, setSubcategories] = useState<string[]>([])

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1)
  const [itemsPerPage, setItemsPerPage] = useState(12)

  // Добавяме нови състояния за категорийно-специфични филтри
  const [categoryAttributes, setCategoryAttributes] = useState<AttributeFilter[]>([])
  const [categoryFeatures, setCategoryFeatures] = useState<string[]>([])
  const [categoryMaterials, setCategoryMaterials] = useState<string[]>([])
  const [categorySizes, setCategorySizes] = useState<string[]>([])
  const [categoryColors, setCategoryColors] = useState<string[]>([])
  const [categoryWeights, setCategoryWeights] = useState<string[]>([])
  const [categoryPowerRatings, setCategoryPowerRatings] = useState<string[]>([])
  const [categoryLengths, setCategoryLengths] = useState<string[]>([])
  const [categoryTechnologies, setCategoryTechnologies] = useState<string[]>([])

  const [expandedSections, setExpandedSections] = useState({
    price: true,
    brands: true,
    categories: true,
    rating: true,
    availability: true,
    attributes: true,
    features: true,
    materials: true,
    sizes: true,
    colors: true,
    weights: true,
    powerRatings: true,
    lengths: true,
    technologies: true,
  })

  // Добавяме функция за зареждане на категорийно-специфични филтри
  const loadCategorySpecificFilters = useCallback(async () => {
    if (!categoryPath) return

    try {
      console.log(`Loading category-specific filters for category: ${categoryPath}`)

      // Try to fetch actual filters from an API (commented out for demo)
      /*
      const response = await fetch(`/api/category-filters?path=${encodeURIComponent(categoryPath)}`);
      if (response.ok) {
        const data = await response.json();
        setCategoryAttributes(data.attributes || []);
        setCategoryFeatures(data.features || []);
        setCategoryMaterials(data.materials || []);
        setCategorySizes(data.sizes || []);
        setCategoryColors(data.colors || []);
        setCategoryWeights(data.weights || []);
        setCategoryPowerRatings(data.powerRatings || []);
        setCategoryLengths(data.lengths || []);
        setCategoryTechnologies(data.technologies || []);
        return;
      }
      */

      // If API call fails or is not implemented, use predefined filters based on category
      const categoryLower = categoryPath.toLowerCase()

      // FISHING EQUIPMENT (Риболов)
      if (categoryLower.includes("риболов") || categoryLower.includes("fishing")) {
        setCategoryAttributes([
          { name: "Тип въдица", values: ["Спининг", "Фидер", "Телескопична", "Мач", "Болонезе", "Карп"] },
          { name: "Брой секции", values: ["2", "3", "4", "5+"] },
          {
            name: "Тест",
            values: ["Ултра лек (до 10г)", "Лек (10-30г)", "Среден (30-60г)", "Тежък (60-120г)", "Свръхтежък (120г+)"],
          },
          { name: "Дължина на дръжката", values: ["Къса", "Средна", "Дълга", "Телескопична"] },
        ])
        setCategoryFeatures([
          "Сгъваема дръжка",
          "Cорк дръжка",
          "EVA дръжка",
          "С калъф",
          "С макара",
          "Пръстени SiC",
          "С поставка за макара",
        ])
        setCategoryMaterials(["Карбон", "Фибростъкло", "Композит", "Алуминий", "Графит", "Високомодулен карбон"])
        setCategoryLengths(["1.8м", "2.1м", "2.4м", "2.7м", "3.0м", "3.3м", "3.6м", "3.9м", "4.2м+"])
        setCategoryPowerRatings(["UL", "L", "ML", "M", "MH", "H", "XH", "XXH"])
        setCategoryWeights(["До 100г", "100-150г", "150-200г", "200-250г", "250-300г", "300г+"])
      }

      // ELECTRONICS (Електроника)
      else if (
        categoryLower.includes("електроника") ||
        categoryLower.includes("компютри") ||
        categoryLower.includes("лаптопи") ||
        categoryLower.includes("electronics") ||
        categoryLower.includes("computers")
      ) {
        setCategoryAttributes([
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
          { name: "RAM", values: ["4GB", "8GB", "16GB", "32GB", "64GB", "128GB"] },
          {
            name: "Дисплей",
            values: [
              "HD (1366x768)",
              "Full HD (1920x1080)",
              "2K (2560x1440)",
              "4K (3840x2160)",
              "OLED",
              "AMOLED",
              "IPS",
              "VA",
              "TN",
              "Mini-LED",
            ],
          },
          {
            name: "Видео карта",
            values: [
              "Интегрирана",
              "NVIDIA GeForce RTX 4090",
              "NVIDIA GeForce RTX 4080",
              "NVIDIA GeForce RTX 4070",
              "NVIDIA GeForce RTX 4060",
              "NVIDIA GeForce RTX 3090",
              "NVIDIA GeForce RTX 3080",
              "AMD Radeon RX 7900 XTX",
              "AMD Radeon RX 7800 XT",
              "AMD Radeon RX 6900 XT",
            ],
          },
          { name: "Твърд диск", values: ["HDD", "SSD", "NVMe SSD", "256GB", "512GB", "1TB", "2TB", "4TB", "8TB"] },
          {
            name: "Операционна система",
            values: ["Windows 11", "Windows 10", "macOS", "Linux", "Chrome OS", "Без ОС"],
          },
        ])
        setCategoryFeatures([
          "Тъчскрийн",
          "Безжично зареждане",
          "Водоустойчив",
          "Bluetooth 5.0+",
          "Wi-Fi 6/6E",
          "Thunderbolt",
          "USB-C",
          "HDMI 2.1",
          "Подсветка на клавиатурата",
          "Четец за пръстови отпечатъци",
          "Facial Recognition",
        ])
        setCategoryColors(["Черен", "Бял", "Сребрист", "Сив", "Син", "Червен", "Зелен", "Розов", "Злато"])
        setCategoryTechnologies([
          "5G",
          "NFC",
          "GPS",
          "Bluetooth 5.3",
          "Wi-Fi 6E",
          "Wi-Fi 7",
          "HDR",
          "Dolby Vision",
          "Dolby Atmos",
          "Ray Tracing",
          "DLSS",
          "FreeSync",
          "G-Sync",
        ])
        setCategoryWeights(["До 1кг", "1-1.5кг", "1.5-2кг", "2-2.5кг", "2.5-3кг", "Над 3кг"])
      }

      // SMARTPHONES (Смартфони)
      else if (
        categoryLower.includes("смартфони") ||
        categoryLower.includes("телефони") ||
        categoryLower.includes("smartphones") ||
        categoryLower.includes("phones")
      ) {
        setCategoryAttributes([
          {
            name: "Производител",
            values: [
              "Apple",
              "Samsung",
              "Xiaomi",
              "Google",
              "OnePlus",
              "Huawei",
              "Oppo",
              "Sony",
              "Motorola",
              "Nothing",
            ],
          },
          {
            name: "Екран",
            values: [
              "OLED",
              "AMOLED",
              "IPS LCD",
              "Retina",
              "Super Retina XDR",
              "Dynamic AMOLED",
              "90Hz",
              "120Hz",
              "144Hz",
            ],
          },
          {
            name: "Камера",
            values: ["Единична", "Двойна", "Тройна", "Четворна", "До 12MP", "12-48MP", "50-108MP", "200MP+"],
          },
          { name: "Батерия", values: ["До 3000mAh", "3000-4000mAh", "4000-5000mAh", "Над 5000mAh"] },
          { name: "Памет", values: ["64GB", "128GB", "256GB", "512GB", "1TB"] },
          { name: "RAM", values: ["4GB", "6GB", "8GB", "12GB", "16GB", "18GB"] },
        ])
        setCategoryFeatures([
          "5G",
          "Безжично зареждане",
          "Бързо зареждане",
          "Водоустойчив",
          "Dual SIM",
          "eSIM",
          "Face ID",
          "Пръстов отпечатък",
          "Безрамков дисплей",
          "Стерео говорители",
        ])
        setCategoryColors(["Черен", "Бял", "Сребрист", "Златен", "Син", "Червен", "Зелен", "Лилав", "Розов", "Жълт"])
        setCategoryTechnologies([
          "5G",
          "NFC",
          "Bluetooth 5.3",
          "Wi-Fi 6E",
          "IP68",
          "MagSafe",
          "Ultra Wideband",
          "HDR10+",
          "Dolby Vision",
          "Dolby Atmos",
          "Ray Tracing",
          "DLSS",
          "FreeSync",
          "G-Sync",
        ])
      }

      // CLOTHING (Облекло)
      else if (
        categoryLower.includes("облекло") ||
        categoryLower.includes("дрехи") ||
        categoryLower.includes("мода") ||
        categoryLower.includes("clothing") ||
        categoryLower.includes("fashion") ||
        categoryLower.includes("apparel")
      ) {
        setCategoryAttributes([
          { name: "Пол", values: ["Мъжко", "Женско", "Унисекс", "Детско"] },
          { name: "Сезон", values: ["Пролет/Лято", "Есен/Зима", "Всесезонно"] },
          {
            name: "Тип",
            values: [
              "Тениски",
              "Ризи",
              "Блузи",
              "Пуловери",
              "Якета",
              "Палта",
              "Панталони",
              "Дънки",
              "Шорти",
              "Рокли",
              "Поли",
              "Костюми",
              "Бельо",
              "Чорапи",
              "Бански",
            ],
          },
          {
            name: "Стил",
            values: [
              "Официален",
              "Спортен",
              "Ежедневен",
              "Бизнес",
              "Луксозен",
              "Винтидж",
              "Бохо",
              "Хип-хоп",
              "Рокерски",
              "Минималистичен",
            ],
          },
        ])
        setCategoryMaterials([
          "Памук",
          "Полиестер",
          "Вълна",
          "Коприна",
          "Лен",
          "Деним",
          "Кашмир",
          "Вискоза",
          "Еластан",
          "Кожа",
          "Велур",
          "Сатен",
          "Дантела",
        ])
        setCategorySizes(["XS", "S", "M", "L", "XL", "XXXL", "36", "38", "40", "42", "44", "46", "48", "50", "52"])
        setCategoryColors([
          "Черен",
          "Бял",
          "Син",
          "Червен",
          "Зелен",
          "Жълт",
          "Оранжев",
          "Лилав",
          "Розов",
          "Сив",
          "Бежов",
          "Кафяв",
          "Тюркоаз",
          "Златен",
          "Сребрист",
          "Многоцветен",
        ])
        setCategoryFeatures([
          "Водоустойчив",
          "Ветроустойчив",
          "С качулка",
          "С цип",
          "С джобове",
          "Термо",
          "С подплата",
          "Дишащ",
          "Разтеглив",
          "Еластичен",
          "С колан",
          "UV защита",
        ])
      }

      // HOME & GARDEN (Дом и градина)
      else if (
        categoryLower.includes("дом") ||
        categoryLower.includes("градина") ||
        categoryLower.includes("garden") ||
        categoryLower.includes("home")
      ) {
        setCategoryAttributes([
          {
            name: "Категория",
            values: [
              "Градински инструменти",
              "Градинска мебел",
              "Градински декорации",
              "Поливни системи",
              "Почва и торове",
              "Домашни потреби",
              "Осветление",
              "Декорация",
              "Съхранение",
              "Почистване",
            ],
          },
          {
            name: "Помещение",
            values: [
              "Вътрешно",
              "Външно",
              "Градина",
              "Тераса",
              "Хол",
              "Спалня",
              "Кухня",
              "Баня",
              "Мазе",
              "Таван",
              "Коридор",
            ],
          },
          { name: "Сезон", values: ["Пролет", "Лято", "Есен", "Зима", "Всесезонно"] },
        ])
        setCategoryMaterials([
          "Пластмаса",
          "Метал",
          "Дърво",
          "Стъкло",
          "Керамика",
          "Бетон",
          "Rattan",
          "Текстил",
          "Камък",
          "Теракота",
          "Неръждаема стомана",
          "Алуминий",
        ])
        setCategoryFeatures([
          "Водоустойчив",
          "UV устойчив",
          "Устойчив на корозия",
          "Сгъваем",
          "Разглобяем",
          "С таймер",
          "Енергоспестяващ",
          "Многофункционален",
          "С дистанционно",
          "С батерии",
          "На слънчева енергия",
          "С LED осветление",
        ])
        setCategoryColors([
          "Черен",
          "Бял",
          "Сив",
          "Кафяв",
          "Зелен",
          "Син",
          "Червен",
          "Жълт",
          "Оранжев",
          "Лилав",
          "Прозрачен",
          "Многоцветен",
          "Натурален",
        ])
      }

      // BOOKS & EDUCATION (Книги и образование)
      else if (
        categoryLower.includes("книги") ||
        categoryLower.includes("образование") ||
        categoryLower.includes("books") ||
        categoryLower.includes("education")
      ) {
        setCategoryAttributes([
          {
            name: "Категория",
            values: [
              "Художествена литература",
              "Нехудожествена литература",
              "Детски книги",
              "Учебници",
              "Бизнес",
              "Наука",
              "Изкуство",
              "История",
              "Психология",
              "Самопомощ",
              "Чуждоезиково обучение",
              "Техника",
              "Компютри",
              "Кулинария",
              "Енциклопедии",
            ],
          },
          {
            name: "Формат",
            values: [
              "Твърди корици",
              "Меки корици",
              "Джобен формат",
              "Луксозно издание",
              "Електронна книга",
              "Аудиокнига",
              "Списание",
              "Комикс",
              "Детска",
              "Илюстрована",
            ],
          },
          {
            name: "Език",
            values: [
              "Български",
              "Български",
              "Немски",
              "Френски",
              "Испански",
              "Руски",
              "Италиански",
              "Китайски",
              "Многоезично",
            ],
          },
        ])
        setCategoryFeatures([
          "Бестселър",
          "Награден",
          "С автограф",
          "Ново издание",
          "Преведено",
          "С илюстрации",
          "Колекционерско",
          "Лимитирана серия",
          "Адаптирано",
          "С допълнителни материали",
        ])
        setCategoryWeights(["До 200г", "200-500г", "500-800г", "800г-1кг", "1-2кг", "Над 2кг"])
      }

      // DEFAULT FILTERS for other categories
      else {
        setCategoryAttributes([
          {
            name: "Качество",
            values: ["Стандартно", "Премиум", "Професионално", "Начинаещо", "Любителско", "Експертно"],
          },
          { name: "Произход", values: ["България", "ЕС", "Внос", "Локален производител", "Собствено производство"] },
          { name: "Популярност", values: ["Нов продукт", "Бестселър", "Разпродажба", "Лимитирана серия", "Сезонен"] },
        ])
        setCategoryFeatures([
          "Нов модел",
          "Ограничена серия",
          "С гаранция",
          "С безплатна доставка",
          "Бърза доставка",
          "С монтаж",
          "С инструкции",
          "Енергоспестяващ",
          "Многофункционален",
          "Компактен",
        ])
        setCategoryMaterials([
          "Пластмаса",
          "Метал",
          "Дърво",
          "Стъкло",
          "Керамика",
          "Текстил",
          "Кожа",
          "Хартия",
          "Силикон",
          "Гума",
          "Композитен материал",
        ])
        setCategoryColors([
          "Черен",
          "Бял",
          "Сребрист",
          "Златист",
          "Син",
          "Червен",
          "Зелен",
          "Жълт",
          "Сив",
          "Кафяв",
          "Оранжев",
          "Лилав",
          "Розов",
          "Многоцветен",
        ])
      }
    } catch (error) {
      console.error("Error loading category specific filters:", error)
    }
  }, [categoryPath])

  // Зареждаме категорийно-специфичните филтри при отваряне на сайдбара
  useEffect(() => {
    loadCategorySpecificFilters()
  }, [loadCategorySpecificFilters])

  // Apply filters when they change
  useEffect(() => {
    let result = [...products]

    // Apply price filters
    if (filters.minPrice) {
      result = result.filter((product) => product.price >= filters.minPrice)
    }
    if (filters.maxPrice) {
      result = result.filter((product) => product.price <= filters.maxPrice)
    }

    // Apply brand filters
    if (filters.brands && filters.brands.length > 0) {
      result = result.filter((product) => filters.brands.includes(product.manufacturer))
    }

    // Apply rating filter
    if (filters.minRating) {
      result = result.filter((product) => (product.rating || 0) >= filters.minRating)
    }

    // Apply sale filter
    if (showSaleOnly) {
      result = result.filter((product) => product.price_special && product.price_special < product.price)
    }

    // Apply subcategory filters
    if (filters.subcategories && filters.subcategories.length > 0) {
      result = result.filter((product) => {
        if (!product.product_category) return false
        // Check if the product belongs to any of the selected subcategories
        return filters.subcategories.some((subcategory) => product.product_category.includes(subcategory))
      })
    }

    // Apply attribute filters - improved to work with various data structures
    if (filters.attributes) {
      Object.entries(filters.attributes).forEach(([attrName, values]) => {
        if (Array.isArray(values) && values.length > 0) {
          result = result.filter((product) => {
            // First try product_attribute as JSON
            if (product.product_attribute) {
              try {
                const attributes = JSON.parse(product.product_attribute)
                if (attributes[attrName]) {
                  return values.some(
                    (value: string) => attributes[attrName].includes(value) || attributes[attrName] === value,
                  )
                }
              } catch (e) {
                // Fallback to text search if not valid JSON
              }
            }

            // Next, check in description
            if (product.description_bg) {
              // Check if both attribute name and value are in the description
              return values.some(
                (value: string) => product.description_bg.includes(attrName) && product.description_bg.includes(value),
              )
            }

            // As a last resort, check if any specific value terms are found
            return values.some(
              (value: string) =>
                (product.product_attribute && product.product_attribute.includes(value)) ||
                (product.name_bg && product.name_bg.includes(value)),
            )
          })
        }
      })
    }

    // Apply feature filters with improved logic
    if (filters.features && filters.features.length > 0) {
      result = result.filter((product) => {
        return filters.features.some((feature: string) => {
          if (product.description_bg) {
            return product.description_bg.includes(feature)
          }
          // Also check name and attributes as fallback
          return (
            (product.name_bg && product.name_bg.includes(feature)) ||
            (product.product_attribute && product.product_attribute.includes(feature))
          )
        })
      })
    }

    // Apply material filters with improved matching
    if (filters.materials && filters.materials.length > 0) {
      result = result.filter((product) => {
        return filters.materials.some((material: string) => {
          if (product.description_bg) {
            return product.description_bg.includes(material)
          }
          // Also check product name and attributes
          return (
            (product.name_bg && product.name_bg.includes(material)) ||
            (product.product_attribute && product.product_attribute.includes(material))
          )
        })
      })
    }

    // Apply size filters with more thorough matching
    if (filters.sizes && filters.sizes.length > 0) {
      result = result.filter((product) => {
        return filters.sizes.some((size: string) => {
          // Check in various product fields
          return (
            (product.description_bg && product.description_bg.includes(size)) ||
            (product.name_bg && product.name_bg.includes(size)) ||
            (product.product_attribute && product.product_attribute.includes(size)) ||
            // For products with size in the model number
            (product.model && product.model.includes(size))
          )
        })
      })
    }

    // Apply color filters with improved matching
    if (filters.colors && filters.colors.length > 0) {
      result = result.filter((product) => {
        return filters.colors.some((color: string) => {
          // Check color in various product fields
          return (
            (product.description_bg && product.description_bg.includes(color)) ||
            (product.name_bg && product.name_bg.includes(color)) ||
            (product.product_attribute && product.product_attribute.includes(color))
          )
        })
      })
    }

    // Apply weight filters with improved matching
    if (filters.weights && filters.weights.length > 0) {
      result = result.filter((product) => {
        return filters.weights.some((weight: string) => {
          // Check in various product fields for exact and partial matches
          const numericWeight = weight.replace(/[^0-9.]/g, "")

          return (
            (product.description_bg && product.description_bg.includes(weight)) ||
            (product.name_bg && product.name_bg.includes(weight)) ||
            (product.product_attribute && product.product_attribute.includes(weight)) ||
            // Match also on pure weight value in product weight field
            (product.weight && (product.weight === numericWeight || product.weight.includes(numericWeight)))
          )
        })
      })
    }

    // Apply length filters
    if (filters.lengths && filters.lengths.length > 0) {
      result = result.filter((product) => {
        return filters.lengths.some((length: string) => {
          // Check in various product fields
          return (
            (product.description_bg && product.description_bg.includes(length)) ||
            (product.name_bg && product.name_bg.includes(length)) ||
            (product.product_attribute && product.product_attribute.includes(length))
          )
        })
      })
    }

    // Apply power rating filters
    if (filters.powerRatings && filters.powerRatings.length > 0) {
      result = result.filter((product) => {
        return filters.powerRatings.some((rating: string) => {
          // Check in various product fields
          return (
            (product.description_bg && product.description_bg.includes(rating)) ||
            (product.name_bg && product.name_bg.includes(rating)) ||
            (product.product_attribute && product.product_attribute.includes(rating))
          )
        })
      })
    }

    // Apply technology filters
    if (filters.technologies && filters.technologies.length > 0) {
      result = result.filter((product) => {
        return filters.technologies.some((tech: string) => {
          // Check in various product fields
          return (
            (product.description_bg && product.description_bg.includes(tech)) ||
            (product.name_bg && product.name_bg.includes(tech)) ||
            (product.product_attribute && product.product_attribute.includes(tech))
          )
        })
      })
    }

    // Apply sorting
    if (sortOption === "price-asc") {
      result.sort((a, b) => a.price - b.price)
    } else if (sortOption === "price-desc") {
      result.sort((a, b) => b.price - a.price)
    } else if (sortOption === "rating") {
      result.sort((a, b) => (b.rating || 0) - (a.rating || 0))
    } else if (sortOption === "new") {
      // Assuming newer products have higher IDs
      result.sort((a, b) => Number.parseInt(b.id) - Number.parseInt(a.id))
    } else if (sortOption === "discount") {
      // Sort by discount percentage (descending)
      result.sort((a, b) => {
        const discountA = a.price_special ? (a.price - a.price_special) / a.price : 0
        const discountB = b.price_special ? (b.price - b.price_special) / b.price : 0
        return discountB - discountA
      })
    }
    // Default is popularity, no sorting needed as it's pre-sorted

    setFilteredProducts(result)
  }, [products, filters, sortOption, showSaleOnly])

  // Extract available brands from products
  useEffect(() => {
    const brands = [...new Set(products.map((p) => p.manufacturer).filter(Boolean))] as string[]
    setAvailableBrands(brands)

    // Extract price range from products
    if (products.length > 0) {
      const prices = products.map((p) => p.price)
      const min = Math.floor(Math.min(...prices))
      const max = Math.ceil(Math.max(...prices))
      setPriceRange({ min, max })
    }

    // Mock subcategories data - this would normally come from an API
    setSubcategories(["Въдици", "Макари", "Влакна", "Изкуствени примамки", "Куки", "Риболовно облекло", "Аксесоари"])
  }, [products])

  // Prevent body scroll when drawer is open
  useEffect(() => {
    if (showBrandDrawer || showAdvancedFilters) {
      document.body.style.overflow = "hidden"
    } else {
      document.body.style.overflow = ""
    }
    return () => {
      document.body.style.overflow = ""
    }
  }, [showBrandDrawer, showAdvancedFilters])

  // Reset local filters when filters change
  useEffect(() => {
    setLocalFilters(filters)
  }, [filters])

  // Calculate pagination
  const totalPages = Math.ceil(filteredProducts.length / itemsPerPage)
  const startIndex = (currentPage - 1) * itemsPerPage
  const endIndex = startIndex + itemsPerPage
  const currentProducts = filteredProducts.slice(startIndex, endIndex)

  // Извличаме основната част на категорията (преди символа "|")
  const mainCategoryPart = categoryPath.split("|")[0].trim()

  // Toggle sale filter
  const handleSaleToggle = () => {
    setShowSaleOnly(!showSaleOnly)
  }

  const handleBrandSelect = (brand: string) => {
    setFilters((prev) => ({
      ...prev,
      brands: prev.brands?.includes(brand)
        ? prev.brands.filter((b: string) => b !== brand)
        : [...(prev.brands || []), brand],
    }))
  }

  const handleFilterChange = (filterType: string, value: any) => {
    // This handler is primarily for the DesktopFilterPanel and Advanced Filters drawer.
    // It updates localFilters to allow for discarding changes if needed.
    // Actual application to `filters` is done via `applyFilters`.

    if (filterType === "priceRange") {
      // This specific case seems to be for quick filter buttons and might directly affect `filters`
      if (value === "low") {
        setFilters((prev) => ({ ...prev, minPrice: 0, maxPrice: 50 }))
      } else {
        setFilters((prev) => ({ ...prev }))
      }
    } else if (filterType === "rating") {
      setFilters((prev) => ({ ...prev, minRating: 4 }))
    } else if (filterType === "new") {
      setFilters((prev) => ({ ...prev, newProductsOnly: true }))
    } else if (filterType.startsWith("attributes.")) {
      const [_, attrName] = filterType.split(".")
      setLocalFilters((prev: any) => {
        const currentAttributes = prev.attributes || {}
        const currentValues = currentAttributes[attrName] || []
        const updatedValues = currentValues.includes(value)
          ? currentValues.filter((v) => v !== value)
          : [...currentValues, value]

        return {
          ...prev,
          attributes: {
            ...currentAttributes,
            [attrName]: updatedValues,
          },
        }
      })
    } else {
      // Generic filter update for localFilters
      setLocalFilters((prev: any) => ({ ...prev, [filterType]: value }))
    }
  }

  // Toggle a brand in the filter
  const toggleBrand = (brand: string) => {
    setLocalFilters((prev: any) => {
      const currentBrands = prev.brands || []
      const updatedBrands = currentBrands.includes(brand)
        ? currentBrands.filter((b: string) => b !== brand)
        : [...currentBrands, brand]

      return {
        ...prev,
        brands: updatedBrands,
      }
    })
  }

  // Toggle a subcategory in the filter
  const toggleSubcategory = (subcategory: string) => {
    setLocalFilters((prev: any) => {
      const currentSubcategories = prev.subcategories || []
      const updatedSubcategories = currentSubcategories.includes(subcategory)
        ? currentSubcategories.filter((s: string) => s !== subcategory)
        : [...currentSubcategories, subcategory]

      return {
        ...prev,
        subcategories: updatedSubcategories,
      }
    })
  }

  // Toggle section expansion
  const toggleSection = (section: string) => {
    setExpandedSections((prev) => ({
      ...prev,
      [section]: !prev[section],
    }))
  }

  // Set rating filter
  const setRatingFilter = (rating: number) => {
    setLocalFilters((prev: any) => ({
      ...prev,
      minRating: prev.minRating === rating ? undefined : rating,
    }))
  }

  // Apply local filters
  const applyFilters = () => {
    setFilters(localFilters)
    setShowAdvancedFilters(false)
    setShowBrandDrawer(false) // Close brand drawer on apply
  }

  // Clear all filters
  const clearFilters = () => {
    setLocalFilters({})
    setFilters({})
    setShowAdvancedFilters(false)
    setShowBrandDrawer(false) // Clear also resets brand drawer state
  }

  return (
    <div className="min-h-screen" style={{ backgroundColor: "#f3f3f3" }}>
      {/* Breadcrumbs */}
      <div className="mb-3 mt-4">
        <BreadcrumbNav currentPage={mainCategoryPart || (false ? `Резултати за "${""}"` : "Каталог")} />
      </div>

      {/* Category Title */}
      <h1 className="text-2xl font-bold mb-4 pl-4">{mainCategoryPart}</h1>

      <main className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex gap-4">
          {/* Desktop Filter Sidebar */}
          <aside className="hidden lg:block w-64 flex-shrink-0">
            <div className="sticky top-6">
              <DesktopFilterPanel
                filters={localFilters}
                setFilters={handleFilterChange} // Use handleFilterChange to update localFilters
                priceRange={priceRange}
                availableBrands={availableBrands}
                subcategories={subcategories}
                categoryAttributes={categoryAttributes}
                categoryFeatures={categoryFeatures}
                categoryMaterials={categoryMaterials}
                categorySizes={categorySizes}
                categoryColors={categoryColors}
                categoryWeights={categoryWeights}
                categoryPowerRatings={categoryPowerRatings}
                categoryLengths={categoryLengths}
                categoryTechnologies={categoryTechnologies}
                expandedSections={expandedSections}
                toggleSection={toggleSection}
                // No need to pass setLocalFilters as handleFilterChange does this internally
                applyFilters={applyFilters}
                clearFilters={clearFilters}
                setRatingFilter={setRatingFilter}
                toggleBrand={toggleBrand}
                toggleSubcategory={toggleSubcategory}
              />
            </div>
          </aside>

          {/* Products Grid Area */}
          <div className="flex-1 min-w-0">
            {/* Mobile Filter Buttons */}
            <div className="lg:hidden mb-6 flex flex-wrap gap-3">
              {/* Sale Toggle Banner */}
              {filteredProducts.some((product) => product.price_special && product.price_special < product.price) && (
                <div className="w-full bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-xl flex items-center justify-between px-4 py-3 shadow-md mb-4">
                  <div className="flex items-center">
                    <Tag className="mr-3 h-5 w-5" />
                    <span className="font-bold text-base">РАЗПРОДАЖБА</span>
                  </div>
                  <div
                    className="relative w-12 h-6 bg-white/30 backdrop-blur-sm rounded-full cursor-pointer transition-all duration-300"
                    onClick={handleSaleToggle}
                  >
                    <div
                      className={`absolute top-[2px] w-5 h-5 rounded-full bg-white shadow-md transition-all duration-300 ${
                        showSaleOnly ? "left-[calc(100%-22px)]" : "left-[2px]"
                      }`}
                    ></div>
                  </div>
                </div>
              )}

              {/* Quick Filter Buttons */}
              <button
                className={`flex-1 bg-white rounded-xl p-3 shadow-sm hover:shadow transition-all flex flex-col items-center justify-center gap-2 ${
                  activeQuickFilters.priceRange === "low" ? "ring-2 ring-green-500 ring-offset-1" : "border"
                }`}
                onClick={() => handleFilterChange("priceRange", "low")}
              >
                <div
                  className={`w-9 h-9 rounded-full flex items-center justify-center ${
                    activeQuickFilters.priceRange === "low"
                      ? "bg-green-100 text-green-600"
                      : "bg-gray-100 text-gray-600"
                  }`}
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <line x1="12" y1="1" x2="12" y2="23"></line>
                    <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path>
                  </svg>
                </div>
                <span className="text-xs font-medium">Ниска цена</span>
              </button>

              <button
                className={`flex-1 bg-white rounded-xl p-3 shadow-sm hover:shadow transition-all flex flex-col items-center justify-center gap-2 ${
                  activeQuickFilters.rating === "high" ? "ring-2 ring-green-500 ring-offset-1" : "border"
                }`}
                onClick={() => handleFilterChange("rating", "high")}
              >
                <div
                  className={`w-9 h-9 rounded-full flex items-center justify-center ${
                    activeQuickFilters.rating === "high" ? "bg-green-100 text-green-600" : "bg-gray-100 text-gray-600"
                  }`}
                >
                  <Star size={18} />
                </div>
                <span className="text-xs font-medium">Висок рейтинг</span>
              </button>

              <button
                className={`flex-1 bg-white rounded-xl p-3 shadow-sm hover:shadow transition-all flex flex-col items-center justify-center gap-2 ${
                  activeQuickFilters.new === true ? "ring-2 ring-green-500 ring-offset-1" : "border"
                }`}
                onClick={() => handleFilterChange("new", true)}
              >
                <div
                  className={`w-9 h-9 rounded-full flex items-center justify-center ${
                    activeQuickFilters.new === true ? "bg-green-100 text-green-600" : "bg-gray-100 text-gray-600"
                  }`}
                >
                  <Clock size={18} />
                </div>
                <span className="text-xs font-medium">Нови продукти</span>
              </button>

              <button
                className="flex-1 bg-white rounded-xl p-3 shadow-sm hover:shadow transition-all flex flex-col items-center justify-center gap-2 border"
                onClick={() => setShowAdvancedFilters(true)}
              >
                <div className="w-9 h-9 rounded-full bg-gray-100 text-gray-600 flex items-center justify-center">
                  <Filter size={18} />
                </div>
                <span className="text-xs font-medium">Всички филтри</span>
              </button>
            </div>

            {/* Sorting and View Controls */}
            <div className="mb-4">
              <div className="flex items-center justify-end gap-8">
                {/* Sort by Position */}
                <div className="flex items-center gap-3">
                  <span className="text-sm text-gray-600">Подреди по:</span>
                  <div className="relative">
                    <button
                      className="flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-full bg-white hover:bg-gray-50 transition-colors text-sm min-w-[140px] justify-between"
                      onClick={() => setShowSortDropdown(!showSortDropdown)}
                    >
                      <span className="font-medium">
                        {sortOption === "popularity" && "Позиция"}
                        {sortOption === "price-asc" && "Цена ↑"}
                        {sortOption === "price-desc" && "Цена ↓"}
                        {sortOption === "rating" && "Рейтинг"}
                        {sortOption === "new" && "Най-нови"}
                      </span>
                      <svg
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className={`transition-transform ${showSortDropdown ? "rotate-180" : ""}`}
                      >
                        <polyline points="18 15 12 9 6 15"></polyline>
                      </svg>
                    </button>

                    {showSortDropdown && (
                      <div className="absolute right-0 top-full mt-1 bg-white border rounded-md shadow-lg z-10 w-48">
                        <div className="py-1">
                          <button
                            className={`w-full text-left px-4 py-2 text-sm ${
                              sortOption === "popularity" ? "bg-green-50 text-green-600" : "hover:bg-gray-50"
                            }`}
                            onClick={() => {
                              setSortOption("popularity")
                              setShowSortDropdown(false)
                            }}
                          >
                            Позиция
                          </button>
                          <button
                            className={`w-full text-left px-4 py-2 text-sm ${
                              sortOption === "price-asc" ? "bg-green-50 text-green-600" : "hover:bg-gray-50"
                            }`}
                            onClick={() => {
                              setSortOption("price-asc")
                              setShowSortDropdown(false)
                            }}
                          >
                            Цена: ниска към висока
                          </button>
                          <button
                            className={`w-full text-left px-4 py-2 text-sm ${
                              sortOption === "price-desc" ? "bg-green-50 text-green-600" : "hover:bg-gray-50"
                            }`}
                            onClick={() => {
                              setSortOption("price-desc")
                              setShowSortDropdown(false)
                            }}
                          >
                            Цена: висока към ниска
                          </button>
                          <button
                            className={`w-full text-left px-4 py-2 text-sm ${
                              sortOption === "rating" ? "bg-green-50 text-green-600" : "hover:bg-gray-50"
                            }`}
                            onClick={() => {
                              setSortOption("rating")
                              setShowSortDropdown(false)
                            }}
                          >
                            Рейтинг
                          </button>
                          <button
                            className={`w-full text-left px-4 py-2 text-sm ${
                              sortOption === "new" ? "bg-green-50 text-green-600" : "hover:bg-gray-50"
                            }`}
                            onClick={() => {
                              setSortOption("new")
                              setShowSortDropdown(false)
                            }}
                          >
                            Най-нови
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Show per page */}
                <div className="flex items-center gap-3">
                  <span className="text-sm text-gray-600">Покажи по:</span>
                  <select
                    value={itemsPerPage}
                    onChange={(e) => setItemsPerPage(Number(e.target.value))}
                    className="px-4 py-2 border border-gray-200 rounded-full bg-white hover:bg-gray-50 transition-colors text-sm font-medium cursor-pointer focus:outline-none focus:ring-2 focus:ring-green-500"
                  >
                    <option value={12}>12</option>
                    <option value={24}>24</option>
                    <option value={36}>36</option>
                    <option value={48}>48</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Active Filters Display */}
            {Object.keys(filters).length > 0 && (
              <div className="bg-white rounded-lg p-3 mb-4 shadow-sm">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-sm font-medium text-gray-700">Активни филтри</h3>
                  <button
                    onClick={clearFilters}
                    className="text-xs text-red-600 hover:text-red-800 font-medium flex items-center"
                  >
                    <X size={12} className="mr-1" />
                    Изчисти всички
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {filters.minPrice && (
                    <span className="bg-green-50 text-green-700 text-xs px-2 py-1 rounded-full flex items-center">
                      От {filters.minPrice} лв
                      <button
                        onClick={() => setFilters({ ...filters, minPrice: undefined })}
                        className="ml-1 text-green-700 hover:text-green-900"
                      >
                        <X size={12} />
                      </button>
                    </span>
                  )}
                  {filters.maxPrice && (
                    <span className="bg-green-50 text-green-700 text-xs px-2 py-1 rounded-full flex items-center">
                      До {filters.maxPrice} лв
                      <button
                        onClick={() => setFilters({ ...filters, maxPrice: undefined })}
                        className="ml-1 text-green-700 hover:text-green-900"
                      >
                        <X size={12} />
                      </button>
                    </span>
                  )}
                  {filters.brands?.map((brand: string) => (
                    <span
                      key={brand}
                      className="bg-green-50 text-green-700 text-xs px-2 py-1 rounded-full flex items-center"
                    >
                      {brand}
                      <button
                        onClick={() =>
                          setFilters({
                            ...filters,
                            brands: filters.brands.filter((b: string) => b !== brand),
                          })
                        }
                        className="ml-1 text-green-700 hover:text-green-900"
                      >
                        <X size={12} />
                      </button>
                    </span>
                  ))}
                  {filters.minRating && (
                    <span className="bg-green-50 text-green-700 text-xs px-2 py-1 rounded-full flex items-center">
                      {filters.minRating}+ звезди
                      <button
                        onClick={() => setFilters({ ...filters, minRating: undefined })}
                        className="ml-1 text-green-700 hover:text-green-900"
                      >
                        <X size={12} />
                      </button>
                    </span>
                  )}
                  {showSaleOnly && (
                    <span className="bg-red-50 text-red-700 text-xs px-2 py-1 rounded-full flex items-center">
                      Само промоции
                      <button onClick={handleSaleToggle} className="ml-1 text-red-700 hover:text-red-900">
                        <X size={12} />
                      </button>
                    </span>
                  )}
                  {/* Add other active filters display here */}
                </div>
              </div>
            )}

            {/* Category-Specific Filters Display */}
            <CategorySpecificFiltersDisplay
              categoryPath={categoryPath}
              activeFilters={filters}
              onFilterRemove={(filterType, value) => {
                if (filterType === "minPrice" || filterType === "maxPrice" || filterType === "minRating") {
                  setFilters({ ...filters, [filterType]: undefined })
                } else if (filterType.startsWith("attributes.")) {
                  const [_, attrName] = filterType.split(".")
                  const currentAttributes = { ...(filters.attributes || {}) }
                  const currentValues = currentAttributes[attrName] || []
                  currentAttributes[attrName] = currentValues.filter((v: string) => v !== value)
                  setFilters({ ...filters, attributes: currentAttributes })
                } else {
                  const currentValues = filters[filterType] || []
                  setFilters({
                    ...filters,
                    [filterType]: currentValues.filter((v: string) => v !== value),
                  })
                }
              }}
              onFilterClear={(filterType) => {
                if (filterType === "attributes") {
                  setFilters({ ...filters, attributes: {} })
                } else {
                  const newFilters = { ...filters }
                  delete newFilters[filterType]
                  setFilters(newFilters)
                }
              }}
            />

            {/* Products Grid */}
            <div
              className={`grid ${
                viewMode === "grid" ? "grid-cols-2 sm:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4" : "grid-cols-1"
              } gap-4`}
            >
              {currentProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex justify-center mt-8">
                <nav className="flex items-center gap-1">
                  <button
                    onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                    disabled={currentPage === 1}
                    className="px-3 py-1.5 rounded-full border border-gray-200 text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <polyline points="15 18 9 12 15 6"></polyline>
                    </svg>
                  </button>
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                    <button
                      key={page}
                      onClick={() => setCurrentPage(page)}
                      className={`px-3 py-1.5 rounded-full text-sm transition-colors ${
                        currentPage === page
                          ? "bg-green-500 text-white"
                          : "border border-gray-200 text-gray-600 hover:bg-gray-50"
                      }`}
                    >
                      {page}
                    </button>
                  ))}
                  <button
                    onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
                    disabled={currentPage === totalPages}
                    className="px-3 py-1.5 rounded-full border border-gray-200 text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <polyline points="9 18 15 12 9 6"></polyline>
                    </svg>
                  </button>
                </nav>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Filter Sidebar - Mobile */}
      <FilterSidebar
        isOpen={isFilterSidebarOpen}
        onClose={() => setIsFilterSidebarOpen(false)}
        filters={filters}
        setFilters={setFilters} // Direct filter application for mobile sidebar
        productCount={filteredProducts.length}
        categoryPath={categoryPath}
      />

      {/* Brand Bottom Drawer */}
      {showBrandDrawer && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-end">
          <div
            className="bg-white w-full rounded-t-xl max-h-[60vh] overflow-y-auto"
            style={{
              animation: "slideUp 0.3s ease-out forwards",
              bottom: "56px", // Height of the bottom navigation bar
              position: "absolute",
            }}
          >
            <div className="sticky top-0 bg-white p-4 border-b flex justify-between items-center">
              <h3 className="font-medium text-lg">Избери бранд</h3>
              <button
                onClick={() => setShowBrandDrawer(false)}
                className="w-8 h-8 flex items-center justify-center rounded-full bg-gray-100 text-gray-600 hover:bg-gray-200"
              >
                <X size={18} />
              </button>
            </div>
            <div className="p-4">
              <div className="grid grid-cols-2 gap-2 mb-4">
                {availableBrands.map((brand) => (
                  <label key={brand} className="flex items-center p-3 border rounded-lg hover:bg-gray-50">
                    <input
                      type="checkbox"
                      checked={(localFilters.brands || []).includes(brand)} // Use localFilters for drawer checkboxes
                      onChange={() => toggleBrand(brand)} // Use toggleBrand to update localFilters
                      className="mr-3 h-4 w-4 rounded border-gray-300 text-green-600 focus:ring-green-500"
                    />
                    <span className="text-sm">{brand}</span>
                  </label>
                ))}
              </div>
            </div>
            <div className="sticky bottom-0 bg-white p-4 border-t">
              <button
                className="w-full py-3 bg-gradient-to-r from-green-500 to-emerald-600 text-white font-medium rounded-lg shadow-md hover:shadow-lg transition-shadow"
                onClick={() => setShowBrandDrawer(false)}
              >
                Готово
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Advanced Filters Drawer */}
      {showAdvancedFilters && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-end">
          <div
            className="bg-white w-full rounded-t-xl overflow-y-auto"
            style={{
              animation: "slideUp 0.3s ease-out forwards",
              bottom: "56px", // Height of the bottom navigation bar
              position: "absolute",
              maxHeight: "80vh", // Taller than the brand drawer
            }}
          >
            <div className="sticky top-0 bg-white p-4 border-b flex justify-between items-center z-10">
              <h3 className="font-medium text-lg">Всички филтри</h3>
              <button
                onClick={() => setShowAdvancedFilters(false)}
                className="w-8 h-8 flex items-center justify-center rounded-full bg-gray-100 text-gray-600 hover:bg-gray-200"
              >
                <X size={18} />
              </button>
            </div>

            <div className="px-4 py-2 overflow-y-auto">
              {/* Price Range */}
              <div className="border-b pb-4 mb-4">
                <button
                  className="w-full flex justify-between items-center font-medium py-3"
                  onClick={() => toggleSection("price")}
                >
                  <div className="flex items-center">
                    <div className="w-8 h-8 rounded-full bg-green-100 text-green-600 flex items-center justify-center mr-3">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <line x1="12" y1="1" x2="12" y2="23"></line>
                        <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path>
                      </svg>
                    </div>
                    <span>Цена</span>
                  </div>
                  {expandedSections.price ? (
                    <ChevronDown className="rotate-180" size={18} />
                  ) : (
                    <ChevronDown size={18} />
                  )}
                </button>

                {expandedSections.price && (
                  <div className="mt-3 pl-11">
                    <div className="flex gap-3 mb-3">
                      <div className="flex-1">
                        <label className="text-xs text-gray-500 mb-1 block">Минимална цена</label>
                        <input
                          type="number"
                          placeholder={`От ${priceRange.min} лв`}
                          value={localFilters.minPrice || ""}
                          onChange={(e) =>
                            setLocalFilters({
                              ...localFilters,
                              minPrice: e.target.value ? Number(e.target.value) : undefined,
                            })
                          }
                          className="border rounded-lg p-2 w-full text-sm focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none"
                          min={priceRange.min}
                          max={priceRange.max}
                        />
                      </div>
                      <div className="flex-1">
                        <label className="text-xs text-gray-500 mb-1 block">Максимална цена</label>
                        <input
                          type="number"
                          placeholder={`До ${priceRange.max} лв`}
                          value={localFilters.maxPrice || ""}
                          onChange={(e) =>
                            setLocalFilters({
                              ...localFilters,
                              maxPrice: e.target.value ? Number(e.target.value) : undefined,
                            })
                          }
                          className="border rounded-lg p-2 w-full text-sm focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none"
                          min={priceRange.min}
                          max={priceRange.max}
                        />
                      </div>
                    </div>

                    {/* Price range slider */}
                    <div className="relative h-2 bg-gray-200 rounded-full mt-6 mb-2">
                      <div
                        className="absolute h-2 bg-green-500 rounded-full"
                        style={{
                          left: `${(((localFilters.minPrice || priceRange.min) - priceRange.min) / (priceRange.max - priceRange.min)) * 100}%`,
                          right: `${100 - (((localFilters.maxPrice || priceRange.max) - priceRange.min) / (priceRange.max - priceRange.min)) * 100}%`,
                        }}
                      ></div>
                    </div>
                    <div className="flex justify-between mt-1 text-xs text-gray-500">
                      <span>{priceRange.min} лв</span>
                      <span>{priceRange.max} лв</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Brands */}
              <div className="border-b pb-4 mb-4">
                <button
                  className="w-full flex justify-between items-center font-medium py-3"
                  onClick={() => toggleSection("brands")}
                >
                  <div className="flex items-center">
                    <div className="w-8 h-8 rounded-full bg-green-100 text-green-600 flex items-center justify-center mr-3">
                      <Tag size={16} />
                    </div>
                    <span>Брандове</span>
                  </div>
                  {expandedSections.brands ? (
                    <ChevronDown className="rotate-180" size={18} />
                  ) : (
                    <ChevronDown size={18} />
                  )}
                </button>

                {expandedSections.brands && (
                  <div className="mt-3 pl-11 max-h-48 overflow-y-auto pr-2 scrollbar-thin">
                    {availableBrands.map((brand) => (
                      <label key={brand} className="flex items-center py-2 hover:bg-gray-50 px-2 rounded-md">
                        <input
                          type="checkbox"
                          checked={(localFilters.brands || []).includes(brand)}
                          onChange={() => toggleBrand(brand)}
                          className="mr-3 h-4 w-4 rounded border-gray-300 text-green-600 focus:ring-green-500"
                        />
                        <span className="text-sm">{brand}</span>
                      </label>
                    ))}
                  </div>
                )}
              </div>

              {/* Categories */}
              <div className="border-b pb-4 mb-4">
                <button
                  className="w-full flex justify-between items-center font-medium py-3"
                  onClick={() => toggleSection("categories")}
                >
                  <div className="flex items-center">
                    <div className="w-8 h-8 rounded-full bg-green-100 text-green-600 flex items-center justify-center mr-3">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <rect x="3" y="3" width="7" height="7"></rect>
                        <rect x="14" y="3" width="7" height="7"></rect>
                        <rect x="14" y="14" width="7" height="7"></rect>
                        <rect x="3" y="14" width="7" height="7"></rect>
                      </svg>
                    </div>
                    <span>Категории</span>
                  </div>
                  {expandedSections.categories ? (
                    <ChevronDown className="rotate-180" size={18} />
                  ) : (
                    <ChevronDown size={18} />
                  )}
                </button>

                {expandedSections.categories && (
                  <div className="mt-3 pl-11">
                    {subcategories.map((subcategory) => (
                      <label key={subcategory} className="flex items-center py-2 hover:bg-gray-50 px-2 rounded-md">
                        <input
                          type="checkbox"
                          checked={(localFilters.subcategories || []).includes(subcategory)}
                          onChange={() => toggleSubcategory(subcategory)}
                          className="mr-3 h-4 w-4 rounded border-gray-300 text-green-600 focus:ring-green-500"
                        />
                        <span className="text-sm">{subcategory}</span>
                      </label>
                    ))}
                  </div>
                )}
              </div>

              {/* Rating */}
              <div className="border-b pb-4 mb-4">
                <button
                  className="w-full flex justify-between items-center font-medium py-3"
                  onClick={() => toggleSection("rating")}
                >
                  <div className="flex items-center">
                    <div className="w-8 h-8 rounded-full bg-green-100 text-green-600 flex items-center justify-center mr-3">
                      <Star size={16} />
                    </div>
                    <span>Рейтинг</span>
                  </div>
                  {expandedSections.rating ? (
                    <ChevronDown className="rotate-180" size={18} />
                  ) : (
                    <ChevronDown size={18} />
                  )}
                </button>

                {expandedSections.rating && (
                  <div className="mt-3 pl-11">
                    {[5, 4, 3, 2, 1].map((rating) => (
                      <button
                        key={rating}
                        onClick={() => setRatingFilter(rating)}
                        className={`flex items-center py-2 w-full text-left hover:bg-gray-50 px-2 rounded-md ${
                          localFilters.minRating === rating ? "text-green-600" : ""
                        }`}
                      >
                        <div className="flex mr-2">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star
                              key={i}
                              size={16}
                              className={i < rating ? "fill-yellow-400 text-yellow-400" : "text-gray-300"}
                            />
                          ))}
                        </div>
                        <span className="text-sm">и повече</span>
                        {localFilters.minRating === rating && <Check size={16} className="ml-auto" />}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Availability */}
              <div className="border-b pb-4 mb-4">
                <button
                  className="w-full flex justify-between items-center font-medium py-3"
                  onClick={() => toggleSection("availability")}
                >
                  <div className="flex items-center">
                    <div className="w-8 h-8 rounded-full bg-green-100 text-green-600 flex items-center justify-center mr-3">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <polyline points="20 6 9 17 4 12"></polyline>
                      </svg>
                    </div>
                    <span>Наличност</span>
                  </div>
                  {expandedSections.availability ? (
                    <ChevronDown className="rotate-180" size={18} />
                  ) : (
                    <ChevronDown size={18} />
                  )}
                </button>

                {expandedSections.availability && (
                  <div className="mt-3 pl-11">
                    <label className="flex items-center py-2 hover:bg-gray-50 px-2 rounded-md">
                      <input
                        type="checkbox"
                        checked={localFilters.inStockOnly || false}
                        onChange={() =>
                          setLocalFilters({
                            ...localFilters,
                            inStockOnly: !localFilters.inStockOnly,
                          })
                        }
                        className="mr-3 h-4 w-4 rounded border-gray-300 text-green-600 focus:ring-green-500"
                      />
                      <span className="text-sm">Само налични продукти</span>
                    </label>

                    <div className="mt-4">
                      <p className="font-medium mb-2 text-sm">Доставка</p>
                      <label className="flex items-center py-2 hover:bg-gray-50 px-2 rounded-md">
                        <input
                          type="radio"
                          name="delivery"
                          checked={localFilters.deliveryTime === "today"}
                          onChange={() =>
                            setLocalFilters({
                              ...localFilters,
                              deliveryTime: "today",
                            })
                          }
                          className="mr-3 h-4 w-4 rounded-full border-gray-300 text-green-600 focus:ring-green-500"
                        />
                        <span className="text-sm">Днес</span>
                      </label>
                      <label className="flex items-center py-2 hover:bg-gray-50 px-2 rounded-md">
                        <input
                          type="radio"
                          name="delivery"
                          checked={localFilters.deliveryTime === "3days"}
                          onChange={() =>
                            setLocalFilters({
                              ...localFilters,
                              deliveryTime: "3days",
                            })
                          }
                          className="mr-3 h-4 w-4 rounded-full border-gray-300 text-green-600 focus:ring-green-500"
                        />
                        <span className="text-sm">До 3 дни</span>
                      </label>
                      <label className="flex items-center py-2 hover:bg-gray-50 px-2 rounded-md">
                        <input
                          type="radio"
                          name="delivery"
                          checked={localFilters.deliveryTime === "7days"}
                          onChange={() =>
                            setLocalFilters({
                              ...localFilters,
                              deliveryTime: "7days",
                            })
                          }
                          className="mr-3 h-4 w-4 rounded-full border-gray-300 text-green-600 focus:ring-green-500"
                        />
                        <span className="text-sm">До 7 дни</span>
                      </label>
                    </div>
                  </div>
                )}
              </div>

              {/* Атрибути */}
              {categoryAttributes.length > 0 && (
                <div className="border-b pb-4 mb-4">
                  <button
                    className="w-full flex justify-between items-center font-medium py-3"
                    onClick={() => toggleSection("attributes")}
                  >
                    <div className="flex items-center">
                      <div className="w-8 h-8 rounded-full bg-green-100 text-green-600 flex items-center justify-center mr-3">
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="16"
                          height="16"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M12 2L2 7l10 5 10-5-10-5z"></path>
                          <path d="M2 17l10 5 10-5"></path>
                          <path d="M2 12l10 5 10-5"></path>
                        </svg>
                      </div>
                      <span>Характеристики</span>
                    </div>
                    {expandedSections.attributes ? (
                      <ChevronDown className="rotate-180" size={18} />
                    ) : (
                      <ChevronDown size={18} />
                    )}
                  </button>

                  {expandedSections.attributes && (
                    <div className="space-y-4 mt-3 pl-11">
                      {categoryAttributes.map((attribute, attrIndex) => (
                        <div key={attrIndex} className="mb-4">
                          <p className="font-medium mb-2 text-sm">{attribute.name}</p>
                          <div className="space-y-1">
                            {attribute.values.map((value, valIndex) => (
                              <label key={valIndex} className="flex items-center py-2 hover:bg-gray-50 px-2 rounded-md">
                                <input
                                  type="checkbox"
                                  checked={((localFilters.attributes || {})[attribute.name] || []).includes(value)}
                                  onChange={() => {
                                    const currentAttributes = localFilters.attributes || {}
                                    const currentValues = currentAttributes[attribute.name] || []
                                    const updatedValues = currentValues.includes(value)
                                      ? currentValues.filter((v) => v !== value)
                                      : [...currentValues, value]

                                    setLocalFilters({
                                      ...localFilters,
                                      attributes: {
                                        ...currentAttributes,
                                        [attribute.name]: updatedValues,
                                      },
                                    })
                                  }}
                                  className="mr-3 h-4 w-4 rounded border-gray-300 text-green-600 focus:ring-green-500"
                                />
                                <span className="text-sm">{value}</span>
                              </label>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Особености */}
              {categoryFeatures.length > 0 && (
                <div className="border-b pb-4 mb-4">
                  <button
                    className="w-full flex justify-between items-center font-medium py-3"
                    onClick={() => toggleSection("features")}
                  >
                    <div className="flex items-center">
                      <div className="w-8 h-8 rounded-full bg-green-100 text-green-600 flex items-center justify-center mr-3">
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="16"
                          height="16"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
                        </svg>
                      </div>
                      <span>Особености</span>
                    </div>
                    {expandedSections.features ? (
                      <ChevronDown className="rotate-180" size={18} />
                    ) : (
                      <ChevronDown size={18} />
                    )}
                  </button>

                  {expandedSections.features && (
                    <div className="space-y-1 mt-3 pl-11">
                      {categoryFeatures.map((feature, index) => (
                        <label key={index} className="flex items-center py-2 hover:bg-gray-50 px-2 rounded-md">
                          <input
                            type="checkbox"
                            checked={(localFilters.features || []).includes(feature)}
                            onChange={() => {
                              const currentFeatures = localFilters.features || []
                              const updatedFeatures = currentFeatures.includes(feature)
                                ? currentFeatures.filter((f) => f !== feature)
                                : [...currentFeatures, feature]

                              setLocalFilters({
                                ...localFilters,
                                features: updatedFeatures,
                              })
                            }}
                            className="mr-3 h-4 w-4 rounded border-gray-300 text-green-600 focus:ring-green-500"
                          />
                          <span className="text-sm">{feature}</span>
                        </label>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Материали */}
              {categoryMaterials.length > 0 && (
                <div className="border-b pb-4 mb-4">
                  <button
                    className="w-full flex justify-between items-center font-medium py-3"
                    onClick={() => toggleSection("materials")}
                  >
                    <div className="flex items-center">
                      <div className="w-8 h-8 rounded-full bg-green-100 text-green-600 flex items-center justify-center mr-3">
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="16"
                          height="16"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path>
                        </svg>
                      </div>
                      <span>Материали</span>
                    </div>
                    {expandedSections.materials ? (
                      <ChevronDown className="rotate-180" size={18} />
                    ) : (
                      <ChevronDown size={18} />
                    )}
                  </button>

                  {expandedSections.materials && (
                    <div className="space-y-1 mt-3 pl-11">
                      {categoryMaterials.map((material, index) => (
                        <label key={index} className="flex items-center py-2 hover:bg-gray-50 px-2 rounded-md">
                          <input
                            type="checkbox"
                            checked={(localFilters.materials || []).includes(material)}
                            onChange={() => {
                              const currentMaterials = localFilters.materials || []
                              const updatedMaterials = currentMaterials.includes(material)
                                ? currentMaterials.filter((m) => m !== material)
                                : [...currentMaterials, material]

                              setLocalFilters({
                                ...localFilters,
                                materials: updatedMaterials,
                              })
                            }}
                            className="mr-3 h-4 w-4 rounded border-gray-300 text-green-600 focus:ring-green-500"
                          />
                          <span className="text-sm">{material}</span>
                        </label>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Размери */}
              {categorySizes.length > 0 && (
                <div className="border-b pb-4 mb-4">
                  <button
                    className="w-full flex justify-between items-center font-medium py-3"
                    onClick={() => toggleSection("sizes")}
                  >
                    <div className="flex items-center">
                      <div className="w-8 h-8 rounded-full bg-green-100 text-green-600 flex items-center justify-center mr-3">
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="16"
                          height="16"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
                        </svg>
                      </div>
                      <span>Размери</span>
                    </div>
                    {expandedSections.sizes ? (
                      <ChevronDown className="rotate-180" size={18} />
                    ) : (
                      <ChevronDown size={18} />
                    )}
                  </button>

                  {expandedSections.sizes && (
                    <div className="mt-3 pl-11">
                      <div className="flex flex-wrap gap-2">
                        {categorySizes.map((size, index) => (
                          <button
                            key={index}
                            onClick={() => {
                              const currentSizes = localFilters.sizes || []
                              const updatedSizes = currentSizes.includes(size)
                                ? currentSizes.filter((s) => s !== size)
                                : [...currentSizes, size]

                              setLocalFilters({
                                ...localFilters,
                                sizes: updatedSizes,
                              })
                            }}
                            className={`px-3 py-2 border rounded-md text-sm ${
                              (localFilters.sizes || []).includes(size)
                                ? "bg-green-50 border-green-500 text-green-700"
                                : "border-gray-300 hover:bg-gray-50"
                            }`}
                          >
                            {size}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Цветове */}
              {categoryColors.length > 0 && (
                <div className="border-b pb-4 mb-4">
                  <button
                    className="w-full flex justify-between items-center font-medium py-3"
                    onClick={() => toggleSection("colors")}
                  >
                    <div className="flex items-center">
                      <div className="w-8 h-8 rounded-full bg-green-100 text-green-600 flex items-center justify-center mr-3">
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="16"
                          height="16"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M12 22C6.5 22 2 17.5 2 12S6.5 2 12 2s10 4.5 10 10-4.5 10-10 10z"></path>
                          <path d="M12 8v8"></path>
                          <path d="M8 12h8"></path>
                        </svg>
                      </div>
                      <span>Цветове</span>
                    </div>
                    {expandedSections.colors ? (
                      <ChevronDown className="rotate-180" size={18} />
                    ) : (
                      <ChevronDown size={18} />
                    )}
                  </button>

                  {expandedSections.colors && (
                    <div className="mt-3 pl-11">
                      <div className="flex flex-wrap gap-2">
                        {categoryColors.map((color, index) => {
                          // Определяме цвета на бутона според името
                          let bgColor = "bg-gray-200"
                          let textColor = "text-gray-800"

                          if (color.toLowerCase() === "черен") {
                            bgColor = "bg-black"
                            textColor = "text-white"
                          } else if (color.toLowerCase() === "бял") {
                            bgColor = "bg-white"
                            textColor = "text-black"
                          } else if (color.toLowerCase() === "син") {
                            bgColor = "bg-blue-500"
                            textColor = "text-white"
                          } else if (color.toLowerCase() === "червен") {
                            bgColor = "bg-red-500"
                            textColor = "text-white"
                          } else if (color.toLowerCase() === "зелен") {
                            bgColor = "bg-green-500"
                            textColor = "text-white"
                          } else if (color.toLowerCase() === "жълт") {
                            bgColor = "bg-yellow-400"
                            textColor = "text-black"
                          } else if (color.toLowerCase() === "оранжев") {
                            bgColor = "bg-orange-500"
                            textColor = "text-white"
                          } else if (color.toLowerCase() === "лилав") {
                            bgColor = "bg-purple-500"
                            textColor = "text-white"
                          } else if (color.toLowerCase() === "розов") {
                            bgColor = "bg-pink-500"
                            textColor = "text-white"
                          } else if (color.toLowerCase() === "сив") {
                            bgColor = "bg-gray-500"
                            textColor = "text-white"
                          } else if (color.toLowerCase() === "сребрист") {
                            bgColor = "bg-gray-300"
                            textColor = "text-gray-800"
                          } else if (color.toLowerCase() === "златист") {
                            bgColor = "bg-yellow-600"
                            textColor = "text-white"
                          }

                          return (
                            <button
                              key={index}
                              onClick={() => {
                                const currentColors = localFilters.colors || []
                                const updatedColors = currentColors.includes(color)
                                  ? currentColors.filter((c) => c !== color)
                                  : [...currentColors, color]

                                setLocalFilters({
                                  ...localFilters,
                                  colors: updatedColors,
                                })
                              }}
                              className={`px-3 py-2 border rounded-md text-sm ${bgColor} ${textColor} ${
                                (localFilters.colors || []).includes(color)
                                  ? "ring-2 ring-offset-2 ring-green-500"
                                  : "hover:opacity-90"
                              }`}
                            >
                              {color}
                            </button>
                          )
                        })}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Тегло */}
              {categoryWeights.length > 0 && (
                <div className="border-b pb-4 mb-4">
                  <button
                    className="w-full flex justify-between items-center font-medium py-3"
                    onClick={() => toggleSection("weights")}
                  >
                    <div className="flex items-center">
                      <div className="w-8 h-8 rounded-full bg-green-100 text-green-600 flex items-center justify-center mr-3">
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="16"
                          height="16"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <circle cx="12" cy="12" r="10"></circle>
                          <line x1="8" y1="12" x2="16" y2="12"></line>
                        </svg>
                      </div>
                      <span>Тегло</span>
                    </div>
                    {expandedSections.weights ? (
                      <ChevronDown className="rotate-180" size={18} />
                    ) : (
                      <ChevronDown size={18} />
                    )}
                  </button>

                  {expandedSections.weights && (
                    <div className="space-y-1 mt-3 pl-11">
                      {categoryWeights.map((weight, index) => (
                        <label key={index} className="flex items-center py-2 hover:bg-gray-50 px-2 rounded-md">
                          <input
                            type="checkbox"
                            checked={(localFilters.weights || []).includes(weight)}
                            onChange={() => {
                              const currentWeights = localFilters.weights || []
                              const updatedWeights = currentWeights.includes(weight)
                                ? currentWeights.filter((w) => w !== weight)
                                : [...currentWeights, weight]

                              setLocalFilters({
                                ...localFilters,
                                weights: updatedWeights,
                              })
                            }}
                            className="mr-3 h-4 w-4 rounded border-gray-300 text-green-600 focus:ring-green-500"
                          />
                          <span className="text-sm">{weight}</span>
                        </label>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Мощност */}
              {categoryPowerRatings.length > 0 && (
                <div className="border-b pb-4 mb-4">
                  <button
                    className="w-full flex justify-between items-center font-medium py-3"
                    onClick={() => toggleSection("powerRatings")}
                  >
                    <div className="flex items-center">
                      <div className="w-8 h-8 rounded-full bg-green-100 text-green-600 flex items-center justify-center mr-3">
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="16"
                          height="16"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"></path>
                        </svg>
                      </div>
                      <span>Мощност</span>
                    </div>
                    {expandedSections.powerRatings ? (
                      <ChevronDown className="rotate-180" size={18} />
                    ) : (
                      <ChevronDown size={18} />
                    )}
                  </button>

                  {expandedSections.powerRatings && (
                    <div className="mt-3 pl-11">
                      <div className="flex flex-wrap gap-2">
                        {categoryPowerRatings.map((rating, index) => (
                          <button
                            key={index}
                            onClick={() => {
                              const currentRatings = localFilters.powerRatings || []
                              const updatedRatings = currentRatings.includes(rating)
                                ? currentRatings.filter((r) => r !== rating)
                                : [...currentRatings, rating]

                              setLocalFilters({
                                ...localFilters,
                                powerRatings: updatedRatings,
                              })
                            }}
                            className={`px-3 py-2 border rounded-md text-sm ${
                              (localFilters.powerRatings || []).includes(rating)
                                ? "bg-green-50 border-green-500 text-green-700"
                                : "border-gray-300 hover:bg-gray-50"
                            }`}
                          >
                            {rating}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Дължина */}
              {categoryLengths.length > 0 && (
                <div className="border-b pb-4 mb-4">
                  <button
                    className="w-full flex justify-between items-center font-medium py-3"
                    onClick={() => toggleSection("lengths")}
                  >
                    <div className="flex items-center">
                      <div className="w-8 h-8 rounded-full bg-green-100 text-green-600 flex items-center justify-center mr-3">
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="16"
                          height="16"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M2 12h20"></path>
                          <path d="M2 12v6"></path>
                          <path d="M22 12v6"></path>
                          <path d="M6 12v-6"></path>
                          <path d="M18 12v-6"></path>
                        </svg>
                      </div>
                      <span>Дължина</span>
                    </div>
                    {expandedSections.lengths ? (
                      <ChevronDown className="rotate-180" size={18} />
                    ) : (
                      <ChevronDown size={18} />
                    )}
                  </button>

                  {expandedSections.lengths && (
                    <div className="space-y-1 mt-3 pl-11">
                      {categoryLengths.map((length, index) => (
                        <label key={index} className="flex items-center py-2 hover:bg-gray-50 px-2 rounded-md">
                          <input
                            type="checkbox"
                            checked={(localFilters.lengths || []).includes(length)}
                            onChange={() => {
                              const currentLengths = localFilters.lengths || []
                              const updatedLengths = currentLengths.includes(length)
                                ? currentLengths.filter((l) => l !== length)
                                : [...currentLengths, length]

                              setLocalFilters({
                                ...localFilters,
                                lengths: updatedLengths,
                              })
                            }}
                            className="mr-3 h-4 w-4 rounded border-gray-300 text-green-600 focus:ring-green-500"
                          />
                          <span className="text-sm">{length}</span>
                        </label>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Технологии */}
              {categoryTechnologies.length > 0 && (
                <div className="border-b pb-4 mb-4">
                  <button
                    className="w-full flex justify-between items-center font-medium py-3"
                    onClick={() => toggleSection("technologies")}
                  >
                    <div className="flex items-center">
                      <div className="w-8 h-8 rounded-full bg-green-100 text-green-600 flex items-center justify-center mr-3">
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="16"
                          height="16"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M18 20V10"></path>
                          <path d="M12 20V4"></path>
                          <path d="M6 20v-6"></path>
                        </svg>
                      </div>
                      <span>Технологии</span>
                    </div>
                    {expandedSections.technologies ? (
                      <ChevronDown className="rotate-180" size={18} />
                    ) : (
                      <ChevronDown size={18} />
                    )}
                  </button>

                  {expandedSections.technologies && (
                    <div className="space-y-1 mt-3 pl-11">
                      {categoryTechnologies.map((tech, index) => (
                        <label key={index} className="flex items-center py-2 hover:bg-gray-50 px-2 rounded-md">
                          <input
                            type="checkbox"
                            checked={(localFilters.technologies || []).includes(tech)}
                            onChange={() => {
                              const currentTechs = localFilters.technologies || []
                              const updatedTechs = currentTechs.includes(tech)
                                ? currentTechs.filter((t) => t !== tech)
                                : [...currentTechs, tech]

                              setLocalFilters({
                                ...localFilters,
                                technologies: updatedTechs,
                              })
                            }}
                            className="mr-3 h-4 w-4 rounded border-gray-300 text-green-600 focus:ring-green-500"
                          />
                          <span className="text-sm">{tech}</span>
                        </label>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="sticky bottom-0 bg-white p-4 border-t flex gap-3">
              <button
                className="flex-1 py-3 bg-gray-100 text-gray-700 font-medium rounded-lg hover:bg-gray-200 transition-colors"
                onClick={clearFilters}
              >
                Изчисти
              </button>
              <button
                className="flex-1 py-3 bg-gradient-to-r from-green-500 to-emerald-600 text-white font-medium rounded-lg shadow-md hover:shadow-lg transition-shadow"
                onClick={applyFilters}
              >
                Покажи {currentProducts.length} от {filteredProducts.length} продукта
              </button>
            </div>
          </div>
        </div>
      )}

      <style jsx global>{`
        @keyframes slideUp {
          from {
            transform: translateY(100%);
          }
          to {
            transform: translateY(0);
          }
        }
      `}</style>
    </div>
  )
}
