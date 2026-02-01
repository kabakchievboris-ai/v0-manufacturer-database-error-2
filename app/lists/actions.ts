"use server"

import { sql } from "@/lib/db"
import { revalidatePath } from "next/cache"

// Get all lists for a customer
export async function getCustomerLists(customerId: number) {
  try {
    const lists = await sql`
      SELECT l.*, 
        (SELECT COUNT(*) FROM list_items li WHERE li.list_id = l.list_id) as item_count
      FROM lists l
      WHERE l.customer_id = ${customerId}
      ORDER BY l.updated_at DESC
    `
    return { success: true, data: lists }
  } catch (error) {
    console.error("Error fetching customer lists:", error)
    return { success: false, data: [], message: `Error fetching lists: ${error}` }
  }
}

// Get list items with product details
export async function getListItems(listId: number) {
  try {
    const items = await sql`
      SELECT li.*, p.name_bg, p.price, p.image, p.model, p.description_bg, 
        p.manufacturer, p.price_special, p.quantity
      FROM list_items li
      JOIN product p ON li.product_id = p.product_id
      WHERE li.list_id = ${listId}
      ORDER BY li.added_at DESC
    `
    return { success: true, data: items }
  } catch (error) {
    console.error("Error fetching list items:", error)
    return { success: false, data: [], message: `Error fetching list items: ${error}` }
  }
}

// Create a new list
export async function createList(customerId: number, name: string, description = "") {
  try {
    const result = await sql`
      INSERT INTO lists (customer_id, name, description)
      VALUES (${customerId}, ${name}, ${description})
      RETURNING list_id
    `
    revalidatePath("/lists")
    return { success: true, data: result[0] }
  } catch (error) {
    console.error("Error creating list:", error)
    return { success: false, message: `Error creating list: ${error}` }
  }
}

// Update a list
export async function updateList(listId: number, name: string, description = "") {
  try {
    await sql`
      UPDATE lists
      SET name = ${name}, description = ${description}, updated_at = CURRENT_TIMESTAMP
      WHERE list_id = ${listId}
    `
    revalidatePath("/lists")
    return { success: true }
  } catch (error) {
    console.error("Error updating list:", error)
    return { success: false, message: `Error updating list: ${error}` }
  }
}

// Delete a list
export async function deleteList(listId: number) {
  try {
    await sql`
      DELETE FROM lists
      WHERE list_id = ${listId}
    `
    revalidatePath("/lists")
    return { success: true }
  } catch (error) {
    console.error("Error deleting list:", error)
    return { success: false, message: `Error deleting list: ${error}` }
  }
}

// Add item to list
export async function addItemToList(listId: number, productId: number) {
  try {
    await sql`
      INSERT INTO list_items (list_id, product_id)
      VALUES (${listId}, ${productId})
      ON CONFLICT (list_id, product_id) DO NOTHING
    `
    revalidatePath("/lists")
    return { success: true }
  } catch (error) {
    console.error("Error adding item to list:", error)
    return { success: false, message: `Error adding item to list: ${error}` }
  }
}

// Remove item from list
export async function removeItemFromList(listId: number, productId: number) {
  try {
    await sql`
      DELETE FROM list_items
      WHERE list_id = ${listId} AND product_id = ${productId}
    `
    revalidatePath("/lists")
    return { success: true }
  } catch (error) {
    console.error("Error removing item from list:", error)
    return { success: false, message: `Error removing item from list: ${error}` }
  }
}

// Get all favorites for a customer (from wishlist table)
export async function getCustomerFavorites(customerId: number) {
  try {
    const favorites = await sql`
      SELECT w.*, p.name_bg, p.price, p.image, p.model, p.description_bg, 
        p.manufacturer, p.price_special, p.quantity, p.rating, p.reviews
      FROM wishlist w
      JOIN product p ON w.product_id = p.product_id
      WHERE w.customer_id = ${customerId}
      ORDER BY w.created_at DESC
    `
    return { success: true, data: favorites }
  } catch (error) {
    console.error("Error fetching customer favorites:", error)
    return { success: false, data: [], message: `Error fetching favorites: ${error}` }
  }
}

// Add to favorites (wishlist)
export async function addToFavorites(customerId: number, productId: number) {
  try {
    await sql`
      INSERT INTO wishlist (customer_id, product_id)
      VALUES (${customerId}, ${productId})
      ON CONFLICT (customer_id, product_id) DO NOTHING
    `
    revalidatePath("/lists")
    return { success: true }
  } catch (error) {
    console.error("Error adding to favorites:", error)
    return { success: false, message: `Error adding to favorites: ${error}` }
  }
}

// Remove from favorites (wishlist)
export async function removeFromFavorites(customerId: number, productId: number) {
  try {
    await sql`
      DELETE FROM wishlist
      WHERE customer_id = ${customerId} AND product_id = ${productId}
    `
    revalidatePath("/lists")
    return { success: true }
  } catch (error) {
    console.error("Error removing from favorites:", error)
    return { success: false, message: `Error removing from favorites: ${error}` }
  }
}
