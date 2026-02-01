"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Loader2 } from "lucide-react"
import { toast } from "sonner"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

interface SchemaField {
  column_name: string
  data_type: string
  is_nullable: string
  column_default: string | null
}

interface EditCategoryDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onCategoryUpdated: () => void
  categoryId: number | null
}

export function EditCategoryDialog({ open, onOpenChange, onCategoryUpdated, categoryId }: EditCategoryDialogProps) {
  const [schema, setSchema] = useState<SchemaField[]>([])
  const [formData, setFormData] = useState<Record<string, any>>({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState("general")

  // Fetch schema and category data when dialog opens
  useEffect(() => {
    if (open && categoryId) {
      fetchSchemaAndCategoryData()
    }
  }, [open, categoryId])

  const fetchSchemaAndCategoryData = async () => {
    setIsLoading(true)
    setError(null)
    try {
      // Fetch schema
      const schemaResponse = await fetch("/api/admin/category-schema")
      if (!schemaResponse.ok) throw new Error("Failed to fetch schema")
      const schemaData = await schemaResponse.json()

      if (!schemaData.success || !schemaData.schema) {
        throw new Error("Invalid schema data")
      }

      setSchema(schemaData.schema)

      // Fetch category data
      const categoryResponse = await fetch(`/api/admin/categories/${categoryId}`)
      if (!categoryResponse.ok) throw new Error("Failed to fetch category")
      const categoryData = await categoryResponse.json()

      if (!categoryData.success || !categoryData.category) {
        throw new Error("Invalid category data")
      }

      setFormData(categoryData.category)
    } catch (error) {
      console.error("Error fetching data:", error)
      setError("Failed to load category data")
      toast.error("Failed to load category data")
    } finally {
      setIsLoading(false)
    }
  }

  const handleInputChange = (field: string, value: any) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    // Validate required fields (name_bg is required)
    if (!formData.name_bg?.trim()) {
      toast.error("Category name is required")
      return
    }

    setIsSubmitting(true)

    try {
      console.log("Submitting updated category data:", formData)

      const response = await fetch(`/api/admin/categories/${categoryId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      })

      const data = await response.json()
      console.log("Response from server:", data)

      if (data.success) {
        toast.success("Category updated successfully")
        onOpenChange(false)
        onCategoryUpdated()
      } else {
        console.error("Error details:", data.details)
        toast.error(data.error || "Failed to update category")
      }
    } catch (error) {
      console.error("Error updating category:", error)
      toast.error("An error occurred while updating the category")
    } finally {
      setIsSubmitting(false)
    }
  }

  // Group fields into tabs
  const groupFieldsByTab = () => {
    const generalFields = ["name_bg", "description_bg", "status", "sort_order", "parent_id"]
    const metaFields = ["meta_title_bg", "meta_description_bg", "meta_keyword_bg"]
    const otherFields = schema
      .filter(
        (field) =>
          !generalFields.includes(field.column_name) &&
          !metaFields.includes(field.column_name) &&
          field.column_name !== "category_id" &&
          field.column_name !== "date_added" &&
          field.column_name !== "date_modified",
      )
      .map((field) => field.column_name)

    return { generalFields, metaFields, otherFields }
  }

  // Render field based on data type
  const renderField = (field: SchemaField) => {
    // Skip auto-generated fields
    if (
      field.column_name === "category_id" ||
      field.column_name === "date_added" ||
      field.column_name === "date_modified"
    ) {
      return null
    }

    const fieldName = field.column_name
    const isRequired = field.is_nullable === "NO"
    const label = fieldName
      .split("_")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ")
      .replace(/Bg$/, " (Bulgarian)")

    // Handle different field types
    if (fieldName === "status") {
      return (
        <div className="flex items-center justify-between" key={fieldName}>
          <Label htmlFor={fieldName}>{label}</Label>
          <Switch
            id={fieldName}
            checked={!!formData[fieldName]}
            onCheckedChange={(checked) => handleInputChange(fieldName, checked)}
          />
        </div>
      )
    } else if (fieldName.includes("description")) {
      return (
        <div className="grid gap-2" key={fieldName}>
          <Label htmlFor={fieldName}>{label}</Label>
          <Textarea
            id={fieldName}
            value={formData[fieldName] || ""}
            onChange={(e) => handleInputChange(fieldName, e.target.value)}
            placeholder={`Enter ${label.toLowerCase()}`}
            rows={3}
          />
        </div>
      )
    } else if (field.data_type === "integer" || field.data_type === "numeric") {
      return (
        <div className="grid gap-2" key={fieldName}>
          <Label htmlFor={fieldName}>{label}</Label>
          <Input
            id={fieldName}
            type="number"
            value={formData[fieldName] || 0}
            onChange={(e) => handleInputChange(fieldName, Number.parseInt(e.target.value) || 0)}
            placeholder={`Enter ${label.toLowerCase()}`}
          />
        </div>
      )
    } else if (fieldName === "parent_id") {
      return (
        <div className="grid gap-2" key={fieldName}>
          <Label htmlFor={fieldName}>{label}</Label>
          <Input
            id={fieldName}
            type="number"
            value={formData[fieldName] || 0}
            onChange={(e) => handleInputChange(fieldName, Number.parseInt(e.target.value) || 0)}
            placeholder="Enter parent category ID (0 for top level)"
          />
        </div>
      )
    } else {
      return (
        <div className="grid gap-2" key={fieldName}>
          <Label htmlFor={fieldName}>
            {label}
            {isRequired && <span className="text-red-500 ml-1">*</span>}
          </Label>
          <Input
            id={fieldName}
            value={formData[fieldName] || ""}
            onChange={(e) => handleInputChange(fieldName, e.target.value)}
            placeholder={`Enter ${label.toLowerCase()}`}
            required={isRequired}
          />
        </div>
      )
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Edit Category: {formData.name_bg}</DialogTitle>
        </DialogHeader>

        {isLoading ? (
          <div className="flex justify-center items-center py-8">
            <Loader2 className="h-8 w-8 animate-spin text-yellow-400" />
          </div>
        ) : error ? (
          <div className="py-4 text-center text-red-500">
            <p>{error}</p>
            <Button onClick={fetchSchemaAndCategoryData} variant="outline" className="mt-4">
              Try Again
            </Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="grid grid-cols-3 mb-4">
                <TabsTrigger value="general">General</TabsTrigger>
                <TabsTrigger value="meta">Meta Data</TabsTrigger>
                <TabsTrigger value="other">Other</TabsTrigger>
              </TabsList>

              <TabsContent value="general" className="space-y-4">
                {schema
                  .filter((field) => groupFieldsByTab().generalFields.includes(field.column_name))
                  .map((field) => renderField(field))}
              </TabsContent>

              <TabsContent value="meta" className="space-y-4">
                {schema
                  .filter((field) => groupFieldsByTab().metaFields.includes(field.column_name))
                  .map((field) => renderField(field))}
              </TabsContent>

              <TabsContent value="other" className="space-y-4">
                {schema
                  .filter((field) => groupFieldsByTab().otherFields.includes(field.column_name))
                  .map((field) => renderField(field))}
              </TabsContent>
            </Tabs>

            <DialogFooter className="mt-6">
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={isSubmitting}>
                Cancel
              </Button>
              <Button type="submit" className="bg-yellow-400 hover:bg-yellow-500 text-gray-800" disabled={isSubmitting}>
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  "Save Changes"
                )}
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  )
}
