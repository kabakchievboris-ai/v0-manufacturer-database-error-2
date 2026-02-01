"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { useToast } from "@/components/ui/use-toast"
import { ArrowLeft, Plus, Trash2, Edit2 } from "lucide-react"

export default function AddressesPage() {
  const router = useRouter()
  const { toast } = useToast()

  // Sample addresses - in a real app, these would come from your database
  const [addresses, setAddresses] = useState([
    {
      id: 1,
      name: "Домашен адрес",
      recipient: "Иван Иванов",
      phone: "+359 888 123 456",
      address: "ул. Васил Левски 25",
      city: "София",
      postalCode: "1000",
      isDefault: true,
    },
  ])

  const [isAddingNew, setIsAddingNew] = useState(false)
  const [editingAddressId, setEditingAddressId] = useState(null)

  const [formData, setFormData] = useState({
    name: "",
    recipient: "",
    phone: "",
    address: "",
    city: "",
    postalCode: "",
    isDefault: false,
  })

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }))
  }

  const handleAddNew = () => {
    setFormData({
      name: "",
      recipient: "",
      phone: "",
      address: "",
      city: "",
      postalCode: "",
      isDefault: false,
    })
    setIsAddingNew(true)
    setEditingAddressId(null)
  }

  const handleEdit = (address) => {
    setFormData({
      name: address.name,
      recipient: address.recipient,
      phone: address.phone,
      address: address.address,
      city: address.city,
      postalCode: address.postalCode,
      isDefault: address.isDefault,
    })
    setEditingAddressId(address.id)
    setIsAddingNew(false)
  }

  const handleDelete = (id) => {
    setAddresses(addresses.filter((address) => address.id !== id))
    toast({
      title: "Адресът е изтрит",
      description: "Адресът беше успешно премахнат от вашия списък.",
    })
  }

  const handleSubmit = (e) => {
    e.preventDefault()

    if (editingAddressId) {
      // Update existing address
      setAddresses(
        addresses.map((address) => (address.id === editingAddressId ? { ...formData, id: editingAddressId } : address)),
      )
      setEditingAddressId(null)
      toast({
        title: "Адресът е обновен",
        description: "Адресът беше успешно обновен.",
      })
    } else if (isAddingNew) {
      // Add new address
      const newId = Math.max(...addresses.map((a) => a.id), 0) + 1
      setAddresses([...addresses, { ...formData, id: newId }])
      setIsAddingNew(false)
      toast({
        title: "Адресът е добавен",
        description: "Новият адрес беше успешно добавен.",
      })
    }

    // Reset form
    setFormData({
      name: "",
      recipient: "",
      phone: "",
      address: "",
      city: "",
      postalCode: "",
      isDefault: false,
    })
  }

  const handleCancel = () => {
    setIsAddingNew(false)
    setEditingAddressId(null)
    setFormData({
      name: "",
      recipient: "",
      phone: "",
      address: "",
      city: "",
      postalCode: "",
      isDefault: false,
    })
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <Button variant="ghost" onClick={() => router.back()} className="mb-4 gap-2">
        <ArrowLeft className="h-4 w-4" />
        Назад
      </Button>

      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center mb-6">
        <h1 className="text-2xl sm:text-3xl font-bold mb-4 sm:mb-0">Адреси за доставка</h1>
        <Button onClick={handleAddNew} className="gap-2 self-start sm:self-auto">
          <Plus className="h-4 w-4" />
          Добави нов адрес
        </Button>
      </div>

      {(isAddingNew || editingAddressId) && (
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>{editingAddressId ? "Редактиране на адрес" : "Добавяне на нов адрес"}</CardTitle>
          </CardHeader>
          <form onSubmit={handleSubmit}>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Име на адреса</Label>
                <Input
                  id="name"
                  name="name"
                  placeholder="напр. Домашен адрес, Офис и т.н."
                  value={formData.name}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="recipient">Получател</Label>
                  <Input id="recipient" name="recipient" value={formData.recipient} onChange={handleChange} required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">Телефон</Label>
                  <Input id="phone" name="phone" type="tel" value={formData.phone} onChange={handleChange} required />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="address">Адрес</Label>
                <Textarea id="address" name="address" value={formData.address} onChange={handleChange} required />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="city">Град</Label>
                  <Input id="city" name="city" value={formData.city} onChange={handleChange} required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="postalCode">Пощенски код</Label>
                  <Input
                    id="postalCode"
                    name="postalCode"
                    value={formData.postalCode}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="isDefault"
                  name="isDefault"
                  checked={formData.isDefault}
                  onChange={handleChange}
                  className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                <Label htmlFor="isDefault">Направи този адрес по подразбиране</Label>
              </div>
            </CardContent>
            <CardFooter className="flex flex-col sm:flex-row justify-between gap-3">
              <Button type="button" variant="outline" onClick={handleCancel} className="w-full sm:w-auto">
                Отказ
              </Button>
              <Button type="submit" className="w-full sm:w-auto">
                {editingAddressId ? "Запази промените" : "Добави адрес"}
              </Button>
            </CardFooter>
          </form>
        </Card>
      )}

      <div className="space-y-4">
        {addresses.length === 0 ? (
          <Card>
            <CardContent className="p-6 text-center">
              <p className="text-gray-500">Нямате запазени адреси.</p>
              <Button onClick={handleAddNew} className="mt-4 gap-2">
                <Plus className="h-4 w-4" />
                Добави нов адрес
              </Button>
            </CardContent>
          </Card>
        ) : (
          addresses.map((address) => (
            <Card key={address.id}>
              <CardContent className="p-6">
                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start">
                  <div>
                    <h3 className="font-semibold text-lg flex flex-wrap items-center gap-2">
                      {address.name}
                      {address.isDefault && (
                        <span className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded">По подразбиране</span>
                      )}
                    </h3>
                    <p className="mt-2">{address.recipient}</p>
                    <p>{address.phone}</p>
                    <p className="mt-2">{address.address}</p>
                    <p>
                      {address.city}, {address.postalCode}
                    </p>
                  </div>
                  <div className="flex space-x-2 mt-4 sm:mt-0">
                    <Button variant="outline" size="sm" onClick={() => handleEdit(address)} className="gap-1">
                      <Edit2 className="h-4 w-4" />
                      <span className="hidden sm:inline">Редактирай</span>
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDelete(address.id)}
                      className="gap-1 text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200"
                    >
                      <Trash2 className="h-4 w-4" />
                      <span className="hidden sm:inline">Изтрий</span>
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  )
}
