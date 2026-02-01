"use server"

import { revalidatePath } from "next/cache"
import { createOrder, addOrderItems } from "@/lib/db"
import type { CartItem } from "@/context/cart-context"

export async function processCheckout(formData: FormData, cartItems: CartItem[]) {
  try {
    // Extract customer information from form
    const firstName = formData.get("firstName")?.toString() || ""
    const lastName = formData.get("lastName")?.toString() || ""
    const email = formData.get("email")?.toString() || ""
    const phone = formData.get("phone")?.toString() || ""
    const address = formData.get("address")?.toString() || ""
    const city = formData.get("city")?.toString() || ""
    const postalCode = formData.get("postalCode")?.toString() || ""
    const country = formData.get("country")?.toString() || "Bulgaria"
    const paymentMethod = formData.get("paymentMethod")?.toString() || "cash_on_delivery"
    const shippingMethod = formData.get("shippingMethod")?.toString() || "standard"

    // Calculate total amount
    const totalAmount = cartItems.reduce((sum, item) => {
      const itemPrice = typeof item.price === "string" ? Number.parseFloat(item.price) : item.price
      return sum + itemPrice * item.quantity
    }, 0)

    // Add shipping cost if total is less than 100
    const shippingCost = totalAmount > 100 ? 0 : 10
    const finalTotal = totalAmount + shippingCost

    // Format shipping address
    const shippingAddress = `${firstName} ${lastName}, ${address}, ${city}, ${postalCode}, ${country}, ${phone}`

    // Create order
    const { data: orderData, error: orderError } = await createOrder({
      customer_name: `${firstName} ${lastName}`,
      customer_email: email,
      customer_phone: phone,
      shipping_address: shippingAddress,
      payment_method: paymentMethod,
      shipping_method: shippingMethod,
      total_amount: finalTotal,
    })

    if (orderError || !orderData) {
      console.error("Error creating order:", orderError)
      return { success: false, message: "Failed to create order", error: orderError }
    }

    // Add order items
    const orderItems = cartItems.map((item) => ({
      product_id: item.id,
      product_name: item.name,
      sku: item.sku || `SKU-${item.id}`,
      quantity: item.quantity,
      price: typeof item.price === "string" ? Number.parseFloat(item.price) : item.price,
      total: (typeof item.price === "string" ? Number.parseFloat(item.price) : item.price) * item.quantity,
    }))

    const { error: itemsError } = await addOrderItems(orderData.order_id, orderItems)

    if (itemsError) {
      console.error("Error adding order items:", itemsError)
      return { success: false, message: "Failed to add order items", error: itemsError }
    }

    revalidatePath("/checkout")
    revalidatePath("/order-confirmation")

    return {
      success: true,
      message: "Order placed successfully",
      orderId: orderData.order_id,
    }
  } catch (error) {
    console.error("Error processing checkout:", error)
    return { success: false, message: "An unexpected error occurred", error }
  }
}
