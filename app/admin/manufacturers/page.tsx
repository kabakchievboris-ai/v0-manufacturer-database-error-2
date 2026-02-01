"use client"

import React from "react"
import { useState, useEffect } from "react"
import { PlusCircle, Pencil, Trash2, Factory, Loader2, Search } from "lucide-react"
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
import { toast } from "sonner"
import Image from "next/image"

interface Manufacturer {
  manufacturer_id: number
  name: string
  image: string | null
  sort_order: number
}

export default function AdminManufacturersPage() {
  const [manufacturers, setManufacturers] = useState<Manufacturer[]>([])
  const [filteredManufacturers, setFilteredManufacturers] = useState<Manufacturer[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [selectedManufacturer, setSelectedManufacturer] = useState<Manufacturer | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [formData, setFormData] = useState({
    name: "",
    image: "",
    sort_order: 0,
  })
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState<string | null>(null)

  useEffect(() => {
    fetchManufacturers()
  }, [])

  useEffect(() => {
    if (searchQuery.trim() === "") {
      setFilteredManufacturers(manufacturers)
    } else {
      const filtered = manufacturers.filter((m) =>
        m.name.toLowerCase().includes(searchQuery.toLowerCase())
      )
      setFilteredManufacturers(filtered)
    }
  }, [searchQuery, manufacturers])

  const fetchManufacturers = async () => {
    setLoading(true)
    try {
      const response = await fetch("/api/admin/manufacturers")
      const result = await response.json()

      if (result.success) {
        setManufacturers(result.manufacturers || [])
        setFilteredManufacturers(result.manufacturers || [])
      } else {
        toast.error("Грешка при зареждане на производителите")
      }
    } catch (error) {
      console.error("Error fetching manufacturers:", error)
      toast.error("Възникна неочаквана грешка")
    } finally {
      setLoading(false)
    }
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData({
      ...formData,
      [name]: name === "sort_order" ? parseInt(value) || 0 : value,
    })
  }

  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setImageFile(file)
      const reader = new FileReader()
      reader.onloadend = () => {
        setImagePreview(reader.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  const uploadImage = async (file: File): Promise<string | null> => {
    try {
      const uploadFormData = new FormData()
      uploadFormData.append("file", file)

      const response = await fetch("/api/upload", {
        method: "POST",
        body: uploadFormData,
      })

      const result = await response.json()
      if (result.url) {
        return result.url
      }
      return null
    } catch (error) {
      console.error("Error uploading image:", error)
      return null
    }
  }

  const resetForm = () => {
    setFormData({
      name: "",
      image: "",
      sort_order: 0,
    })
    setImageFile(null)
    setImagePreview(null)
  }

  const openAddDialog = () => {
    resetForm()
    setFormData((prev) => ({
      ...prev,
      sort_order: manufacturers.length + 1,
    }))
    setIsAddDialogOpen(true)
  }

  const openEditDialog = (manufacturer: Manufacturer) => {
    setSelectedManufacturer(manufacturer)
    setFormData({
      name: manufacturer.name,
      image: manufacturer.image || "",
      sort_order: manufacturer.sort_order,
    })
    setImagePreview(manufacturer.image)
    setImageFile(null)
    setIsEditDialogOpen(true)
  }

  const openDeleteDialog = (manufacturer: Manufacturer) => {
    setSelectedManufacturer(manufacturer)
    setIsDeleteDialogOpen(true)
  }

  const handleAddManufacturer = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.name.trim()) {
      toast.error("Моля, въведете име на производителя")
      return
    }

    setSubmitting(true)
    try {
      let imageUrl = formData.image

      if (imageFile) {
        const uploadedUrl = await uploadImage(imageFile)
        if (uploadedUrl) {
          imageUrl = uploadedUrl
        }
      }

      const response = await fetch("/api/admin/manufacturers", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: formData.name,
          image: imageUrl || null,
          sort_order: formData.sort_order,
        }),
      })

      const result = await response.json()

      if (result.success) {
        toast.success("Производителят е добавен успешно")
        setIsAddDialogOpen(false)
        resetForm()
        fetchManufacturers()
      } else {
        toast.error(result.error || "Грешка при добавяне на производител")
      }
    } catch (error) {
      console.error("Error creating manufacturer:", error)
      toast.error("Възникна неочаквана грешка")
    } finally {
      setSubmitting(false)
    }
  }

  const handleEditManufacturer = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.name.trim()) {
      toast.error("Моля, въведете име на производителя")
      return
    }

    if (!selectedManufacturer) return

    setSubmitting(true)
    try {
      let imageUrl = formData.image

      if (imageFile) {
        const uploadedUrl = await uploadImage(imageFile)
        if (uploadedUrl) {
          imageUrl = uploadedUrl
        }
      }

      const response = await fetch(`/api/admin/manufacturers/${selectedManufacturer.manufacturer_id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: formData.name,
          image: imageUrl || null,
          sort_order: formData.sort_order,
        }),
      })

      const result = await response.json()

      if (result.success) {
        toast.success("Производителят е обновен успешно")
        setIsEditDialogOpen(false)
        resetForm()
        fetchManufacturers()
      } else {
        toast.error(result.error || "Грешка при обновяване на производител")
      }
    } catch (error) {
      console.error("Error updating manufacturer:", error)
      toast.error("Възникна неочаквана грешка")
    } finally {
      setSubmitting(false)
    }
  }

  const handleDeleteManufacturer = async () => {
    if (!selectedManufacturer) return

    setSubmitting(true)
    try {
      const response = await fetch(`/api/admin/manufacturers/${selectedManufacturer.manufacturer_id}`, {
        method: "DELETE",
      })

      const result = await response.json()

      if (result.success) {
        toast.success("Производителят е изтрит успешно")
        setIsDeleteDialogOpen(false)
        fetchManufacturers()
      } else {
        toast.error(result.error || "Грешка при изтриване на производител")
      }
    } catch (error) {
      console.error("Error deleting manufacturer:", error)
      toast.error("Възникна неочаквана грешка")
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-2xl font-bold tracking-tight">Производители</h1>
        <Button onClick={openAddDialog}>
          <PlusCircle className="mr-2 h-4 w-4" />
          Добави производител
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Управление на производители</span>
            <div className="relative w-64">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Търсене..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center items-center py-8">
              <Loader2 className="h-8 w-8 animate-spin text-yellow-500" />
            </div>
          ) : filteredManufacturers.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <Factory className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>
                {searchQuery
                  ? "Няма намерени производители за това търсене."
                  : "Няма производители. Добавете първия производител."}
              </p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-20">Лого</TableHead>
                  <TableHead>Име</TableHead>
                  <TableHead className="w-24">Подредба</TableHead>
                  <TableHead className="text-right w-32">Действия</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredManufacturers.map((manufacturer) => (
                  <TableRow key={manufacturer.manufacturer_id}>
                    <TableCell>
                      <div className="w-12 h-12 relative rounded overflow-hidden bg-gray-100 flex items-center justify-center">
                        {manufacturer.image ? (
                          <Image
                            src={manufacturer.image || "/placeholder.svg"}
                            alt={manufacturer.name}
                            fill
                            className="object-contain p-1"
                            sizes="48px"
                          />
                        ) : (
                          <Factory className="h-6 w-6 text-gray-400" />
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="font-medium">{manufacturer.name}</TableCell>
                    <TableCell>{manufacturer.sort_order}</TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="icon" onClick={() => openEditDialog(manufacturer)}>
                        <Pencil className="h-4 w-4" />
                        <span className="sr-only">Редактирай</span>
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => openDeleteDialog(manufacturer)}>
                        <Trash2 className="h-4 w-4" />
                        <span className="sr-only">Изтрий</span>
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Add Manufacturer Dialog */}
      <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Добави производител</DialogTitle>
            <DialogDescription>Добавете нов производител към системата.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleAddManufacturer}>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="name">Име на производител *</Label>
                <Input
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  placeholder="Въведете име..."
                  required
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="sort_order">Подредба</Label>
                <Input
                  id="sort_order"
                  name="sort_order"
                  type="number"
                  value={formData.sort_order}
                  onChange={handleInputChange}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="image">Лого (изображение)</Label>
                <Input id="image" type="file" accept="image/*" onChange={handleImageChange} />
                {imagePreview && (
                  <div className="mt-2 relative w-full h-32 rounded border overflow-hidden bg-gray-50 flex items-center justify-center">
                    <Image
                      src={imagePreview || "/placeholder.svg"}
                      alt="Preview"
                      fill
                      className="object-contain p-2"
                      sizes="400px"
                    />
                  </div>
                )}
              </div>
              <div className="grid gap-2">
                <Label htmlFor="image_url">Или въведете URL на изображение</Label>
                <Input
                  id="image_url"
                  name="image"
                  value={formData.image}
                  onChange={handleInputChange}
                  placeholder="https://example.com/logo.png"
                />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsAddDialogOpen(false)} disabled={submitting}>
                Отказ
              </Button>
              <Button type="submit" disabled={submitting}>
                {submitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Добавяне...
                  </>
                ) : (
                  "Добави"
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Edit Manufacturer Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Редактирай производител</DialogTitle>
            <DialogDescription>Обновете данните на производителя.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleEditManufacturer}>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="edit-name">Име на производител *</Label>
                <Input
                  id="edit-name"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  placeholder="Въведете име..."
                  required
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="edit-sort_order">Подредба</Label>
                <Input
                  id="edit-sort_order"
                  name="sort_order"
                  type="number"
                  value={formData.sort_order}
                  onChange={handleInputChange}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="edit-image">Ново лого (оставете празно за запазване на текущото)</Label>
                <Input id="edit-image" type="file" accept="image/*" onChange={handleImageChange} />
                {imagePreview && (
                  <div className="mt-2 relative w-full h-32 rounded border overflow-hidden bg-gray-50 flex items-center justify-center">
                    <Image
                      src={imagePreview || "/placeholder.svg"}
                      alt="Preview"
                      fill
                      className="object-contain p-2"
                      sizes="400px"
                    />
                  </div>
                )}
              </div>
              <div className="grid gap-2">
                <Label htmlFor="edit-image_url">Или въведете URL на изображение</Label>
                <Input
                  id="edit-image_url"
                  name="image"
                  value={formData.image}
                  onChange={handleInputChange}
                  placeholder="https://example.com/logo.png"
                />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsEditDialogOpen(false)} disabled={submitting}>
                Отказ
              </Button>
              <Button type="submit" disabled={submitting}>
                {submitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Обновяване...
                  </>
                ) : (
                  "Запази"
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Manufacturer Confirmation */}
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Сигурни ли сте?</AlertDialogTitle>
            <AlertDialogDescription>
              Това ще изтрие производителя &quot;{selectedManufacturer?.name}&quot; завинаги. Това действие не може да
              бъде отменено.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={submitting}>Отказ</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteManufacturer}
              disabled={submitting}
              className="bg-red-600 hover:bg-red-700"
            >
              {submitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Изтриване...
                </>
              ) : (
                "Изтрий"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
