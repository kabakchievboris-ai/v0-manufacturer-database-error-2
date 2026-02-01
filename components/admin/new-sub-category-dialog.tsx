"use client"

import type React from "react"

import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Loader2, Upload, X } from "lucide-react"
import { toast } from "sonner"

interface NewSubCategoryDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onCategoryCreated: () => void
  mainCategoryId?: number
}

export function NewSubCategoryDialog({
  open,
  onOpenChange,
  onCategoryCreated,
  mainCategoryId,
}: NewSubCategoryDialogProps) {
  const [formData, setFormData] = useState({
    name_bg: "",
    description_bg: "",
    image: "",
    status: true,
    sort_order: 0,
  })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [isUploading, setIsUploading] = useState(false)
  const [previewUrl, setPreviewUrl] = useState<string>("")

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
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl)
      setPreviewUrl("")
    }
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

    if (!mainCategoryId || mainCategoryId <= 0) {
      toast.error("Please select a valid main category")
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

      const payload = { ...formData, image: imageUrl, main_category_id: mainCategoryId }

      const response = await fetch("/api/admin/sub-categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })

      const data = await response.json()

      if (data.success) {
        toast.success("Sub category created successfully")
        setFormData({ name_bg: "", description_bg: "", image: "", status: true, sort_order: 0 })
        handleRemoveFile()
        onOpenChange(false)
        onCategoryCreated()
      } else {
        toast.error(data.error || "Failed to create category")
      }
    } catch (error) {
      console.error("Error creating category:", error)
      toast.error("An error occurred while creating the category")
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Create New Sub Category</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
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
              {!selectedFile && !previewUrl ? (
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => document.getElementById("file-upload")?.click()}
                    className="w-full"
                  >
                    <Upload className="mr-2 h-4 w-4" />
                    Upload Image
                  </Button>
                  <input id="file-upload" type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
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
                  {isUploading ? "Uploading..." : "Creating..."}
                </>
              ) : (
                "Create Category"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
