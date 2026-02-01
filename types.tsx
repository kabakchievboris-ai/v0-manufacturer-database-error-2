export interface Product {
  product_id: number
  model: string
  name_bg: string
  description_bg: string
  price: number
  price_special?: number
  category_id: number
  image: string
  additional_images?: string
  quantity: number
  status: number
  sku?: string
  manufacturer?: string
  product_category: string
  date_added: string
  date_modified: string
  viewed: number
  sort_order: number
  weight?: number
  length?: number
  product_attribute?: string
  price_per_unit?: string
  meta_description_bg?: string
  rating?: number
  reviews_count?: number
}
