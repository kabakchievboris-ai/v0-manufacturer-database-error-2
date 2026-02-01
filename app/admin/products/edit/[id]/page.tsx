"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { ArrowLeft, Loader2, Save, Trash } from "lucide-react"
import { toast } from "@/components/ui/use-toast"
import { Separator } from "@/components/ui/separator"

interface ColumnInfo {
  column_name: string
  data_type: string
  is_nullable: string
  column_default: string | null
}

export default function EditProduct({ params }: { params: { id: string } }) {
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [product, setProduct] = useState<any>(null)
  const [formData, setFormData] = useState<any>({})
  const [columns, setColumns] = useState<ColumnInfo[]>([])
  const router = useRouter()

  useEffect(() => {
    const fetchProductAndSchema = async () => {
      try {
        setLoading(true)

        // Fetch product data
        const productResponse = await fetch(`/api/products/${params.id}`)
        if (!productResponse.ok) throw new Error("Грешка при зареждане на продукта")
        const productData = await productResponse.json()

        // Fetch schema information
        const schemaResponse = await fetch("/api/admin/product-schema")
        if (!schemaResponse.ok) throw new Error("Грешка при зареждане на схемата")
        const schemaData = await schemaResponse.json()

        if (productData.success && productData.product) {
          setProduct(productData.product)
          setFormData(productData.product)
        }

        if (schemaData.success && schemaData.columns) {
          setColumns(schemaData.columns)
        }
      } catch (error) {
        console.error("Грешка при зареждане на данни:", error)
        toast({
          title: "Грешка",
          description: "Грешка при зареждане на данните за продукта. Моля, опитайте отново.",
          variant: "destructive",
        })
      } finally {
        setLoading(false)
      }
    }

    fetchProductAndSchema()
  }, [params.id])

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target

    // Handle numeric inputs
    if (type === "number") {
      setFormData({
        ...formData,
        [name]: value === "" ? null : Number(value),
      })
    } else {
      setFormData({
        ...formData,
        [name]: value,
      })
    }
  }

  const handleSwitchChange = (name: string, checked: boolean) => {
    setFormData({
      ...formData,
      [name]: checked,
    })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    try {
      setSaving(true)

      const response = await fetch(`/api/products/${params.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      })

      const data = await response.json()

      if (data.success) {
        toast({
          title: "Успех",
          description: "Продуктът е обновен успешно",
        })
        // Update the local product state with the updated data
        setProduct(data.product)
      } else {
        throw new Error(data.error || "Грешка при обновяване на продукта")
      }
    } catch (error) {
      console.error("Грешка при обновяване на продукта:", error)
      toast({
        title: "Грешка",
        description: error instanceof Error ? error.message : "Грешка при обновяване на продукта",
        variant: "destructive",
      })
    } finally {
      setSaving(false)
    }
  }

  // Helper function to determine if a field should be disabled
  const isFieldDisabled = (columnName: string) => {
    return ["product_id", "date_modified"].includes(columnName)
  }

  // Helper function to render the appropriate input field based on data type
  const renderInputField = (column: ColumnInfo) => {
    const columnName = column.column_name
    const dataType = column.data_type
    const isNullable = column.is_nullable === "YES"
    const value = formData[columnName] !== undefined ? formData[columnName] : ""
    const disabled = isFieldDisabled(columnName)

    // Special case for boolean fields
    if (dataType === "boolean") {
      return (
        <div className="flex items-center space-x-2">
          <Switch
            id={columnName}
            checked={formData[columnName] === true}
            onCheckedChange={(checked) => handleSwitchChange(columnName, checked)}
            disabled={disabled}
          />
          <Label htmlFor={columnName}>
            {columnName.charAt(0).toUpperCase() + columnName.slice(1).replace(/_/g, " ")}
          </Label>
        </div>
      )
    }

    // Special case for text fields (use textarea)
    if (dataType === "text") {
      return (
        <div className="space-y-2">
          <Label htmlFor={columnName}>
            {columnName.charAt(0).toUpperCase() + columnName.slice(1).replace(/_/g, " ")}
          </Label>
          <Textarea
            id={columnName}
            name={columnName}
            value={value || ""}
            onChange={handleInputChange}
            disabled={disabled}
            rows={4}
          />
        </div>
      )
    }

    // Special case for date/time fields
    if (dataType.includes("timestamp") || dataType.includes("date")) {
      return (
        <div className="space-y-2">
          <Label htmlFor={columnName}>
            {columnName.charAt(0).toUpperCase() + columnName.slice(1).replace(/_/g, " ")}
          </Label>
          <Input
            id={columnName}
            name={columnName}
            type="datetime-local"
            value={value ? new Date(value).toISOString().slice(0, 16) : ""}
            onChange={handleInputChange}
            disabled={disabled}
          />
        </div>
      )
    }

    // Special case for numeric fields
    if (dataType.includes("int") || dataType.includes("numeric") || dataType.includes("decimal")) {
      return (
        <div className="space-y-2">
          <Label htmlFor={columnName}>
            {columnName.charAt(0).toUpperCase() + columnName.slice(1).replace(/_/g, " ")}
          </Label>
          <Input
            id={columnName}
            name={columnName}
            type="number"
            step={dataType.includes("decimal") || dataType.includes("numeric") ? "0.01" : "1"}
            value={value || ""}
            onChange={handleInputChange}
            disabled={disabled}
          />
        </div>
      )
    }

    // Default case for string fields
    return (
      <div className="space-y-2">
        <Label htmlFor={columnName}>
          {columnName.charAt(0).toUpperCase() + columnName.slice(1).replace(/_/g, " ")}
        </Label>
        <Input id={columnName} name={columnName} value={value || ""} onChange={handleInputChange} disabled={disabled} />
      </div>
    )
  }

  // Group columns by category for better organization
  const groupColumns = () => {
    const groups = {
      basic: ["product_id", "model", "sku", "name", "name_bg", "manufacturer", "status"],
      description: ["description", "description_bg", "meta_title", "meta_description", "meta_keyword", "tag", "image"],
      pricing: [
        "price",
        "price_special",
        "quantity",
        "minimum",
        "subtract",
        "stock_status_id",
        "shipping",
        "points",
        "tax_class_id",
        "weight",
        "weight_class_id",
        "length",
        "width",
        "height",
        "length_class_id",
      ],
      attributes: [
        "product_category",
        "category_id",
        "filter",
        "related",
        "attribute",
        "option",
        "recurring",
        "sort_order",
        "date_added",
        "date_modified",
        "date_available",
        "topProduct",
        "viewed",
      ],
      other: [] as string[],
    }

    // Add any columns not explicitly categorized to "other"
    columns.forEach((col) => {
      const columnName = col.column_name
      if (!Object.values(groups).flat().includes(columnName)) {
        groups.other.push(columnName)
      }
    })

    return groups
  }

  if (loading) {
    return (
      <div className="flex justify-center p-8">
        <Loader2 className="h-12 w-12 animate-spin text-yellow-400" />
      </div>
    )
  }

  if (!product) {
    return (
      <Card>
        <CardContent className="p-6">
          <p className="text-center text-gray-500">Продуктът не е намерен</p>
        </CardContent>
      </Card>
    )
  }

  const columnGroups = groupColumns()

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="outline" onClick={() => router.back()}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Назад
          </Button>
          <h1 className="text-2xl font-bold tracking-tight">Редактиране на продукт</h1>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="destructive"
            onClick={() => {
              toast({
                title: "Не е имплементирано",
                description: "Функционалността за изтриване все още не е имплементирана",
              })
            }}
          >
            <Trash className="mr-2 h-4 w-4" />
            Изтрий
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Редактиране на продукт: {product.name_bg || product.name}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-8">
          {/* Basic Information Section */}
          <div>
            <h3 className="text-lg font-medium mb-4">Основна информация</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {columns
                .filter((col) => columnGroups.basic.includes(col.column_name))
                .map((column) => (
                  <div key={column.column_name}>{renderInputField(column)}</div>
                ))}
            </div>
          </div>

          <Separator />

          {/* Description & SEO Section */}
          <div>
            <h3 className="text-lg font-medium mb-4">Описание и SEO</h3>
            <div className="space-y-4">
              {columns
                .filter((col) => columnGroups.description.includes(col.column_name))
                .map((column) => (
                  <div key={column.column_name}>
                    {renderInputField(column)}
                    {column.column_name === "image" && formData.image && (
                      <div className="mt-2">
                        <p className="text-sm text-gray-500 mb-2">Преглед на изображението:</p>
                        <img
                          src={formData.image || "/placeholder.svg"}
                          alt="Продукт"
                          className="max-w-[200px] max-h-[200px] object-contain border rounded"
                          onError={(e) => {
                            ;(e.target as HTMLImageElement).src = "/diverse-products-still-life.png"
                          }}
                        />
                      </div>
                    )}
                  </div>
                ))}
            </div>
          </div>

          <Separator />

          {/* Pricing & Inventory Section */}
          <div>
            <h3 className="text-lg font-medium mb-4">Цени и наличност</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {columns
                .filter((col) => columnGroups.pricing.includes(col.column_name))
                .map((column) => (
                  <div key={column.column_name}>{renderInputField(column)}</div>
                ))}
            </div>
          </div>

          <Separator />

          {/* Categories & Attributes Section */}
          <div>
            <h3 className="text-lg font-medium mb-4">Категории и атрибути</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {columns
                .filter((col) => columnGroups.attributes.includes(col.column_name))
                .map((column) => (
                  <div key={column.column_name}>{renderInputField(column)}</div>
                ))}
            </div>
          </div>

          {/* Other Fields Section (only if there are other fields) */}
          {columnGroups.other.length > 0 && (
            <>
              <Separator />
              <div>
                <h3 className="text-lg font-medium mb-4">Други полета</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {columns
                    .filter((col) => columnGroups.other.includes(col.column_name))
                    .map((column) => (
                      <div key={column.column_name}>{renderInputField(column)}</div>
                    ))}
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      <div className="mt-6 flex justify-end">
        <Button
          type="submit"
          className="bg-yellow-500 hover:bg-yellow-600 text-white"
          disabled={saving}
          onClick={handleSubmit}
        >
          {saving ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Запазване...
            </>
          ) : (
            <>
              <Save className="mr-2 h-4 w-4" />
              Запази промените
            </>
          )}
        </Button>
      </div>
    </div>
  )
}
