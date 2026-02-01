"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Loader2, Plus, Edit, Trash2, RefreshCw, ChevronRight, ChevronDown } from "lucide-react"
import { toast } from "sonner"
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
import { Badge } from "@/components/ui/badge"
import { NewMainCategoryDialog } from "@/components/admin/new-main-category-dialog"
import { EditMainCategoryDialog } from "@/components/admin/edit-main-category-dialog"
import { NewSubCategoryDialog } from "@/components/admin/new-sub-category-dialog"
import { EditSubCategoryDialog } from "@/components/admin/edit-sub-category-dialog"
import { NewSubSubCategoryDialog } from "@/components/admin/new-sub-sub-category-dialog"
import { EditSubSubCategoryDialog } from "@/components/admin/edit-sub-sub-category-dialog"

interface SubSubCategory {
  sub_sub_category_id: number
  sub_category_id: number
  name_bg: string
  description_bg?: string
  image?: string
  status: boolean
  sort_order: number
}

interface SubCategory {
  sub_category_id: number
  main_category_id: number
  name_bg: string
  description_bg?: string
  image?: string
  status: boolean
  sort_order: number
  sub_sub_categories: SubSubCategory[]
}

interface MainCategory {
  main_category_id: number
  name_bg: string
  description_bg?: string
  image?: string
  status: boolean
  sort_order: number
  sub_categories: SubCategory[]
}

export default function CategoriesPage() {
  const [categories, setCategories] = useState<MainCategory[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [expandedMain, setExpandedMain] = useState<Set<number>>(new Set())
  const [expandedSub, setExpandedSub] = useState<Set<number>>(new Set())

  // Dialog states
  const [isNewMainDialogOpen, setIsNewMainDialogOpen] = useState(false)
  const [isEditMainDialogOpen, setIsEditMainDialogOpen] = useState(false)
  const [selectedMainId, setSelectedMainId] = useState<number | null>(null)

  const [isNewSubDialogOpen, setIsNewSubDialogOpen] = useState(false)
  const [isEditSubDialogOpen, setIsEditSubDialogOpen] = useState(false)
  const [selectedSubId, setSelectedSubId] = useState<number | null>(null)
  const [selectedMainForSub, setSelectedMainForSub] = useState<number | null>(null)

  const [isNewSubSubDialogOpen, setIsNewSubSubDialogOpen] = useState(false)
  const [isEditSubSubDialogOpen, setIsEditSubSubDialogOpen] = useState(false)
  const [selectedSubSubId, setSelectedSubSubId] = useState<number | null>(null)
  const [selectedSubForSubSub, setSelectedSubForSubSub] = useState<number | null>(null)

  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<{ type: string; id: number; name: string } | null>(null)

  const fetchCategories = async () => {
    setIsLoading(true)
    try {
      const response = await fetch("/api/admin/hierarchical-categories")
      const data = await response.json()
      if (data.success) {
        setCategories(data.categories)
      } else {
        toast.error(data.error || "Failed to load categories")
      }
    } catch (error) {
      console.error("Error fetching categories:", error)
      toast.error("Failed to load categories")
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchCategories()
  }, [])

  const toggleMainExpanded = (id: number) => {
    const newSet = new Set(expandedMain)
    if (newSet.has(id)) {
      newSet.delete(id)
    } else {
      newSet.add(id)
    }
    setExpandedMain(newSet)
  }

  const toggleSubExpanded = (id: number) => {
    const newSet = new Set(expandedSub)
    if (newSet.has(id)) {
      newSet.delete(id)
    } else {
      newSet.add(id)
    }
    setExpandedSub(newSet)
  }

  const handleDelete = async () => {
    if (!deleteTarget) return

    try {
      let endpoint = ""
      if (deleteTarget.type === "main") {
        endpoint = `/api/admin/main-categories/${deleteTarget.id}`
      } else if (deleteTarget.type === "sub") {
        endpoint = `/api/admin/sub-categories/${deleteTarget.id}`
      } else if (deleteTarget.type === "sub-sub") {
        endpoint = `/api/admin/sub-sub-categories/${deleteTarget.id}`
      }

      const response = await fetch(endpoint, { method: "DELETE" })
      const data = await response.json()

      if (data.success) {
        toast.success("Category deleted successfully")
        fetchCategories()
      } else {
        toast.error(data.error || "Failed to delete category")
      }
    } catch (error) {
      console.error("Error deleting category:", error)
      toast.error("Failed to delete category")
    } finally {
      setIsDeleteDialogOpen(false)
      setDeleteTarget(null)
    }
  }

  return (
    <div className="container mx-auto py-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Hierarchical Categories</h1>
        <div className="flex gap-2">
          <Button onClick={fetchCategories} variant="outline">
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
          <Button
            onClick={() => setIsNewMainDialogOpen(true)}
            className="bg-yellow-400 hover:bg-yellow-500 text-gray-800"
          >
            <Plus className="mr-2 h-4 w-4" />
            New Main Category
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Category Hierarchy</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex justify-center items-center py-8">
              <Loader2 className="h-8 w-8 animate-spin text-yellow-400" />
            </div>
          ) : categories.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <p>No categories found. Create your first main category!</p>
            </div>
          ) : (
            <div className="space-y-2">
              {categories.map((mainCat) => (
                <div key={mainCat.main_category_id} className="border rounded-lg">
                  {/* Main Category */}
                  <div className="flex items-center justify-between p-4 bg-gray-50 hover:bg-gray-100">
                    <div className="flex items-center gap-2 flex-1">
                      <button
                        onClick={() => toggleMainExpanded(mainCat.main_category_id)}
                        className="p-1 hover:bg-gray-200 rounded"
                      >
                        {expandedMain.has(mainCat.main_category_id) ? (
                          <ChevronDown className="h-4 w-4" />
                        ) : (
                          <ChevronRight className="h-4 w-4" />
                        )}
                      </button>
                      <span className="font-semibold">{mainCat.name_bg}</span>
                      <Badge variant={mainCat.status ? "default" : "secondary"}>
                        {mainCat.status ? "Active" : "Inactive"}
                      </Badge>
                      <span className="text-sm text-gray-500">({mainCat.sub_categories.length} sub-categories)</span>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setSelectedMainForSub(mainCat.main_category_id)
                          setIsNewSubDialogOpen(true)
                        }}
                      >
                        <Plus className="h-4 w-4 mr-1" />
                        Add Sub
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setSelectedMainId(mainCat.main_category_id)
                          setIsEditMainDialogOpen(true)
                        }}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        className="text-red-500 bg-transparent"
                        onClick={() => {
                          setDeleteTarget({ type: "main", id: mainCat.main_category_id, name: mainCat.name_bg })
                          setIsDeleteDialogOpen(true)
                        }}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>

                  {/* Sub Categories */}
                  {expandedMain.has(mainCat.main_category_id) && mainCat.sub_categories.length > 0 && (
                    <div className="ml-8 border-l-2 border-gray-200">
                      {mainCat.sub_categories.map((subCat) => (
                        <div key={subCat.sub_category_id}>
                          <div className="flex items-center justify-between p-3 hover:bg-gray-50">
                            <div className="flex items-center gap-2 flex-1">
                              <button
                                onClick={() => toggleSubExpanded(subCat.sub_category_id)}
                                className="p-1 hover:bg-gray-200 rounded"
                              >
                                {expandedSub.has(subCat.sub_category_id) ? (
                                  <ChevronDown className="h-3 w-3" />
                                ) : (
                                  <ChevronRight className="h-3 w-3" />
                                )}
                              </button>
                              <span className="text-sm font-medium">{subCat.name_bg}</span>
                              <Badge variant={subCat.status ? "default" : "secondary"} className="text-xs">
                                {subCat.status ? "Active" : "Inactive"}
                              </Badge>
                              <span className="text-xs text-gray-500">
                                ({subCat.sub_sub_categories.length} sub-sub)
                              </span>
                            </div>
                            <div className="flex gap-2">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => {
                                  setSelectedSubForSubSub(subCat.sub_category_id)
                                  setIsNewSubSubDialogOpen(true)
                                }}
                              >
                                <Plus className="h-3 w-3 mr-1" />
                                Add Sub-Sub
                              </Button>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => {
                                  setSelectedSubId(subCat.sub_category_id)
                                  setIsEditSubDialogOpen(true)
                                }}
                              >
                                <Edit className="h-3 w-3" />
                              </Button>
                              <Button
                                variant="outline"
                                size="sm"
                                className="text-red-500 bg-transparent"
                                onClick={() => {
                                  setDeleteTarget({ type: "sub", id: subCat.sub_category_id, name: subCat.name_bg })
                                  setIsDeleteDialogOpen(true)
                                }}
                              >
                                <Trash2 className="h-3 w-3" />
                              </Button>
                            </div>
                          </div>

                          {/* Sub-Sub Categories */}
                          {expandedSub.has(subCat.sub_category_id) && subCat.sub_sub_categories.length > 0 && (
                            <div className="ml-8 border-l-2 border-gray-200">
                              {subCat.sub_sub_categories.map((subSubCat) => (
                                <div
                                  key={subSubCat.sub_sub_category_id}
                                  className="flex items-center justify-between p-2 pl-4 hover:bg-gray-50"
                                >
                                  <div className="flex items-center gap-2 flex-1">
                                    <span className="text-xs">{subSubCat.name_bg}</span>
                                    <Badge variant={subSubCat.status ? "default" : "secondary"} className="text-xs">
                                      {subSubCat.status ? "Active" : "Inactive"}
                                    </Badge>
                                    {subSubCat.image && (
                                      <Badge variant="outline" className="text-xs">
                                        Has Image
                                      </Badge>
                                    )}
                                  </div>
                                  <div className="flex gap-2">
                                    <Button
                                      variant="outline"
                                      size="sm"
                                      onClick={() => {
                                        setSelectedSubSubId(subSubCat.sub_sub_category_id)
                                        setIsEditSubSubDialogOpen(true)
                                      }}
                                    >
                                      <Edit className="h-3 w-3" />
                                    </Button>
                                    <Button
                                      variant="outline"
                                      size="sm"
                                      className="text-red-500 bg-transparent"
                                      onClick={() => {
                                        setDeleteTarget({
                                          type: "sub-sub",
                                          id: subSubCat.sub_sub_category_id,
                                          name: subSubCat.name_bg,
                                        })
                                        setIsDeleteDialogOpen(true)
                                      }}
                                    >
                                      <Trash2 className="h-3 w-3" />
                                    </Button>
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Dialogs */}
      <NewMainCategoryDialog
        open={isNewMainDialogOpen}
        onOpenChange={setIsNewMainDialogOpen}
        onCategoryCreated={fetchCategories}
      />

      {selectedMainId && (
        <EditMainCategoryDialog
          open={isEditMainDialogOpen}
          onOpenChange={setIsEditMainDialogOpen}
          onCategoryUpdated={fetchCategories}
          categoryId={selectedMainId}
        />
      )}

      <NewSubCategoryDialog
        open={isNewSubDialogOpen}
        onOpenChange={(open) => {
          setIsNewSubDialogOpen(open)
          if (!open) {
            setSelectedMainForSub(null)
          }
        }}
        onCategoryCreated={fetchCategories}
        mainCategoryId={selectedMainForSub ?? undefined}
      />

      {selectedSubId && (
        <EditSubCategoryDialog
          open={isEditSubDialogOpen}
          onOpenChange={setIsEditSubDialogOpen}
          onCategoryUpdated={fetchCategories}
          categoryId={selectedSubId}
        />
      )}

      <NewSubSubCategoryDialog
        open={isNewSubSubDialogOpen}
        onOpenChange={(open) => {
          setIsNewSubSubDialogOpen(open)
          if (!open) {
            setSelectedSubForSubSub(null)
          }
        }}
        onCategoryCreated={fetchCategories}
        subCategoryId={selectedSubForSubSub || 0}
      />

      {selectedSubSubId && (
        <EditSubSubCategoryDialog
          open={isEditSubSubDialogOpen}
          onOpenChange={setIsEditSubSubDialogOpen}
          onCategoryUpdated={fetchCategories}
          categoryId={selectedSubSubId}
        />
      )}

      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete "{deleteTarget?.name}". This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction className="bg-red-500 hover:bg-red-600 text-white" onClick={handleDelete}>
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
