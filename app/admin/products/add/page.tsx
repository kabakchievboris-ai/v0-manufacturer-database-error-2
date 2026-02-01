"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ArrowLeft, Loader2, Save } from "lucide-react"
import { toast } from "sonner"
import Link from "next/link"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

export default function AddProduct() {
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")
  const [nextId, setNextId] = useState(null)
  const [categories, setCategories] = useState([])
  const [manufacturers, setManufacturers] = useState([])
  const [stockStatuses, setStockStatuses] = useState([
    { id: "1", name: "В наличност" },
    { id: "2", name: "Изчерпан" },
    { id: "3", name: "Предварителна поръчка" },
  ])
  const [weightClasses, setWeightClasses] = useState([
    { id: "1", name: "Килограм" },
    { id: "2", name: "Грам" },
  ])
  const [lengthClasses, setLengthClasses] = useState([
    { id: "1", name: "Сантиметър" },
    { id: "2", name: "Милиметър" },
  ])
  const [taxClasses, setTaxClasses] = useState([
    { id: "0", name: "Без данък" },
    { id: "1", name: "Облагаеми стоки" },
  ])

  // Пълни данни за формуляра с всички полета
  const [formData, setFormData] = useState({
    product_id: "",
    model: "",
    sku: "",
    upc: "",
    ean: "",
    jan: "",
    isbn: "",
    mpn: "",
    location: "",
    quantity: "0",
    stock_status_id: "1",
    image: "",
    manufacturer_id: "0",
    shipping: "1",
    price: "0",
    points: "0",
    tax_class_id: "0",
    date_available: new Date().toISOString().split("T")[0],
    weight: "0",
    weight_class_id: "1",
    length: "0",
    width: "0",
    height: "0",
    length_class_id: "1",
    subtract: "1",
    minimum: "1",
    sort_order: "0",
    status: "1",
    viewed: "0",
    name_bg: "",
    description_bg: "",
    tag: "",
    meta_title: "",
    meta_description: "",
    meta_keyword: "",
    product_category: "",
    product_categories: [],
    main_category_id: "0",
  })

  const router = useRouter()

  // Зареждане на всички необходими данни при монтиране на компонента
  useEffect(() => {
    const initialize = async () => {
      try {
        setLoading(true)

        // Зареждане на следващото ID на продукт
        const idRes = await fetch("/api/admin/products/next-id")
        const idData = await idRes.json()

        if (idData.success && idData.next_id) {
          setNextId(idData.next_id)
          setFormData((prev) => ({
            ...prev,
            product_id: idData.next_id.toString(),
          }))
        }

        // Зареждане на категории
        try {
          const catRes = await fetch("/api/admin/categories/list")
          const catData = await catRes.json()
          if (catData.success && catData.categories) {
            setCategories(catData.categories)
          }
        } catch (error) {
          console.error("Грешка при зареждане на категории:", error)
        }

        // Зареждане на производители
        try {
          const manuRes = await fetch("/api/brands")
          const manuData = await manuRes.json()
          if (manuData.success && manuData.data) {
            setManufacturers(
              manuData.data.map((brand) => ({
                manufacturer_id: brand.name,
                name: brand.name,
              })),
            )
          }
        } catch (error) {
          console.error("Грешка при зареждане на производители:", error)
        }
      } catch (error) {
        console.error("Грешка при инициализиране:", error)
        setError("Неуспешно инициализиране на формуляра. Моля, опитайте отново.")
      } finally {
        setLoading(false)
      }
    }

    initialize()
  }, [])

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData({
      ...formData,
      [name]: value,
    })
  }

  const handleSelectChange = (name, value) => {
    setFormData({
      ...formData,
      [name]: value,
    })
  }

  const handleSwitchChange = (name, checked) => {
    setFormData({
      ...formData,
      [name]: checked ? "1" : "0",
    })
  }

  const handleCategoryChange = (categoryId, checked) => {
    if (checked) {
      // Добавяне към избраните категории
      const updatedCategories = [...formData.product_categories, categoryId]
      setFormData({
        ...formData,
        product_categories: updatedCategories,
        // Задаване като основна категория, ако е първата избрана
        main_category_id: formData.main_category_id === "0" ? categoryId : formData.main_category_id,
      })
    } else {
      // Премахване от избраните категории
      const updatedCategories = formData.product_categories.filter((id) => id !== categoryId)
      setFormData({
        ...formData,
        product_categories: updatedCategories,
        // Нулиране на основната категория, ако е била премахната
        main_category_id:
          formData.main_category_id === categoryId ? updatedCategories[0] || "0" : formData.main_category_id,
      })
    }
  }

  const handleMainCategoryChange = (categoryId) => {
    setFormData({
      ...formData,
      main_category_id: categoryId,
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError("")

    try {
      setSaving(true)

      // Валидиране на задължителните полета
      if (!formData.product_id || !formData.name_bg || !formData.model) {
        setError("ID на продукта, име и модел са задължителни")
        toast.error("ID на продукта, име и модел са задължителни")
        setSaving(false)
        return
      }

      // Форматиране на полето product_category от избраните категории
      let productCategory = ""
      if (formData.product_categories.length > 0) {
        // Вземане на имената на категориите за избраните ID-та
        const selectedCategories = categories.filter((cat) => formData.product_categories.includes(cat.category_id))

        // Създаване на низ с категории
        productCategory = selectedCategories.map((cat) => cat.name_bg || cat.name).join(" | ")
      }

      // Подготовка на данните за изпращане
      const dataToSubmit = {
        ...formData,
        product_category: productCategory,
        date_added: new Date().toISOString(),
        date_modified: new Date().toISOString(),
      }

      console.log("Изпращане на данни за продукт:", dataToSubmit)

      const response = await fetch("/api/admin/products/complete-add", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(dataToSubmit),
      })

      const data = await response.json()
      console.log("Отговор от API:", data)

      if (!response.ok) {
        throw new Error(data.error || "Неуспешно добавяне на продукт")
      }

      if (data.success) {
        toast.success("Продуктът е добавен успешно!")
        router.push("/admin/products")
      } else {
        throw new Error(data.error || "Неуспешно добавяне на продукт")
      }
    } catch (error) {
      console.error("Грешка при добавяне на продукт:", error)
      setError(error instanceof Error ? error.message : "Възникна грешка")
      toast.error(error instanceof Error ? error.message : "Възникна грешка")
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center p-8">
        <Loader2 className="h-12 w-12 animate-spin text-yellow-400" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/admin/products">
            <Button variant="outline">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Назад
            </Button>
          </Link>
          <h1 className="text-2xl font-bold tracking-tight">Добавяне на нов продукт</h1>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded relative" role="alert">
          <strong className="font-bold">Грешка: </strong>
          <span className="block sm:inline">{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <Tabs defaultValue="general">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="general">Общи</TabsTrigger>
            <TabsTrigger value="data">Данни</TabsTrigger>
            <TabsTrigger value="links">Връзки</TabsTrigger>
            <TabsTrigger value="attribute">Атрибути</TabsTrigger>
            <TabsTrigger value="option">Опции</TabsTrigger>
          </TabsList>

          {/* Общи */}
          <TabsContent value="general" className="space-y-4 mt-4">
            <Card>
              <CardHeader>
                <CardTitle>Обща информация</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="name_bg">
                      Име на продукта <span className="text-red-500">*</span>
                    </Label>
                    <Input id="name_bg" name="name_bg" value={formData.name_bg} onChange={handleInputChange} required />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="meta_title">Мета таг заглавие</Label>
                    <Input id="meta_title" name="meta_title" value={formData.meta_title} onChange={handleInputChange} />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description_bg">Описание</Label>
                  <Textarea
                    id="description_bg"
                    name="description_bg"
                    value={formData.description_bg}
                    onChange={handleInputChange}
                    rows={6}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="meta_description">Мета таг описание</Label>
                    <Textarea
                      id="meta_description"
                      name="meta_description"
                      value={formData.meta_description}
                      onChange={handleInputChange}
                      rows={3}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="meta_keyword">Мета таг ключови думи</Label>
                    <Textarea
                      id="meta_keyword"
                      name="meta_keyword"
                      value={formData.meta_keyword}
                      onChange={handleInputChange}
                      rows={3}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="tag">Тагове на продукта</Label>
                  <Input
                    id="tag"
                    name="tag"
                    value={formData.tag}
                    onChange={handleInputChange}
                    placeholder="Разделете таговете със запетаи"
                  />
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Данни */}
          <TabsContent value="data" className="space-y-4 mt-4">
            <Card>
              <CardHeader>
                <CardTitle>Данни за продукта</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="model">
                      Модел <span className="text-red-500">*</span>
                    </Label>
                    <Input id="model" name="model" value={formData.model} onChange={handleInputChange} required />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="sku">SKU</Label>
                    <Input id="sku" name="sku" value={formData.sku} onChange={handleInputChange} />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="upc">UPC</Label>
                    <Input id="upc" name="upc" value={formData.upc} onChange={handleInputChange} />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="ean">EAN</Label>
                    <Input id="ean" name="ean" value={formData.ean} onChange={handleInputChange} />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="jan">JAN</Label>
                    <Input id="jan" name="jan" value={formData.jan} onChange={handleInputChange} />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="isbn">ISBN</Label>
                    <Input id="isbn" name="isbn" value={formData.isbn} onChange={handleInputChange} />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="mpn">MPN</Label>
                    <Input id="mpn" name="mpn" value={formData.mpn} onChange={handleInputChange} />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="location">Местоположение</Label>
                    <Input id="location" name="location" value={formData.location} onChange={handleInputChange} />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="price">Цена</Label>
                    <Input
                      id="price"
                      name="price"
                      type="number"
                      step="0.01"
                      min="0"
                      value={formData.price}
                      onChange={handleInputChange}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="tax_class_id">Данъчен клас</Label>
                    <Select
                      value={formData.tax_class_id}
                      onValueChange={(value) => handleSelectChange("tax_class_id", value)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Изберете данъчен клас" />
                      </SelectTrigger>
                      <SelectContent>
                        {taxClasses.map((taxClass) => (
                          <SelectItem key={taxClass.id} value={taxClass.id}>
                            {taxClass.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="quantity">Количество</Label>
                    <Input
                      id="quantity"
                      name="quantity"
                      type="number"
                      min="0"
                      value={formData.quantity}
                      onChange={handleInputChange}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="minimum">Минимално количество</Label>
                    <Input
                      id="minimum"
                      name="minimum"
                      type="number"
                      min="1"
                      value={formData.minimum}
                      onChange={handleInputChange}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="stock_status_id">Статус на наличност</Label>
                    <Select
                      value={formData.stock_status_id}
                      onValueChange={(value) => handleSelectChange("stock_status_id", value)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Изберете статус на наличност" />
                      </SelectTrigger>
                      <SelectContent>
                        {stockStatuses.map((status) => (
                          <SelectItem key={status.id} value={status.id}>
                            {status.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="date_available">Дата на наличност</Label>
                    <Input
                      id="date_available"
                      name="date_available"
                      type="date"
                      value={formData.date_available}
                      onChange={handleInputChange}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Размери (Д × Ш × В)</Label>
                  <div className="grid grid-cols-3 gap-2">
                    <Input
                      id="length"
                      name="length"
                      type="number"
                      min="0"
                      step="0.01"
                      placeholder="Дължина"
                      value={formData.length}
                      onChange={handleInputChange}
                    />
                    <Input
                      id="width"
                      name="width"
                      type="number"
                      min="0"
                      step="0.01"
                      placeholder="Ширина"
                      value={formData.width}
                      onChange={handleInputChange}
                    />
                    <Input
                      id="height"
                      name="height"
                      type="number"
                      min="0"
                      step="0.01"
                      placeholder="Височина"
                      value={formData.height}
                      onChange={handleInputChange}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="length_class_id">Клас дължина</Label>
                    <Select
                      value={formData.length_class_id}
                      onValueChange={(value) => handleSelectChange("length_class_id", value)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Изберете клас дължина" />
                      </SelectTrigger>
                      <SelectContent>
                        {lengthClasses.map((lengthClass) => (
                          <SelectItem key={lengthClass.id} value={lengthClass.id}>
                            {lengthClass.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="weight_class_id">Клас тегло</Label>
                    <Select
                      value={formData.weight_class_id}
                      onValueChange={(value) => handleSelectChange("weight_class_id", value)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Изберете клас тегло" />
                      </SelectTrigger>
                      <SelectContent>
                        {weightClasses.map((weightClass) => (
                          <SelectItem key={weightClass.id} value={weightClass.id}>
                            {weightClass.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="weight">Тегло</Label>
                    <Input
                      id="weight"
                      name="weight"
                      type="number"
                      min="0"
                      step="0.01"
                      value={formData.weight}
                      onChange={handleInputChange}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="sort_order">Ред на сортиране</Label>
                    <Input
                      id="sort_order"
                      name="sort_order"
                      type="number"
                      min="0"
                      value={formData.sort_order}
                      onChange={handleInputChange}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="image">URL на изображение</Label>
                  <Input id="image" name="image" value={formData.image} onChange={handleInputChange} />
                  {formData.image && (
                    <div className="mt-2">
                      <p className="text-sm text-gray-500 mb-2">Преглед на изображението:</p>
                      <img
                        src={formData.image || "/placeholder.svg"}
                        alt="Продукт"
                        className="max-w-[200px] max-h-[200px] object-contain border rounded"
                        onError={(e) => {
                          e.target.src = "/diverse-products-still-life.png"
                        }}
                      />
                    </div>
                  )}
                </div>

                <div className="space-y-4">
                  <div className="flex items-center space-x-2">
                    <Switch
                      id="status"
                      checked={formData.status === "1"}
                      onCheckedChange={(checked) => handleSwitchChange("status", checked)}
                    />
                    <Label htmlFor="status">Статус (Активен/Неактивен)</Label>
                  </div>

                  <div className="flex items-center space-x-2">
                    <Switch
                      id="shipping"
                      checked={formData.shipping === "1"}
                      onCheckedChange={(checked) => handleSwitchChange("shipping", checked)}
                    />
                    <Label htmlFor="shipping">Изисква доставка</Label>
                  </div>

                  <div className="flex items-center space-x-2">
                    <Switch
                      id="subtract"
                      checked={formData.subtract === "1"}
                      onCheckedChange={(checked) => handleSwitchChange("subtract", checked)}
                    />
                    <Label htmlFor="subtract">Изваждане от наличност</Label>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="product_id">
                    ID на продукта <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="product_id"
                    name="product_id"
                    value={formData.product_id}
                    onChange={handleInputChange}
                    required
                  />
                  <p className="text-sm text-gray-500">
                    Автоматично генерирано ID: {nextId}. Променете само ако знаете какво правите.
                  </p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Връзки */}
          <TabsContent value="links" className="space-y-4 mt-4">
            <Card>
              <CardHeader>
                <CardTitle>Връзки на продукта</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="manufacturer">Производител</Label>
                  <Select
                    value={formData.manufacturer_id}
                    onValueChange={(value) => handleSelectChange("manufacturer_id", value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Изберете производител" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="0">Няма</SelectItem>
                      {manufacturers.map((manufacturer) => (
                        <SelectItem key={manufacturer.manufacturer_id} value={manufacturer.manufacturer_id}>
                          {manufacturer.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-4">
                  <Label>Категории</Label>
                  <div className="border rounded-md p-4 max-h-60 overflow-y-auto">
                    {categories.length > 0 ? (
                      <div className="space-y-2">
                        {categories.map((category) => (
                          <div key={category.category_id} className="flex items-center space-x-2">
                            <input
                              type="checkbox"
                              id={`category-${category.category_id}`}
                              checked={formData.product_categories.includes(category.category_id)}
                              onChange={(e) => handleCategoryChange(category.category_id, e.target.checked)}
                              className="rounded border-gray-300"
                            />
                            <Label htmlFor={`category-${category.category_id}`} className="cursor-pointer">
                              {category.name_bg || category.name}
                            </Label>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-gray-500">Няма налични категории</p>
                    )}
                  </div>
                </div>

                {formData.product_categories.length > 0 && (
                  <div className="space-y-2">
                    <Label htmlFor="main_category">Основна категория</Label>
                    <Select
                      value={formData.main_category_id}
                      onValueChange={(value) => handleMainCategoryChange(value)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Изберете основна категория" />
                      </SelectTrigger>
                      <SelectContent>
                        {formData.product_categories.map((categoryId) => {
                          const category = categories.find((c) => c.category_id === categoryId)
                          return (
                            <SelectItem key={categoryId} value={categoryId}>
                              {category ? category.name_bg || category.name : categoryId}
                            </SelectItem>
                          )
                        })}
                      </SelectContent>
                    </Select>
                    <p className="text-sm text-gray-500">
                      Това е основната категория, в която ще се показва продуктът.
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Атрибути */}
          <TabsContent value="attribute" className="space-y-4 mt-4">
            <Card>
              <CardHeader>
                <CardTitle>Атрибути на продукта</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-500">
                  Функционалността за атрибути ще бъде имплементирана в бъдеща актуализация.
                </p>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Опции */}
          <TabsContent value="option" className="space-y-4 mt-4">
            <Card>
              <CardHeader>
                <CardTitle>Опции на продукта</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-500">Функционалността за опции ще бъде имплементирана в бъдеща актуализация.</p>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        <div className="mt-6 flex justify-end">
          <Button type="submit" className="bg-yellow-500 hover:bg-yellow-600 text-white" disabled={saving}>
            {saving ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Създаване...
              </>
            ) : (
              <>
                <Save className="mr-2 h-4 w-4" />
                Създай продукт
              </>
            )}
          </Button>
        </div>
      </form>
    </div>
  )
}
