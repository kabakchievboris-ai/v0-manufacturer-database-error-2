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

interface SchemaField {
  column_name: string
  data_type: string
  is_nullable: string
  column_default: string | null
}

interface NewCategoryDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onCategoryCreated: () => void
}

export function NewCategoryDialog({ open, onOpenChange, onCategoryCreated }: NewCategoryDialogProps) {
  const [schema, setSchema] = useState<SchemaField[]>([])
  const [formData, setFormData] = useState<Record<string, any>>({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Fetch schema when dialog opens
  useEffect(() => {
    if (open) {
      fetchSchema()
    }
  }, [open])

  const fetchSchema = async () => {
    setIsLoading(true)
    setError(null)
    try {
      const response = await fetch("/api/admin/category-schema")
      if (!response.ok) throw new Error("Failed to fetch schema")

      const data = await response.json()
      if (data.success && data.schema) {
        setSchema(data.schema)

        // Initialize form data with defaults
        const initialData: Record<string, any> = {}
        data.schema.forEach((field: SchemaField) => {
          // Skip auto-generated fields
          if (
            field.column_name === "category_id" ||
            field.column_name === "date_added" ||
            field.column_name === "date_modified"
          ) {
            return
          }

          // Set default values based on data type
          if (field.column_name === "status") {
            initialData[field.column_name] = true // Default to active
          } else if (field.data_type === "integer" || field.data_type === "numeric") {
            initialData[field.column_name] = field.column_default
              ? Number.parseInt(field.column_default.replace(/'/g, ""))
              : 0
          } else {
            initialData[field.column_name] = ""
          }
        })

        setFormData(initialData)
      } else {
        setError("Failed to load category schema")
      }
    } catch (error) {
      console.error("Error fetching schema:", error)
      setError("Failed to load category form")
      toast.error("Failed to load category form")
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
      console.log("Submitting category data:", formData)

      const response = await fetch("/api/admin/categories", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      })

      const data = await response.json()
      console.log("Response from server:", data)

      if (data.success) {
        toast.success("Category created successfully")
        setFormData({}) // Reset form
        onOpenChange(false)
        onCategoryCreated()
      } else {
        console.error("Error details:", data.details)
        toast.error(data.error || "Failed to create category")
      }
    } catch (error) {
      console.error("Error creating category:", error)
      toast.error("An error occurred while creating the category")
    } finally {
      setIsSubmitting(false)
    }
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
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Create New Category</DialogTitle>
        </DialogHeader>

        {isLoading ? (
          <div className="flex justify-center items-center py-8">
            <Loader2 className="h-8 w-8 animate-spin text-yellow-400" />
          </div>
        ) : error ? (
          <div className="py-4 text-center text-red-500">
            <p>{error}</p>
            <Button onClick={fetchSchema} variant="outline" className="mt-4">
              Try Again
            </Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <div className="grid gap-4 py-4">{schema.map((field) => renderField(field))}</div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={isSubmitting}>
                Cancel
              </Button>
              <Button type="submit" className="bg-yellow-400 hover:bg-yellow-500 text-gray-800" disabled={isSubmitting}>
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Creating...
                  </>
                ) : (
                  "Create Category"
                )}
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  )
}
