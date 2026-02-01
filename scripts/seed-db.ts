import { sql } from "@/lib/db"

export async function seedDatabase() {
  try {
    console.log("Starting database seeding...")

    // Insert sample categories
    const mainCategories = [
      { name: "Тролинг риболов", description: "Всичко за тролинг риболова" },
      { name: "Морски риболов", description: "Всичко за морския риболов" },
      { name: "Риболов на шаран", description: "Всичко за риболова на шаран" },
      { name: "Спининг риболов", description: "Всичко за спининг риболова" },
      { name: "Фидер риболов", description: "Всичко за фидер риболова" },
    ]

    for (const category of mainCategories) {
      await sql`
        INSERT INTO categories (name_bg, description_bg, top)
        VALUES (${category.name}, ${category.description}, TRUE)
        ON CONFLICT (category_id) DO NOTHING
      `
    }
    console.log("Sample categories inserted")

    // Insert sample products with product_category field
    const sampleProducts = [
      {
        model: "TR-001",
        name_bg: "Въдица за тролинг Pro Series",
        description_bg: "Професионална въдица за тролинг риболов",
        price: 199.99,
        image: "/placeholder.svg?height=300&width=300&text=Въдица+за+тролинг",
        quantity: 25,
        status: true,
        sku: "TR-001",
        product_category: "Тролинг риболов|Тролинг риболов>Въдици за тролинг",
      },
      {
        model: "MR-001",
        name_bg: "Морска въдица Saltwater Master",
        description_bg: "Здрава въдица за морски риболов",
        price: 149.99,
        image: "/placeholder.svg?height=300&width=300&text=Морска+въдица",
        quantity: 30,
        status: true,
        sku: "MR-001",
        product_category: "Морски риболов|Морски риболов>Въдици за морски риболов",
      },
      {
        model: "MR-002",
        name_bg: "Морска въдица за тролинг и джигинг",
        description_bg: "Универсална въдица за тролинг и джигинг в морето",
        price: 179.99,
        image: "/placeholder.svg?height=300&width=300&text=Морска+въдица+за+тролинг",
        quantity: 15,
        status: true,
        sku: "MR-002",
        product_category:
          "Морски риболов|Морски риболов>Въдици за морски риболов|Морски риболов>Въдици за морски риболов>Тролинг и Джигинг|Тролинг риболов",
      },
      {
        model: "CP-001",
        name_bg: "Шаранджийска въдица Carp Hunter",
        description_bg: "Специализирана въдица за улов на шаран",
        price: 129.99,
        image: "/placeholder.svg?height=300&width=300&text=Шаранджийска+въдица",
        quantity: 40,
        status: true,
        sku: "CP-001",
        product_category: "Риболов на шаран|Риболов на шаран>Шарански въдици",
      },
      {
        model: "SP-001",
        name_bg: "Спининг въдица Predator",
        description_bg: "Лека и чувствителна въдица за спининг риболов",
        price: 89.99,
        image: "/placeholder.svg?height=300&width=300&text=Спининг+въдица",
        quantity: 35,
        status: true,
        sku: "SP-001",
        product_category: "Спининг риболов|Спининг риболов>Спининг въдици",
      },
      {
        model: "FD-001",
        name_bg: "Фидер въдица Distance Master",
        description_bg: "Въдица за далечни хвърляния при фидер риболов",
        price: 109.99,
        image: "/placeholder.svg?height=300&width=300&text=Фидер+въдица",
        quantity: 20,
        status: true,
        sku: "FD-001",
        product_category: "Фидер риболов|Фидер риболов>Фидер въдици",
      },
    ]

    for (const product of sampleProducts) {
      await sql`
        INSERT INTO product (
          model, name_bg, description_bg, price, image, quantity, status, sku, product_category
        ) VALUES (
          ${product.model}, 
          ${product.name_bg}, 
          ${product.description_bg}, 
          ${product.price}, 
          ${product.image}, 
          ${product.quantity}, 
          ${product.status}, 
          ${product.sku},
          ${product.product_category}
        )
        ON CONFLICT (product_id) DO NOTHING
      `
    }
    console.log("Sample products inserted")

    console.log("Database seeding completed successfully")
    return { success: true, message: "Database seeded successfully" }
  } catch (error) {
    console.error("Error seeding database:", error)
    return { success: false, message: `Error seeding database: ${error}` }
  }
}
