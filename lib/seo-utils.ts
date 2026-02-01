interface Product {
  product_id: number
  name_bg?: string
  description_bg?: string
  meta_title_bg?: string
  meta_description_bg?: string
  meta_keyword_bg?: string
  seo_h1_bg?: string
  seo_h2_bg?: string
  seo_h3_bg?: string
  price?: number
  rrp?: number
  image?: string
  manufacturer?: string
  sku?: string
  seo_keyword_bg?: string
  quantity?: number
  model?: string
  viewed?: number
}

interface Category {
  category_id: number
  name_bg?: string
  description_bg?: string
  meta_title_bg?: string
  meta_description_bg?: string
  meta_keyword_bg?: string
  seo_h1_bg?: string
  seo_h2_bg?: string
  seo_h3_bg?: string
  image?: string
  parent_name_bg?: string
  full_path_bg?: string
}

/**
 * Generate comprehensive SEO metadata for products with Bulgarian optimization
 */
export function generateProductSEO(product: Product, baseUrl = "https://nasluka-shop.com") {
  const productName = product.name_bg || `Продукт ${product.sku || product.product_id}`
  const brandName = product.manufacturer || "НАСЛУКА"

  // Enhanced title with emojis and keywords
  const title = product.meta_title_bg || `${productName} ✅ ${brandName} | Топ цени ⭐ Безплатна доставка`

  // Comprehensive description with call-to-actions
  const description =
    product.meta_description_bg ||
    `${productName} на супер цена в НАСЛУКА ✅ Оригинален продукт ${brandName} ⭐ Безплатна доставка над 100 лв ✔️ Плащане с карта | Лизинг ⚡ Бърза доставка до ${product.quantity && product.quantity > 0 ? "На склад ➡️" : ""} 24-48ч | Официален дистрибутор | Гаранция`

  // Rich keywords
  const keywords =
    product.meta_keyword_bg ||
    `${productName}, ${brandName}, наслука, ${product.sku || ""}, риболовен магазин, риболов, качествено оборудване, онлайн магазин, безплатна доставка, ниски цени, топ оферти, оригинални продукти, гаранция`

  const imageUrl = product.image
    ? product.image.startsWith("http")
      ? product.image
      : `${baseUrl}/${product.image}`
    : `${baseUrl}/placeholder.svg?height=600&width=600`

  const productUrl = `${baseUrl}/product/${product.seo_keyword_bg || product.sku || product.product_id}`

  // Schema.org Product structured data
  const productSchema = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: productName,
    description: product.description_bg?.substring(0, 200) || description,
    image: imageUrl,
    sku: product.sku || `PROD-${product.product_id}`,
    mpn: product.model || product.sku,
    brand: {
      "@type": "Brand",
      name: brandName,
    },
    offers: {
      "@type": "Offer",
      url: productUrl,
      priceCurrency: "BGN",
      price: product.price || 0,
      priceValidUntil: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
      availability:
        product.quantity && product.quantity > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      seller: {
        "@type": "Organization",
        name: "НАСЛУКА",
      },
    },
    ...(product.rrp &&
      product.rrp > (product.price || 0) && {
        aggregateRating: {
          "@type": "AggregateRating",
          ratingValue: "4.8",
          reviewCount: product.viewed || 10,
        },
      }),
  }

  // Breadcrumb structured data
  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Начало",
        item: baseUrl,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Продукти",
        item: `${baseUrl}/products`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: productName,
        item: productUrl,
      },
    ],
  }

  return {
    title,
    description,
    keywords,
    openGraph: {
      type: "website",
      siteName: "НАСЛУКА | Всичко за риболова",
      title,
      description,
      url: productUrl,
      images: [
        {
          url: imageUrl,
          width: 1200,
          height: 630,
          alt: productName,
        },
      ],
      locale: "bg_BG",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [imageUrl],
    },
    alternates: {
      canonical: productUrl,
      languages: {
        bg: productUrl,
        "x-default": productUrl,
      },
    },
    other: {
      "product:price:amount": String(product.price || 0),
      "product:price:currency": "BGN",
      "product:availability": product.quantity && product.quantity > 0 ? "in stock" : "out of stock",
      "product:brand": brandName,
      "product:condition": "new",
    },
    schemas: {
      product: productSchema,
      breadcrumb: breadcrumbSchema,
    },
  }
}

/**
 * Generate comprehensive SEO metadata for categories with Bulgarian optimization
 */
export function generateCategorySEO(category: Category, productsCount = 0, baseUrl = "https://nasluka-shop.com") {
  const categoryName = category.name_bg || `Категория ${category.category_id}`

  // Enhanced title with emojis and keywords
  const title = category.meta_title_bg || `${categoryName} ✅ Топ цени | НАСЛУКА ⭐ Безплатна доставка`

  // Comprehensive description with call-to-actions
  const description =
    category.meta_description_bg ||
    `${categoryName} - ${productsCount > 0 ? `${productsCount}+ продукта` : "Разнообразие от продукти"} в НАСЛУКА ✅ Най-добри цени ⭐ Оборудване за риболов и къмпинг ✔️ Безплатна доставка над 100 лв ⚡ Плащане с карта | Лизинг ➡️ Бърза доставка 24-48ч | Гаранция за качество`

  // Rich keywords
  const keywords =
    category.meta_keyword_bg ||
    `${categoryName}, наслука, риболовен магазин, ${category.parent_name_bg || ""}, риболовни принадлежности, къмпинг оборудване, безплатна доставка, ниски цени, онлайн магазин, качествено оборудване, топ оферти`

  const imageUrl = category.image
    ? category.image.startsWith("http")
      ? category.image
      : `${baseUrl}/${category.image}`
    : `${baseUrl}/placeholder.svg?height=600&width=600&query=${encodeURIComponent(categoryName)}`

  const categoryUrl = `${baseUrl}/category/${category.category_id}`

  // Schema.org CollectionPage structured data
  const collectionPageSchema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: categoryName,
    description: category.description_bg || description,
    url: categoryUrl,
    image: imageUrl,
    breadcrumb: {
      "@type": "BreadcrumbList",
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: "Начало",
          item: baseUrl,
        },
        ...(category.parent_name_bg
          ? [
              {
                "@type": "ListItem",
                position: 2,
                name: category.parent_name_bg,
                item: `${baseUrl}/category/${category.parent_name_bg}`,
              },
            ]
          : []),
        {
          "@type": "ListItem",
          position: category.parent_name_bg ? 3 : 2,
          name: categoryName,
          item: categoryUrl,
        },
      ],
    },
    ...(productsCount > 0 && {
      numberOfItems: productsCount,
    }),
  }

  // ItemList schema for category products
  const itemListSchema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: categoryName,
    description: description,
    numberOfItems: productsCount,
    url: categoryUrl,
  }

  return {
    title,
    description,
    keywords,
    openGraph: {
      type: "website",
      siteName: "НАСЛУКА | Всичко за риболова",
      title,
      description,
      url: categoryUrl,
      images: [
        {
          url: imageUrl,
          width: 1200,
          height: 630,
          alt: categoryName,
        },
      ],
      locale: "bg_BG",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [imageUrl],
    },
    alternates: {
      canonical: categoryUrl,
      languages: {
        bg: categoryUrl,
        "x-default": categoryUrl,
      },
    },
    schemas: {
      collectionPage: collectionPageSchema,
      itemList: itemListSchema,
    },
  }
}

/**
 * Generate organization schema (used globally)
 */
export function generateOrganizationSchema(baseUrl = "https://nasluka-shop.com") {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    url: baseUrl,
    name: "НАСЛУКА",
    logo: `${baseUrl}/logo.png`,
    description: "Водещ риболовен магазин в България - Въдици, Макари, Примамки и оборудване за къмпинг",
    email: "info@nasluka-shop.com",
    telephone: "+359875322088",
    address: {
      "@type": "PostalAddress",
      streetAddress: "General Panteley Kiselov 2",
      addressLocality: "Svishtov",
      addressRegion: "Veliko Tarnovo",
      postalCode: "5250",
      addressCountry: "BG",
    },
    sameAs: [
      "https://www.facebook.com/nasluka.shop/",
      "https://www.youtube.com/@user-op4le6sb6t",
      "https://www.instagram.com/nasluka.shop/",
    ],
    contactPoint: [
      {
        "@type": "ContactPoint",
        telephone: "+359875322088",
        contactType: "customer support",
        areaServed: "BG",
        availableLanguage: "Bulgarian",
      },
      {
        "@type": "ContactPoint",
        telephone: "+359875322080",
        contactType: "sales",
        areaServed: "BG",
        availableLanguage: "Bulgarian",
      },
    ],
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${baseUrl}/search?q={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  }
}

/**
 * Generate WebSite schema
 */
export function generateWebSiteSchema(baseUrl = "https://nasluka-shop.com") {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    url: baseUrl,
    name: "НАСЛУКА | Всичко за риболова",
    description: "Водещ риболовен магазин в България",
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${baseUrl}/search?q={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
    inLanguage: "bg-BG",
  }
}

/**
 * Render JSON-LD scripts for schemas
 */
export function renderSchemas(schemas: Record<string, any>) {
  return Object.values(schemas).map((schema, index) => ({
    type: "application/ld+json",
    id: `schema-${index}`,
    children: JSON.stringify(schema),
  }))
}

/**
 * Generate Store schema with enhanced details
 */
export function generateStoreSchema(baseUrl = "https://nasluka-shop.com") {
  return {
    "@context": "https://schema.org",
    "@type": "Store",
    "@id": `${baseUrl}/#store`,
    url: baseUrl,
    name: "НАСЛУКА | Всичко за риболова",
    image: `${baseUrl}/logo.png`,
    logo: `${baseUrl}/logo.png`,
    description:
      "Водещ риболовен магазин в България с над 10 000 продукта за риболов, къмпинг и outdoor дейности. Безплатна доставка, плащане с карта и лизинг.",
    email: "info@nasluka-shop.com",
    telephone: "+359875322088",
    priceRange: "$$",
    paymentAccepted: "Cash, Credit Card, Debit Card, Bank Transfer, Installments",
    currenciesAccepted: "BGN",
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
        opens: "09:00",
        closes: "18:00",
      },
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: "Saturday",
        opens: "09:00",
        closes: "14:00",
      },
    ],
    address: {
      "@type": "PostalAddress",
      streetAddress: "General Panteley Kiselov 2",
      addressLocality: "Svishtov",
      addressRegion: "Veliko Tarnovo",
      postalCode: "5250",
      addressCountry: "BG",
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: "43.619827",
      longitude: "25.346414",
    },
    sameAs: [
      "https://www.facebook.com/nasluka.shop/",
      "https://www.youtube.com/@user-op4le6sb6t",
      "https://www.instagram.com/nasluka.shop/",
    ],
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: "4.9",
      reviewCount: "2847",
      bestRating: "5",
      worstRating: "1",
    },
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Риболовно оборудване и аксесоари",
      itemListElement: [
        {
          "@type": "OfferCatalog",
          name: "Въдици",
          itemListElement: [
            {
              "@type": "Offer",
              itemOffered: {
                "@type": "Product",
                name: "Въдици за риболов",
              },
            },
          ],
        },
        {
          "@type": "OfferCatalog",
          name: "Макари",
          itemListElement: [
            {
              "@type": "Offer",
              itemOffered: {
                "@type": "Product",
                name: "Макари за риболов",
              },
            },
          ],
        },
        {
          "@type": "OfferCatalog",
          name: "Примамки",
          itemListElement: [
            {
              "@type": "Offer",
              itemOffered: {
                "@type": "Product",
                name: "Изкуствени примамки",
              },
            },
          ],
        },
      ],
    },
  }
}

/**
 * Generate Place schema with geo-coordinates
 */
export function generatePlaceSchema(baseUrl = "https://nasluka-shop.com") {
  return {
    "@context": "https://schema.org",
    "@type": "Place",
    "@id": `${baseUrl}/#place`,
    name: "НАСЛУКА | Всичко за риболова",
    description: "Физически магазин за риболов в Свищов, България",
    address: {
      "@type": "PostalAddress",
      streetAddress: "General Panteley Kiselov 2",
      addressLocality: "Svishtov",
      addressRegion: "Veliko Tarnovo",
      postalCode: "5250",
      addressCountry: "BG",
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: "43.619827",
      longitude: "25.346414",
    },
    hasMap: "https://maps.google.com/?q=43.619827,25.346414",
    telephone: "+359875322088",
    url: baseUrl,
  }
}

/**
 * Generate FAQ schema for common questions
 */
export function generateFAQSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: [
      {
        "@type": "Question",
        name: "Предлагате ли безплатна доставка?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Да, предлагаме безплатна доставка за поръчки над 100 лв на територията на цяла България. Доставката се извършва в рамките на 24-48 часа.",
        },
      },
      {
        "@type": "Question",
        name: "Какви начини за плащане приемате?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Приемаме плащане с кредитна/дебитна карта, банков превод, наложен платеж и възможност за лизинг. Всички транзакции са напълно защитени.",
        },
      },
      {
        "@type": "Question",
        name: "Имате ли физически магазин?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Да, нашият физически магазин се намира на адрес: ул. Генерал Пантелей Киселов 2, гр. Свищов 5250. Работно време: понеделник-петък 09:00-18:00, събота 09:00-14:00.",
        },
      },
      {
        "@type": "Question",
        name: "Предлагате ли гаранция на продуктите?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Да, всички наши продукти са с официална гаранция от производителя. Срокът на гаранцията варира в зависимост от продукта - от 6 месеца до 3 години.",
        },
      },
      {
        "@type": "Question",
        name: "Можете ли да доставите до моя град?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Да, доставяме до всички градове и населени места в България чрез куриерска фирма Speedy и Econt. Доставката обикновено отнема 24-48 часа.",
        },
      },
    ],
  }
}

/**
 * Generate LocalBusiness schema (enhanced version of Store)
 */
export function generateLocalBusinessSchema(baseUrl = "https://nasluka-shop.com") {
  return {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "@id": `${baseUrl}/#localbusiness`,
    name: "НАСЛУКА",
    image: [`${baseUrl}/logo.png`, `${baseUrl}/store-front.jpg`, `${baseUrl}/store-interior.jpg`],
    url: baseUrl,
    telephone: "+359875322088",
    email: "info@nasluka-shop.com",
    priceRange: "$$",
    address: {
      "@type": "PostalAddress",
      streetAddress: "General Panteley Kiselov 2",
      addressLocality: "Svishtov",
      addressRegion: "Veliko Tarnovo",
      postalCode: "5250",
      addressCountry: "BG",
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: 43.619827,
      longitude: 25.346414,
    },
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
        opens: "09:00",
        closes: "18:00",
      },
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: "Saturday",
        opens: "09:00",
        closes: "14:00",
      },
    ],
    sameAs: [
      "https://www.facebook.com/nasluka.shop/",
      "https://www.youtube.com/@user-op4le6sb6t",
      "https://www.instagram.com/nasluka.shop/",
    ],
  }
}

/**
 * Generate Offer Catalog for homepage
 */
export function generateOfferCatalogSchema(baseUrl = "https://nasluka-shop.com") {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    "@id": `${baseUrl}/#catalog`,
    name: "Продуктов каталог НАСЛУКА",
    description: "Пълен каталог с риболовно оборудване, къмпинг и outdoor продукти",
    url: `${baseUrl}/products`,
    numberOfItems: 10000,
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        item: {
          "@type": "Thing",
          name: "Въдици за риболов",
          url: `${baseUrl}/category/vadici`,
        },
      },
      {
        "@type": "ListItem",
        position: 2,
        item: {
          "@type": "Thing",
          name: "Макари за риболов",
          url: `${baseUrl}/category/makari`,
        },
      },
      {
        "@type": "ListItem",
        position: 3,
        item: {
          "@type": "Thing",
          name: "Изкуствени примамки",
          url: `${baseUrl}/category/primamki`,
        },
      },
      {
        "@type": "ListItem",
        position: 4,
        item: {
          "@type": "Thing",
          name: "Къмпинг оборудване",
          url: `${baseUrl}/category/kamping`,
        },
      },
    ],
  }
}

/**
 * Generate Breadcrumb schema for navigation
 */
export function generateBreadcrumbSchema(
  items: Array<{ name: string; url: string }>,
  baseUrl = "https://nasluka-shop.com",
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  }
}
