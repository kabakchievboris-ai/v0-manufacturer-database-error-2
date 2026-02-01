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
import { Upload, X } from "lucide-react"

interface EditSubSubCategoryDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onCategoryUpdated: () => void
  categoryId: number
}

export function EditSubSubCategoryDialog({
  open,
  onOpenChange,
  onCategoryUpdated,
  categoryId,
}: EditSubSubCategoryDialogProps) {
  const [formData, setFormData] = useState({
    sub_category_id: 0,
    name_bg: "",
    description_bg: "",
    image: "",
    status: true,
    sort_order: 0,
  })
  const [subCategories, setSubCategories] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [isUploading, setIsUploading] = useState(false)
  const [previewUrl, setPreviewUrl] = useState<string>("")

  useEffect(() => {
    if (open && categoryId) {
      fetchData()
    }
  }, [open, categoryId])

  const fetchData = async () => {
    setIsLoading(true)
    try {
      const categoryResponse = await fetch(`/api/admin/sub-sub-categories/${categoryId}`)
      const categoryData = await categoryResponse.json()

      const subResponse = await fetch("/api/admin/sub-categories")
      const subData = await subResponse.json()

      if (categoryData.success && subData.success) {
        setFormData(categoryData.category)
        setSubCategories(subData.categories)
        if (categoryData.category.image) {
          setPreviewUrl(categoryData.category.image)
        }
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

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setSelectedFile(file)
      const objectUrl = URL.createObjectURL(file)
      setPreviewUrl(objectUrl)
    }
  }

  const handleRemoveFile = () => {
    setSelectedFile(null)
    if (previewUrl && previewUrl.startsWith("blob:")) {
      URL.revokeObjectURL(previewUrl)
    }
    setPreviewUrl("")
    setFormData({ ...formData, image: "" })
  }

  const uploadFile = async () => {
    if (!selectedFile) return null

    setIsUploading(true)
    try {
      const formData = new FormData()
      formData.append("file", selectedFile)

      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      })

      const data = await response.json()
      if (data.success) {
        return data.url
      } else {
        toast.error("Failed to upload image")
        return null
      }
    } catch (error) {
      console.error("Error uploading file:", error)
      toast.error("Error uploading image")
      return null
    } finally {
      setIsUploading(false)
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
      let imageUrl = formData.image
      if (selectedFile) {
        const uploadedUrl = await uploadFile()
        if (uploadedUrl) {
          imageUrl = uploadedUrl
        }
      }

      const response = await fetch(`/api/admin/sub-sub-categories/${categoryId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...formData, image: imageUrl }),
      })

      const data = await response.json()

      if (data.success) {
        toast.success("Sub-sub category updated successfully")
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
          <DialogTitle>Edit Sub-Sub Category</DialogTitle>
        </DialogHeader>

        {isLoading ? (
          <div className="flex justify-center items-center py-8">
            <Loader2 className="h-8 w-8 animate-spin text-yellow-400" />
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="sub_category_id">Sub Category</Label>
                <Select
                  value={formData.sub_category_id.toString()}
                  onValueChange={(value) => setFormData({ ...formData, sub_category_id: Number.parseInt(value) })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select sub category" />
                  </SelectTrigger>
                  <SelectContent>
                    {subCategories.map((cat) => (
                      <SelectItem key={cat.sub_category_id} value={cat.sub_category_id.toString()}>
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
                <Label htmlFor="image">Category Image</Label>
                {!previewUrl ? (
                  <div className="flex items-center gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => document.getElementById("file-upload-edit")?.click()}
                      className="w-full"
                    >
                      <Upload className="mr-2 h-4 w-4" />
                      Upload Image
                    </Button>
                    <input
                      id="file-upload-edit"
                      type="file"
                      accept="image/*"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                  </div>
                ) : (
                  <div className="relative">
                    <img
                      src={previewUrl || "/placeholder.svg"}
                      alt="Preview"
                      className="w-full h-32 object-cover rounded-md border"
                    />
                    <Button
                      type="button"
                      variant="destructive"
                      size="icon"
                      className="absolute top-2 right-2"
                      onClick={handleRemoveFile}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                    {!selectedFile && (
                      <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        className="absolute bottom-2 left-2"
                        onClick={() => document.getElementById("file-upload-edit")?.click()}
                      >
                        <Upload className="mr-2 h-4 w-4" />
                        Change
                      </Button>
                    )}
                    <input
                      id="file-upload-edit"
                      type="file"
                      accept="image/*"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                  </div>
                )}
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
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={isSubmitting || isUploading}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="bg-yellow-400 hover:bg-yellow-500 text-gray-800"
                disabled={isSubmitting || isUploading}
              >
                {isSubmitting || isUploading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    {isUploading ? "Uploading..." : "Saving..."}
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
