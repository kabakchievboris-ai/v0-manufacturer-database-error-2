"use client"

import { useState, useEffect, useCallback } from "react"
import { X, Search, ChevronDown, ChevronUp, Tag } from "lucide-react"

interface Brand {
  manufacturer: string
}

interface PriceRange {
  min: number
  max: number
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

// Разширяваме интерфейса FilterSidebarProps
interface FilterSidebarProps {
  isOpen: boolean
  onClose: () => void
  filters: any
  setFilters: (filters: any) => void
  productCount: number
  categoryPath: string
  categorySpecificFilters?: CategorySpecificFilters
}

// Добавяме нови състояния за разширените филтри
export function FilterSidebar({
  isOpen,
  onClose,
  filters,
  setFilters,
  productCount,
  categoryPath,
}: FilterSidebarProps) {
  const [localFilters, setLocalFilters] = useState(filters)
  const [brands, setBrands] = useState<Brand[]>([])
  const [priceRange, setPriceRange] = useState<PriceRange>({ min: 0, max: 1000 })
  const [subcategories, setSubcategories] = useState<string[]>([])
  const [loading, setLoading] = useState(false)
  const [searchTerm, setSearchTerm] = useState("")
  const [expandedSections, setExpandedSections] = useState({
    subcategories: true,
    price: true,
    brands: true,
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

  // Добавяме функция за зареждане на категорийно-специфични филтри
  const loadCategorySpecificFilters = useCallback(async () => {
    if (!categoryPath) return

    try {
      // Based on the category path, load specific filters
      console.log(`Loading category-specific filters for: ${categoryPath}`)

      // FISHING EQUIPMENT (Риболов)
      if (categoryPath.includes("Риболов")) {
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
          "Корк дръжка",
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
        categoryPath.includes("Електроника") ||
        categoryPath.includes("Компютри") ||
        categoryPath.includes("Лаптопи")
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
      else if (categoryPath.includes("Смартфони") || categoryPath.includes("Телефони")) {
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
          "Gorilla Glass Victus",
        ])
      }

      // CLOTHING (Облекло)
      else if (categoryPath.includes("Облекло") || categoryPath.includes("Дрехи") || categoryPath.includes("Мода")) {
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
        setCategorySizes([
          "XS",
          "S",
          "M",
          "L",
          "XL",
          "XXL",
          "XXXL",
          "36",
          "38",
          "40",
          "42",
          "44",
          "46",
          "48",
          "50",
          "52",
        ])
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

      // FOOD (Храни)
      else if (
        categoryPath.includes("Храни") ||
        categoryPath.includes("Хранителни") ||
        categoryPath.includes("Напитки")
      ) {
        setCategoryAttributes([
          {
            name: "Тип",
            values: [
              "Био",
              "Веган",
              "Вегетариански",
              "Безглутенови",
              "Без лактоза",
              "Кето",
              "Нискокалорични",
              "Диетични",
              "Протеинови",
              "Детски",
            ],
          },
          { name: "Произход", values: ["България", "ЕС", "Внос", "Локален производител", "Фермерски"] },
          {
            name: "Категория",
            values: [
              "Месни",
              "Млечни",
              "Зърнени",
              "Плодове",
              "Зеленчуци",
              "Сладкарски",
              "Консерви",
              "Замразени",
              "Подправки",
              "Снаксове",
              "Алкохолни",
              "Безалкохолни",
            ],
          },
        ])
        setCategoryFeatures([
          "Био сертификат",
          "Без ГМО",
          "Без консерванти",
          "Без захар",
          "Без глутен",
          "Без лактоза",
          "Без палмово масло",
          "Суров",
          "Печен",
          "Пушен",
          "Ферментирал",
          "Домашно приготвен",
        ])
        setCategoryWeights(["100г", "250г", "500г", "1кг", "2кг", "5кг", "10кг", "25кг", "50кг"])
        setCategoryMaterials([
          "Прясно",
          "Консервирано",
          "Замразено",
          "Сушено",
          "Опушено",
          "Мариновано",
          "Пастьоризирано",
          "Ферментирало",
          "Пресовано",
          "Рафинирано",
        ])
      }

      // SPORTS & FITNESS (Спорт и фитнес)
      else if (categoryPath.includes("Спорт") || categoryPath.includes("Фитнес") || categoryPath.includes("Туризъм")) {
        setCategoryAttributes([
          {
            name: "Спорт",
            values: [
              "Футбол",
              "Баскетбол",
              "Волейбол",
              "Тенис",
              "Голф",
              "Плуване",
              "Бягане",
              "Колоездене",
              "Зимни спортове",
              "Йога",
              "Фитнес",
              "Бокс",
              "Бойни изкуства",
              "Танци",
              "Туризъм",
            ],
          },
          { name: "Ниво", values: ["Начинаещо", "Средно", "Напреднало", "Професионално", "Детско"] },
          {
            name: "Употреба",
            values: ["На открито", "На закрито", "Всякаква среда", "Вода", "Сняг", "Пясък", "Пътеки", "Зала"],
          },
        ])
        setCategoryFeatures([
          "Лек",
          "Водоустойчив",
          "Издръжлив",
          "Ергономичен",
          "Антибактериален",
          "UV защита",
          "Термоизолация",
          "Дишащ",
          "С амортисьори",
          "Регулируем",
          "Многофункционален",
        ])
        setCategoryMaterials([
          "Полиестер",
          "Неопрен",
          "Памук",
          "Ликра",
          "Карбон",
          "Алуминий",
          "Титан",
          "Гума",
          "EVA пяна",
          "Силикон",
          "Кожа",
          "Мембрана",
        ])
        setCategorySizes(["XS", "S", "M", "L", "XL", "XXL", "За деца", "За възрастни", "Универсален"])
        setCategoryWeights(["До 100г", "100-500г", "500г-1кг", "1-5кг", "5-10кг", "10-20кг", "Над 20кг"])
      }

      // FURNITURE (Мебели)
      else if (categoryPath.includes("Мебели") || categoryPath.includes("Обзавеждане")) {
        setCategoryAttributes([
          {
            name: "Помещение",
            values: [
              "Всекидневна",
              "Спалня",
              "Кухня",
              "Трапезария",
              "Офис",
              "Детска стая",
              "Баня",
              "Градина",
              "Тераса",
            ],
          },
          {
            name: "Тип",
            values: [
              "Маси",
              "Столове",
              "Дивани",
              "Легла",
              "Шкафове",
              "Гардероби",
              "Етажерки",
              "Бюра",
              "Комоди",
              "Витрини",
              "Секции",
            ],
          },
          {
            name: "Стил",
            values: [
              "Модерен",
              "Класически",
              "Минималистичен",
              "Рустик",
              "Индустриален",
              "Скандинавски",
              "Ретро",
              "Винтидж",
              "Луксозен",
              "Бохо",
            ],
          },
        ])
        setCategoryMaterials([
          "Масивно дърво",
          "ПДЧ",
          "МДФ",
          "Метал",
          "Стъкло",
          "Пластмаса",
          "Кожа",
          "Еко кожа",
          "Текстил",
          "Ратан",
          "Бамбук",
          "Мрамор",
          "Гранит",
        ])
        setCategoryColors([
          "Бял",
          "Черен",
          "Сив",
          "Кафяв",
          "Бежов",
          "Син",
          "Зелен",
          "Червен",
          "Оранжев",
          "Жълт",
          "Цвят дърво",
          "Многоцветен",
        ])
        setCategoryFeatures([
          "Разглобяем",
          "С чекмеджета",
          "С рафтове",
          "С вградено осветление",
          "Регулируем",
          "Мултифункционален",
          "Разтегателен",
          "Сгъваем",
          "Въртящ се",
          "Повдигащ се механизъм",
          "На колелца",
        ])
      }

      // BEAUTY & COSMETICS (Козметика)
      else if (
        categoryPath.includes("Козметика") ||
        categoryPath.includes("Грижа") ||
        categoryPath.includes("Красота")
      ) {
        setCategoryAttributes([
          {
            name: "Тип продукт",
            values: [
              "Грим",
              "Грижа за кожа",
              "Грижа за коса",
              "Грижа за тяло",
              "Парфюми",
              "Маникюр",
              "Сапуни",
              "Слънцезащита",
              "Мъжка козметика",
              "Детска козметика",
            ],
          },
          {
            name: "Тип кожа",
            values: ["Нормална", "Суха", "Мазна", "Комбинирана", "Чувствителна", "Зряла", "Проблемна", "Акнеична"],
          },
          {
            name: "Тип коса",
            values: [
              "Нормална",
              "Суха",
              "Мазна",
              "Боядисана",
              "Увредена",
              "Чуплива",
              "Къдрава",
              "Права",
              "Тънка",
              "Гъста",
            ],
          },
        ])
        setCategoryFeatures([
          "Хипоалергенен",
          "Без парабени",
          "Без сулфати",
          "Веган",
          "Крuelty-free",
          "Органичен",
          "Без аромат",
          "Дерматологично тестван",
          "За чувствителна кожа",
          "Водоустойчив",
          "Слънцезащитен фактор",
          "С UV защита",
        ])
        setCategoryColors([
          "Прозрачен",
          "Бежов",
          "Розов",
          "Червен",
          "Кафяв",
          "Черен",
          "Син",
          "Зелен",
          "Лилав",
          "Оранжев",
          "Златен",
          "Сребрист",
          "Многоцветен",
        ])
        setCategoryWeights([
          "10мл",
          "30мл",
          "50мл",
          "100мл",
          "150мл",
          "200мл",
          "250мл",
          "300мл",
          "400мл",
          "500мл",
          "1000мл",
        ])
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
    if (isOpen) {
      loadCategorySpecificFilters()
    }
  }, [isOpen, loadCategorySpecificFilters])

  // Reset local filters when filters change
  useEffect(() => {
    setLocalFilters(filters)
  }, [filters])

  // Toggle section expansion
  const toggleSection = (section: string) => {
    setExpandedSections((prev) => ({
      ...prev,
      [section]: !prev[section],
    }))
  }

  // Apply filters
  const applyFilters = () => {
    // Only include non-empty filters
    const cleanedFilters = Object.fromEntries(
      Object.entries(localFilters).filter(([_, value]) => {
        if (Array.isArray(value)) return value.length > 0
        if (typeof value === "boolean") return value
        return value !== undefined && value !== ""
      }),
    )

    setFilters(cleanedFilters)
    onClose()
  }

  // Clear filters
  const clearFilters = () => {
    const emptyFilters = {}
    setLocalFilters(emptyFilters)
    setFilters(emptyFilters)
  }

  // Handle filter change
  const handleFilterChange = (key: string, value: any) => {
    setLocalFilters((prev: any) => ({
      ...prev,
      [key]: value,
    }))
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

  // Filter brands by search term
  const filteredBrands = brands.filter((brand) => brand.manufacturer.toLowerCase().includes(searchTerm.toLowerCase()))

  // Select all visible brands
  const selectAllVisibleBrands = () => {
    setLocalFilters((prev: any) => {
      const currentBrands = prev.brands || []
      const visibleBrandNames = filteredBrands.map((brand) => brand.manufacturer)

      // Add all visible brands that aren't already selected
      const newBrands = [...new Set([...currentBrands, ...visibleBrandNames])]

      return {
        ...prev,
        brands: newBrands,
      }
    })
  }

  // Clear all visible brands
  const clearAllVisibleBrands = () => {
    setLocalFilters((prev: any) => {
      const currentBrands = prev.brands || []
      const visibleBrandNames = filteredBrands.map((brand) => brand.manufacturer)

      // Remove all visible brands from selection
      const newBrands = currentBrands.filter((brand) => !visibleBrandNames.includes(brand))

      return {
        ...prev,
        brands: newBrands,
      }
    })
  }

  // Добавяме функции за работа с новите филтри
  const toggleAttributeValue = (attributeName: string, value: string) => {
    setLocalFilters((prev: any) => {
      const currentAttributes = prev.attributes || {}
      const currentValues = currentAttributes[attributeName] || []

      const updatedValues = currentValues.includes(value)
        ? currentValues.filter((v: string) => v !== value)
        : [...currentValues, value]

      return {
        ...prev,
        attributes: {
          ...currentAttributes,
          [attributeName]: updatedValues,
        },
      }
    })
  }

  const toggleFeature = (feature: string) => {
    setLocalFilters((prev: any) => {
      const currentFeatures = prev.features || []
      const updatedFeatures = currentFeatures.includes(feature)
        ? currentFeatures.filter((f: string) => f !== feature)
        : [...currentFeatures, feature]

      return {
        ...prev,
        features: updatedFeatures,
      }
    })
  }

  const toggleMaterial = (material: string) => {
    setLocalFilters((prev: any) => {
      const currentMaterials = prev.materials || []
      const updatedMaterials = currentMaterials.includes(material)
        ? currentMaterials.filter((m: string) => m !== material)
        : [...currentMaterials, material]

      return {
        ...prev,
        materials: updatedMaterials,
      }
    })
  }

  const toggleSize = (size: string) => {
    setLocalFilters((prev: any) => {
      const currentSizes = prev.sizes || []
      const updatedSizes = currentSizes.includes(size)
        ? currentSizes.filter((s: string) => s !== size)
        : [...currentSizes, size]

      return {
        ...prev,
        sizes: updatedSizes,
      }
    })
  }

  const toggleColor = (color: string) => {
    setLocalFilters((prev: any) => {
      const currentColors = prev.colors || []
      const updatedColors = currentColors.includes(color)
        ? currentColors.filter((c: string) => c !== color)
        : [...currentColors, color]

      return {
        ...prev,
        colors: updatedColors,
      }
    })
  }

  const toggleWeight = (weight: string) => {
    setLocalFilters((prev: any) => {
      const currentWeights = prev.weights || []
      const updatedWeights = currentWeights.includes(weight)
        ? currentWeights.filter((w: string) => w !== weight)
        : [...currentWeights, weight]

      return {
        ...prev,
        weights: updatedWeights,
      }
    })
  }

  const toggleLength = (length: string) => {
    setLocalFilters((prev: any) => {
      const currentLengths = prev.lengths || []
      const updatedLengths = currentLengths.includes(length)
        ? currentLengths.filter((l: string) => l !== length)
        : [...currentLengths, length]

      return {
        ...prev,
        lengths: updatedLengths,
      }
    })
  }

  const togglePowerRating = (rating: string) => {
    setLocalFilters((prev: any) => {
      const currentRatings = prev.powerRatings || []
      const updatedRatings = currentRatings.includes(rating)
        ? currentRatings.filter((r: string) => r !== rating)
        : [...currentRatings, rating]

      return {
        ...prev,
        powerRatings: updatedRatings,
      }
    })
  }

  const toggleTechnology = (tech: string) => {
    setLocalFilters((prev: any) => {
      const currentTechs = prev.technologies || []
      const updatedTechs = currentTechs.includes(tech)
        ? currentTechs.filter((t: string) => t !== tech)
        : [...currentTechs, tech]

      return {
        ...prev,
        technologies: updatedTechs,
      }
    })
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-end">
      <div className="bg-white w-full max-w-md h-full overflow-y-auto rounded-l-xl shadow-xl">
        <div className="p-4 border-b flex justify-between items-center sticky top-0 bg-white z-10">
          <h2 className="text-xl font-bold">Филтри</h2>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-full bg-gray-100 text-gray-600 hover:bg-gray-200"
          >
            <X size={18} />
          </button>
        </div>

        {loading ? (
          <div className="p-8 text-center">
            <div className="w-10 h-10 border-2 border-t-green-600 border-gray-200 rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-gray-600">Зареждане на филтрите...</p>
          </div>
        ) : (
          <div className="p-4">
            {/* Подкатегории */}
            {subcategories.length > 0 && (
              <div className="mb-6 border-b pb-4">
                <button
                  className="w-full flex justify-between items-center font-medium mb-3"
                  onClick={() => toggleSection("subcategories")}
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
                    <span>Категория</span>
                  </div>
                  {expandedSections.subcategories ? (
                    <ChevronUp size={18} className="text-gray-500" />
                  ) : (
                    <ChevronDown size={18} className="text-gray-500" />
                  )}
                </button>

                {expandedSections.subcategories && (
                  <div className="space-y-2 mt-3 pl-11">
                    {subcategories.map((subcategory, index) => (
                      <label key={index} className="flex items-center py-2 hover:bg-gray-50 px-2 rounded-md">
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
            )}

            {/* Цена */}
            <div className="mb-6 border-b pb-4">
              <button
                className="w-full flex justify-between items-center font-medium mb-3"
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
                  <ChevronUp size={18} className="text-gray-500" />
                ) : (
                  <ChevronDown size={18} className="text-gray-500" />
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
                          handleFilterChange("minPrice", e.target.value ? Number(e.target.value) : undefined)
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
                          handleFilterChange("maxPrice", e.target.value ? Number(e.target.value) : undefined)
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
                        width: `${(((localFilters.maxPrice || priceRange.max) - (localFilters.minPrice || priceRange.min)) / (priceRange.max - priceRange.min)) * 100}%`,
                        marginLeft: `${(((localFilters.minPrice || priceRange.min) - priceRange.min) / (priceRange.max - priceRange.min)) * 100}%`,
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

            {/* Марки */}
            {brands.length > 0 && (
              <div className="mb-6 border-b pb-4">
                <button
                  className="w-full flex justify-between items-center font-medium mb-3"
                  onClick={() => toggleSection("brands")}
                >
                  <div className="flex items-center">
                    <div className="w-8 h-8 rounded-full bg-green-100 text-green-600 flex items-center justify-center mr-3">
                      <Tag size={16} />
                    </div>
                    <span>Бренд</span>
                  </div>
                  {expandedSections.brands ? (
                    <ChevronUp size={18} className="text-gray-500" />
                  ) : (
                    <ChevronDown size={18} className="text-gray-500" />
                  )}
                </button>

                {expandedSections.brands && (
                  <>
                    <div className="relative mb-3 pl-11">
                      <input
                        type="text"
                        placeholder="Търсене на марка..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="border rounded-lg p-2 pl-8 w-full text-sm focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none"
                      />
                      <Search
                        size={16}
                        className="absolute left-[3.25rem] top-1/2 transform -translate-y-1/2 text-gray-400"
                      />
                    </div>

                    {filteredBrands.length > 0 && (
                      <div className="flex justify-between mb-3 text-xs pl-11">
                        <button
                          onClick={selectAllVisibleBrands}
                          className="text-green-600 hover:text-green-800 font-medium"
                        >
                          Избери всички
                        </button>
                        <button onClick={clearAllVisibleBrands} className="text-red-600 hover:text-red-800 font-medium">
                          Изчисти всички
                        </button>
                      </div>
                    )}

                    <div className="max-h-48 overflow-y-auto space-y-1 pl-11 pr-2 scrollbar-thin">
                      {filteredBrands.length > 0 ? (
                        filteredBrands.map((brand, index) => (
                          <label key={index} className="flex items-center py-2 hover:bg-gray-50 px-2 rounded-md">
                            <input
                              type="checkbox"
                              checked={(localFilters.brands || []).includes(brand.manufacturer)}
                              onChange={() => toggleBrand(brand.manufacturer)}
                              className="mr-3 h-4 w-4 rounded border-gray-300 text-green-600 focus:ring-green-500"
                            />
                            <span className="text-sm">{brand.manufacturer}</span>
                          </label>
                        ))
                      ) : (
                        <p className="text-sm text-gray-500 text-center py-4">Марки не са намерени</p>
                      )}
                    </div>
                  </>
                )}
              </div>
            )}

            {/* Наличност и доставка */}
            <div className="mb-6 border-b pb-4">
              <button
                className="w-full flex justify-between items-center font-medium mb-3"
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
                  <span>Срок на доставка</span>
                </div>
                {expandedSections.availability ? (
                  <ChevronUp size={18} className="text-gray-500" />
                ) : (
                  <ChevronDown size={18} className="text-gray-500" />
                )}
              </button>

              {expandedSections.availability && (
                <div className="space-y-3 mt-3 pl-11">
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

            {/* НОВИ КАТЕГОРИЙНО-СПЕЦИФИЧНИ ФИЛТРИ */}

            {/* Атрибути */}
            {categoryAttributes.length > 0 && (
              <div className="mb-6 border-b pb-4">
                <button
                  className="w-full flex justify-between items-center font-medium mb-3"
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
                    <ChevronUp size={18} className="text-gray-500" />
                  ) : (
                    <ChevronDown size={18} className="text-gray-500" />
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
                                onChange={() => toggleAttributeValue(attribute.name, value)}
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
              <div className="mb-6 border-b pb-4">
                <button
                  className="w-full flex justify-between items-center font-medium mb-3"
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
                    <ChevronUp size={18} className="text-gray-500" />
                  ) : (
                    <ChevronDown size={18} className="text-gray-500" />
                  )}
                </button>

                {expandedSections.features && (
                  <div className="space-y-1 mt-3 pl-11">
                    {categoryFeatures.map((feature, index) => (
                      <label key={index} className="flex items-center py-2 hover:bg-gray-50 px-2 rounded-md">
                        <input
                          type="checkbox"
                          checked={(localFilters.features || []).includes(feature)}
                          onChange={() => toggleFeature(feature)}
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
              <div className="mb-6 border-b pb-4">
                <button
                  className="w-full flex justify-between items-center font-medium mb-3"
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
                    <ChevronUp size={18} className="text-gray-500" />
                  ) : (
                    <ChevronDown size={18} className="text-gray-500" />
                  )}
                </button>

                {expandedSections.materials && (
                  <div className="space-y-1 mt-3 pl-11">
                    {categoryMaterials.map((material, index) => (
                      <label key={index} className="flex items-center py-2 hover:bg-gray-50 px-2 rounded-md">
                        <input
                          type="checkbox"
                          checked={(localFilters.materials || []).includes(material)}
                          onChange={() => toggleMaterial(material)}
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
              <div className="mb-6 border-b pb-4">
                <button
                  className="w-full flex justify-between items-center font-medium mb-3"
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
                    <ChevronUp size={18} className="text-gray-500" />
                  ) : (
                    <ChevronDown size={18} className="text-gray-500" />
                  )}
                </button>

                {expandedSections.sizes && (
                  <div className="mt-3 pl-11">
                    <div className="flex flex-wrap gap-2">
                      {categorySizes.map((size, index) => (
                        <button
                          key={index}
                          onClick={() => toggleSize(size)}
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
              <div className="mb-6 border-b pb-4">
                <button
                  className="w-full flex justify-between items-center font-medium mb-3"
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
                    <ChevronUp size={18} className="text-gray-500" />
                  ) : (
                    <ChevronDown size={18} className="text-gray-500" />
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
                            onClick={() => toggleColor(color)}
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
              <div className="mb-6 border-b pb-4">
                <button
                  className="w-full flex justify-between items-center font-medium mb-3"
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
                    <ChevronUp size={18} className="text-gray-500" />
                  ) : (
                    <ChevronDown size={18} className="text-gray-500" />
                  )}
                </button>

                {expandedSections.weights && (
                  <div className="space-y-1 mt-3 pl-11">
                    {categoryWeights.map((weight, index) => (
                      <label key={index} className="flex items-center py-2 hover:bg-gray-50 px-2 rounded-md">
                        <input
                          type="checkbox"
                          checked={(localFilters.weights || []).includes(weight)}
                          onChange={() => toggleWeight(weight)}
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
              <div className="mb-6 border-b pb-4">
                <button
                  className="w-full flex justify-between items-center font-medium mb-3"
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
                    <ChevronUp size={18} className="text-gray-500" />
                  ) : (
                    <ChevronDown size={18} className="text-gray-500" />
                  )}
                </button>

                {expandedSections.powerRatings && (
                  <div className="mt-3 pl-11">
                    <div className="flex flex-wrap gap-2">
                      {categoryPowerRatings.map((rating, index) => (
                        <button
                          key={index}
                          onClick={() => togglePowerRating(rating)}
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
              <div className="mb-6 border-b pb-4">
                <button
                  className="w-full flex justify-between items-center font-medium mb-3"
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
                    <ChevronUp size={18} className="text-gray-500" />
                  ) : (
                    <ChevronDown size={18} className="text-gray-500" />
                  )}
                </button>

                {expandedSections.lengths && (
                  <div className="space-y-1 mt-3 pl-11">
                    {categoryLengths.map((length, index) => (
                      <label key={index} className="flex items-center py-2 hover:bg-gray-50 px-2 rounded-md">
                        <input
                          type="checkbox"
                          checked={(localFilters.lengths || []).includes(length)}
                          onChange={() => toggleLength(length)}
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
              <div className="mb-6 border-b pb-4">
                <button
                  className="w-full flex justify-between items-center font-medium mb-3"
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
                    <ChevronUp size={18} className="text-gray-500" />
                  ) : (
                    <ChevronDown size={18} className="text-gray-500" />
                  )}
                </button>

                {expandedSections.technologies && (
                  <div className="space-y-1 mt-3 pl-11">
                    {categoryTechnologies.map((tech, index) => (
                      <label key={index} className="flex items-center py-2 hover:bg-gray-50 px-2 rounded-md">
                        <input
                          type="checkbox"
                          checked={(localFilters.technologies || []).includes(tech)}
                          onChange={() => toggleTechnology(tech)}
                          className="mr-3 h-4 w-4 rounded border-gray-300 text-green-600 focus:ring-green-500"
                        />
                        <span className="text-sm">{tech}</span>
                      </label>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Бутони за действие */}
            <div className="flex gap-3 mt-6 sticky bottom-0 bg-white pt-2 pb-4">
              <button
                onClick={clearFilters}
                className="flex-1 py-3 px-4 border border-gray-300 rounded-lg text-gray-700 text-sm font-medium hover:bg-gray-50 transition-colors"
              >
                Изчисти всички
              </button>
              <button
                onClick={applyFilters}
                className="flex-1 py-3 px-4 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-lg text-sm font-medium shadow-md hover:shadow-lg transition-shadow"
              >
                Покажи {productCount} продукта
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
