"use client"

import { useState, useEffect } from "react"
import { PlusCircle, Pencil, Trash2, ImageIcon, Loader2, Eye, EyeOff } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { toast } from "sonner"
import Image from "next/image"

export default function AdminBannersPage() {
  const [banners, setBanners] = useState([])
  const [loading, setLoading] = useState(true)
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [selectedBanner, setSelectedBanner] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [formData, setFormData] = useState({
    title: "",
    link: "",
    display_order: 0,
    is_active: true,
    image: null as File | null,
  })
  const [imagePreview, setImagePreview] = useState<string | null>(null)

  useEffect(() => {
    fetchBanners()
  }, [])

  const fetchBanners = async () => {
    setLoading(true)
    try {
      const response = await fetch("/api/admin/banners")
      const result = await response.json()

      if (result.success) {
        setBanners(result.data)
      } else {
        toast.error("Failed to fetch banners")
      }
    } catch (error) {
      console.error("[v0] Error fetching banners:", error)
      toast.error("An unexpected error occurred")
    } finally {
      setLoading(false)
    }
  }

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData({
      ...formData,
      [name]: value,
    })
  }

  const handleImageChange = (e) => {
    const file = e.target.files?.[0]
    if (file) {
      setFormData({
        ...formData,
        image: file,
      })
      // Create preview
      const reader = new FileReader()
      reader.onloadend = () => {
        setImagePreview(reader.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  const handleSwitchChange = (checked) => {
    setFormData({
      ...formData,
      is_active: checked,
    })
  }

  const resetForm = () => {
    setFormData({
      title: "",
      link: "",
      display_order: 0,
      is_active: true,
      image: null,
    })
    setImagePreview(null)
  }

  const openAddDialog = () => {
    resetForm()
    setFormData({
      ...formData,
      display_order: banners.length + 1,
    })
    setIsAddDialogOpen(true)
  }

  const openEditDialog = (banner) => {
    setSelectedBanner(banner)
    setFormData({
      title: banner.title,
      link: banner.link,
      display_order: banner.display_order,
      is_active: banner.is_active,
      image: null,
    })
    setImagePreview(banner.image_url)
    setIsEditDialogOpen(true)
  }

  const openDeleteDialog = (banner) => {
    setSelectedBanner(banner)
    setIsDeleteDialogOpen(true)
  }

  const handleAddBanner = async (e) => {
    e.preventDefault()

    if (!formData.title || !formData.link || !formData.image) {
      toast.error("Please fill in all required fields and upload an image")
      return
    }

    setSubmitting(true)
    try {
      const formDataToSend = new FormData()
      formDataToSend.append("title", formData.title)
      formDataToSend.append("link", formData.link)
      formDataToSend.append("display_order", formData.display_order.toString())
      formDataToSend.append("is_active", formData.is_active.toString())
      formDataToSend.append("image", formData.image)

      const response = await fetch("/api/admin/banners", {
        method: "POST",
        body: formDataToSend,
      })

      const result = await response.json()

      if (result.success) {
        toast.success("Banner created successfully")
        setIsAddDialogOpen(false)
        resetForm()
        fetchBanners()
      } else {
        toast.error(result.error || "Failed to create banner")
      }
    } catch (error) {
      console.error("[v0] Error creating banner:", error)
      toast.error("An unexpected error occurred")
    } finally {
      setSubmitting(false)
    }
  }

  const handleEditBanner = async (e) => {
    e.preventDefault()

    if (!formData.title || !formData.link) {
      toast.error("Please fill in all required fields")
      return
    }

    setSubmitting(true)
    try {
      const formDataToSend = new FormData()
      formDataToSend.append("title", formData.title)
      formDataToSend.append("link", formData.link)
      formDataToSend.append("display_order", formData.display_order.toString())
      formDataToSend.append("is_active", formData.is_active.toString())
      if (formData.image) {
        formDataToSend.append("image", formData.image)
      }

      const response = await fetch(`/api/admin/banners/${selectedBanner.id}`, {
        method: "PUT",
        body: formDataToSend,
      })

      const result = await response.json()

      if (result.success) {
        toast.success("Banner updated successfully")
        setIsEditDialogOpen(false)
        resetForm()
        fetchBanners()
      } else {
        toast.error(result.error || "Failed to update banner")
      }
    } catch (error) {
      console.error("[v0] Error updating banner:", error)
      toast.error("An unexpected error occurred")
    } finally {
      setSubmitting(false)
    }
  }

  const handleDeleteBanner = async () => {
    setSubmitting(true)
    try {
      const response = await fetch(`/api/admin/banners/${selectedBanner.id}`, {
        method: "DELETE",
      })

      const result = await response.json()

      if (result.success) {
        toast.success("Banner deleted successfully")
        setIsDeleteDialogOpen(false)
        fetchBanners()
      } else {
        toast.error(result.error || "Failed to delete banner")
      }
    } catch (error) {
      console.error("[v0] Error deleting banner:", error)
      toast.error("An unexpected error occurred")
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold tracking-tight">Homepage Banners</h1>
        <Button onClick={openAddDialog}>
          <PlusCircle className="mr-2 h-4 w-4" />
          Add Banner
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Manage Homepage Promotional Banners</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center items-center py-8">
              <Loader2 className="h-8 w-8 animate-spin text-yellow-500" />
            </div>
          ) : banners.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <ImageIcon className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No banners found. Add your first banner to get started.</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Preview</TableHead>
                  <TableHead>Title</TableHead>
                  <TableHead>Link</TableHead>
                  <TableHead>Order</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {banners.map((banner) => (
                  <TableRow key={banner.id}>
                    <TableCell>
                      <div className="w-20 h-16 relative rounded overflow-hidden bg-gray-100">
                        <Image
                          src={banner.image_url || "/placeholder.svg"}
                          alt={banner.title}
                          fill
                          className="object-cover"
                          sizes="80px"
                        />
                      </div>
                    </TableCell>
                    <TableCell className="font-medium">{banner.title}</TableCell>
                    <TableCell className="text-sm text-gray-600">{banner.link}</TableCell>
                    <TableCell>{banner.display_order}</TableCell>
                    <TableCell>
                      {banner.is_active ? (
                        <span className="flex items-center text-green-600">
                          <Eye className="mr-1 h-4 w-4" />
                          Active
                        </span>
                      ) : (
                        <span className="flex items-center text-gray-500">
                          <EyeOff className="mr-1 h-4 w-4" />
                          Inactive
                        </span>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="icon" onClick={() => openEditDialog(banner)}>
                        <Pencil className="h-4 w-4" />
                        <span className="sr-only">Edit</span>
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => openDeleteDialog(banner)}>
                        <Trash2 className="h-4 w-4" />
                        <span className="sr-only">Delete</span>
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Add Banner Dialog */}
      <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Add Homepage Banner</DialogTitle>
            <DialogDescription>Upload a new promotional banner for the homepage.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleAddBanner}>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="title">Banner Title</Label>
                <Input id="title" name="title" value={formData.title} onChange={handleInputChange} required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="link">Link URL</Label>
                <Input
                  id="link"
                  name="link"
                  type="text"
                  placeholder="/promotions/special-offer"
                  value={formData.link}
                  onChange={handleInputChange}
                  required
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="display_order">Display Order</Label>
                <Input
                  id="display_order"
                  name="display_order"
                  type="number"
                  value={formData.display_order}
                  onChange={handleInputChange}
                  required
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="image">Banner Image</Label>
                <Input id="image" type="file" accept="image/*" onChange={handleImageChange} required />
                {imagePreview && (
                  <div className="mt-2 relative w-full h-40 rounded border overflow-hidden">
                    <Image
                      src={imagePreview || "/placeholder.svg"}
                      alt="Preview"
                      fill
                      className="object-cover"
                      sizes="600px"
                    />
                  </div>
                )}
              </div>
              <div className="flex items-center space-x-2">
                <Switch id="is_active" checked={formData.is_active} onCheckedChange={handleSwitchChange} />
                <Label htmlFor="is_active">Active (Show on homepage)</Label>
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsAddDialogOpen(false)} disabled={submitting}>
                Cancel
              </Button>
              <Button type="submit" disabled={submitting}>
                {submitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Creating...
                  </>
                ) : (
                  "Create Banner"
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Edit Banner Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Edit Banner</DialogTitle>
            <DialogDescription>
              Update the banner details. Upload a new image to replace the current one.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleEditBanner}>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="edit-title">Banner Title</Label>
                <Input id="edit-title" name="title" value={formData.title} onChange={handleInputChange} required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="edit-link">Link URL</Label>
                <Input id="edit-link" name="link" value={formData.link} onChange={handleInputChange} required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="edit-display_order">Display Order</Label>
                <Input
                  id="edit-display_order"
                  name="display_order"
                  type="number"
                  value={formData.display_order}
                  onChange={handleInputChange}
                  required
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="edit-image">Banner Image (Leave empty to keep current)</Label>
                <Input id="edit-image" type="file" accept="image/*" onChange={handleImageChange} />
                {imagePreview && (
                  <div className="mt-2 relative w-full h-40 rounded border overflow-hidden">
                    <Image
                      src={imagePreview || "/placeholder.svg"}
                      alt="Preview"
                      fill
                      className="object-cover"
                      sizes="600px"
                    />
                  </div>
                )}
              </div>
              <div className="flex items-center space-x-2">
                <Switch id="edit-is_active" checked={formData.is_active} onCheckedChange={handleSwitchChange} />
                <Label htmlFor="edit-is_active">Active (Show on homepage)</Label>
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsEditDialogOpen(false)} disabled={submitting}>
                Cancel
              </Button>
              <Button type="submit" disabled={submitting}>
                {submitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Updating...
                  </>
                ) : (
                  "Update Banner"
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Banner Confirmation */}
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete the banner &quot;{selectedBanner?.title}&quot; and its associated image. This
              action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={submitting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteBanner}
              disabled={submitting}
              className="bg-red-600 hover:bg-red-700"
            >
              {submitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Deleting...
                </>
              ) : (
                "Delete"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
