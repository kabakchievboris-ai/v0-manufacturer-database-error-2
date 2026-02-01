"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Loader2 } from "lucide-react"
import { toast } from "sonner"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

interface EditSubCategoryDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onCategoryUpdated: () => void
  categoryId: number
}

export function EditSubCategoryDialog({
  open,
  onOpenChange,
  onCategoryUpdated,
  categoryId,
}: EditSubCategoryDialogProps) {
  const [formData, setFormData] = useState({
    main_category_id: 0,
    name_bg: "",
    description_bg: "",
    image: "",
    status: true,
    sort_order: 0,
  })
  const [mainCategories, setMainCategories] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    if (open && categoryId) {
      fetchData()
    }
  }, [open, categoryId])

  const fetchData = async () => {
    setIsLoading(true)
    try {
      // Fetch category
      const categoryResponse = await fetch(`/api/admin/sub-categories/${categoryId}`)
      const categoryData = await categoryResponse.json()

      // Fetch main categories
      const mainResponse = await fetch("/api/admin/main-categories")
      const mainData = await mainResponse.json()

      if (categoryData.success && mainData.success) {
        setFormData(categoryData.category)
        setMainCategories(mainData.categories)
      } else {
        toast.error("Failed to load data")
      }
    } catch (error) {
      console.error("Error fetching data:", error)
      toast.error("Failed to load data")
    } finally {
      setIsLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.name_bg.trim()) {
      toast.error("Category name is required")
      return
    }

    setIsSubmitting(true)

    try {
      const response = await fetch(`/api/admin/sub-categories/${categoryId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      })

      const data = await response.json()

      if (data.success) {
        toast.success("Sub category updated successfully")
        onOpenChange(false)
        onCategoryUpdated()
      } else {
        toast.error(data.error || "Failed to update category")
      }
    } catch (error) {
      console.error("Error updating category:", error)
      toast.error("An error occurred while updating the category")
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Edit Sub Category</DialogTitle>
        </DialogHeader>

        {isLoading ? (
          <div className="flex justify-center items-center py-8">
            <Loader2 className="h-8 w-8 animate-spin text-yellow-400" />
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="main_category_id">Main Category</Label>
                <Select
                  value={formData.main_category_id.toString()}
                  onValueChange={(value) => setFormData({ ...formData, main_category_id: Number.parseInt(value) })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select main category" />
                  </SelectTrigger>
                  <SelectContent>
                    {mainCategories.map((cat) => (
                      <SelectItem key={cat.main_category_id} value={cat.main_category_id.toString()}>
                        {cat.name_bg}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="grid gap-2">
                <Label htmlFor="name_bg">
                  Name (Bulgarian) <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="name_bg"
                  value={formData.name_bg}
                  onChange={(e) => setFormData({ ...formData, name_bg: e.target.value })}
                  placeholder="Enter category name"
                  required
                />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="description_bg">Description (Bulgarian)</Label>
                <Textarea
                  id="description_bg"
                  value={formData.description_bg}
                  onChange={(e) => setFormData({ ...formData, description_bg: e.target.value })}
                  placeholder="Enter description"
                  rows={3}
                />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="image">Image URL</Label>
                <Input
                  id="image"
                  value={formData.image}
                  onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                  placeholder="/images/category.jpg"
                />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="sort_order">Sort Order</Label>
                <Input
                  id="sort_order"
                  type="number"
                  value={formData.sort_order}
                  onChange={(e) => setFormData({ ...formData, sort_order: Number.parseInt(e.target.value) || 0 })}
                />
              </div>

              <div className="flex items-center justify-between">
                <Label htmlFor="status">Status</Label>
                <Switch
                  id="status"
                  checked={formData.status}
                  onCheckedChange={(checked) => setFormData({ ...formData, status: checked })}
                />
              </div>
            </div>

            <DialogFooter>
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
