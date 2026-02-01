"use client"

import { useState, useEffect } from "react"
import Image from "next/image"
import Link from "next/link"
import { Heart, Plus, Star, Trash2, Edit, ChevronDown, X, Check } from "lucide-react"
import { WalmartNavbar } from "@/components/walmart-navbar"
import { useCart } from "@/context/cart-context"
import { motion, AnimatePresence } from "framer-motion"
import {
  getCustomerLists,
  getListItems,
  createList,
  updateList,
  deleteList,
  removeItemFromList,
  getCustomerFavorites,
  removeFromFavorites,
  addItemToList,
} from "./actions"

export default function ListsPage() {
  const [activeTab, setActiveTab] = useState("lists")
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [showCreateListModal, setShowCreateListModal] = useState(false)
  const [newListName, setNewListName] = useState("")
  const [editingListId, setEditingListId] = useState<number | null>(null)
  const [editingListName, setEditingListName] = useState("")
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<number | null>(null)
  const [activeListId, setActiveListId] = useState<number | null>(null)
  const [showAddToListDropdown, setShowAddToListDropdown] = useState<number | null>(null)
  const { addToCart } = useCart()

  // State for database data
  const [lists, setLists] = useState<any[]>([])
  const [listItems, setListItems] = useState<Record<number, any[]>>({})
  const [favorites, setFavorites] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  // Mock customer ID (in a real app, this would come from authentication)
  const mockCustomerId = 1

  // Fetch lists and favorites on component mount
  useEffect(() => {
    const fetchData = async () => {
      if (isAuthenticated) {
        setLoading(true)

        // Fetch lists
        const listsResult = await getCustomerLists(mockCustomerId)
        if (listsResult.success) {
          setLists(listsResult.data)

          // Fetch items for each list
          const itemsData: Record<number, any[]> = {}
          for (const list of listsResult.data) {
            const itemsResult = await getListItems(list.list_id)
            if (itemsResult.success) {
              itemsData[list.list_id] = itemsResult.data
            }
          }
          setListItems(itemsData)
        }

        // Fetch favorites
        const favoritesResult = await getCustomerFavorites(mockCustomerId)
        if (favoritesResult.success) {
          setFavorites(favoritesResult.data)
        }

        setLoading(false)
      }
    }

    fetchData()
  }, [isAuthenticated])

  const handleSignIn = () => {
    setIsAuthenticated(true)
    // You could also redirect to the sign-in page if you want a real sign-in flow
    // router.push("/signin")
  }

  const handleCreateList = async () => {
    if (newListName.trim()) {
      const result = await createList(mockCustomerId, newListName.trim())
      if (result.success) {
        // Refresh lists
        const listsResult = await getCustomerLists(mockCustomerId)
        if (listsResult.success) {
          setLists(listsResult.data)
        }
        setNewListName("")
        setShowCreateListModal(false)
      }
    }
  }

  const handleSaveListEdit = async (listId: number) => {
    if (editingListName.trim()) {
      const result = await updateList(listId, editingListName.trim())
      if (result.success) {
        // Refresh lists
        const listsResult = await getCustomerLists(mockCustomerId)
        if (listsResult.success) {
          setLists(listsResult.data)
        }
        setEditingListId(null)
        setEditingListName("")
      }
    }
  }

  const handleDeleteList = async (listId: number) => {
    const result = await deleteList(listId)
    if (result.success) {
      // Refresh lists
      const listsResult = await getCustomerLists(mockCustomerId)
      if (listsResult.success) {
        setLists(listsResult.data)
      }
      setShowDeleteConfirm(null)
      if (activeListId === listId) {
        setActiveListId(null)
      }
    }
  }

  const handleRemoveFromList = async (listId: number, productId: number) => {
    const result = await removeItemFromList(listId, productId)
    if (result.success) {
      // Refresh list items
      const itemsResult = await getListItems(listId)
      if (itemsResult.success) {
        setListItems((prev) => ({
          ...prev,
          [listId]: itemsResult.data,
        }))
      }
    }
  }

  const handleRemoveFromFavorites = async (productId: number) => {
    const result = await removeFromFavorites(mockCustomerId, productId)
    if (result.success) {
      // Refresh favorites
      const favoritesResult = await getCustomerFavorites(mockCustomerId)
      if (favoritesResult.success) {
        setFavorites(favoritesResult.data)
      }
    }
  }

  const handleAddToList = async (listId: number, product: any) => {
    const result = await addItemToList(listId, product.product_id)
    if (result.success) {
      // Refresh list items
      const itemsResult = await getListItems(listId)
      if (itemsResult.success) {
        setListItems((prev) => ({
          ...prev,
          [listId]: itemsResult.data,
        }))
      }
      setShowAddToListDropdown(null)
    }
  }

  const handleAddToCart = (product: any) => {
    addToCart({
      id: product.product_id,
      name: product.name_bg,
      price: product.price,
      image: product.image,
      quantity: 1,
    })
  }

  // Helper function to format product data for display
  const formatProductForDisplay = (product: any) => {
    return {
      id: product.product_id,
      name: product.name_bg,
      desc: product.description_bg ? product.description_bg.substring(0, 100) : "",
      price: Number.parseFloat(product.price),
      originalPrice: product.price_special ? Number.parseFloat(product.price) : undefined,
      perOz: product.price_per_unit || null,
      rating: product.rating || 4.2,
      reviews: product.reviews || 120,
      image: product.image || "/placeholder.svg?height=200&width=200&text=Product",
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <WalmartNavbar />

      <main className="container mx-auto px-4 py-6">
        <h1 className="text-2xl font-bold text-gray-800 mb-6">My Lists</h1>

        {/* Tabs */}
        <div className="border-b mb-8">
          <div className="flex space-x-8">
            <Link href="/reorder">
              <button
                className={`pb-3 px-1 font-medium ${
                  activeTab === "reorder"
                    ? "text-[#0071DC] border-b-2 border-[#0071DC]"
                    : "text-gray-600 hover:text-gray-800"
                }`}
                onClick={() => setActiveTab("reorder")}
              >
                Reorder
              </button>
            </Link>
            <button
              className={`pb-3 px-1 font-medium ${
                activeTab === "lists"
                  ? "text-[#0071DC] border-b-2 border-[#0071DC]"
                  : "text-gray-600 hover:text-gray-800"
              }`}
              onClick={() => setActiveTab("lists")}
            >
              Lists
            </button>
            <button
              className={`pb-3 px-1 font-medium ${
                activeTab === "registries"
                  ? "text-[#0071DC] border-b-2 border-[#0071DC]"
                  : "text-gray-600 hover:text-gray-800"
              }`}
              onClick={() => setActiveTab("registries")}
            >
              Registries
            </button>
          </div>
        </div>

        {!isAuthenticated ? (
          // Empty state when not signed in
          <div className="flex flex-col items-center justify-center py-12 bg-white rounded-lg shadow-sm">
            <div className="w-64 h-64 relative mb-6">
              <Image
                src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/%7BB2D93ED2-D03C-4620-B9E9-E143C735C45C%7D-BxS8xoyJOy9QrhEtEtVV0nGrQjIq6q.png"
                alt="Shopping bag with groceries"
                fill
                className="object-contain"
              />
            </div>
            <h2 className="text-lg text-center mb-6">Sign in to see your saved lists</h2>
            <button
              onClick={handleSignIn}
              className="bg-[#0071DC] hover:bg-blue-700 text-white font-medium py-3 px-6 rounded-full transition-colors"
            >
              Sign in or create account
            </button>
          </div>
        ) : (
          <div>
            {loading ? (
              // Loading state
              <div className="flex justify-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#0071DC]"></div>
              </div>
            ) : (
              <>
                {/* Create List Button */}
                <div className="flex justify-end mb-6">
                  <button
                    onClick={() => setShowCreateListModal(true)}
                    className="bg-[#FF0000] hover:bg-red-700 text-white py-2 px-4 rounded-full flex items-center transition-colors"
                  >
                    <Plus size={18} className="mr-2" />
                    Create new list
                  </button>
                </div>

                {/* Lists */}
                {lists.length > 0 ? (
                  <div className="space-y-8">
                    {lists.map((list) => (
                      <div key={list.list_id} className="border rounded-lg overflow-hidden bg-white shadow-sm">
                        <div className="p-4 border-b bg-gray-50">
                          <div className="flex justify-between items-center">
                            {editingListId === list.list_id ? (
                              <div className="flex items-center space-x-2 flex-grow">
                                <input
                                  type="text"
                                  value={editingListName}
                                  onChange={(e) => setEditingListName(e.target.value)}
                                  className="border rounded px-2 py-1 flex-grow"
                                  autoFocus
                                />
                                <button
                                  onClick={() => handleSaveListEdit(list.list_id)}
                                  className="text-green-600 hover:text-green-800"
                                >
                                  <Check size={20} />
                                </button>
                                <button
                                  onClick={() => setEditingListId(null)}
                                  className="text-gray-500 hover:text-gray-700"
                                >
                                  <X size={20} />
                                </button>
                              </div>
                            ) : (
                              <h2 className="text-xl font-semibold">{list.name}</h2>
                            )}
                            <div className="flex space-x-2">
                              <button
                                onClick={() => {
                                  setEditingListId(list.list_id)
                                  setEditingListName(list.name)
                                }}
                                className="text-gray-500 hover:text-gray-700"
                              >
                                <Edit size={18} />
                              </button>
                              <button
                                onClick={() => setShowDeleteConfirm(list.list_id)}
                                className="text-gray-500 hover:text-red-600"
                              >
                                <Trash2 size={18} />
                              </button>
                            </div>
                          </div>

                          {/* Delete confirmation */}
                          {showDeleteConfirm === list.list_id && (
                            <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded-md">
                              <p className="text-sm text-red-800 mb-2">Are you sure you want to delete this list?</p>
                              <div className="flex space-x-2 justify-end">
                                <button
                                  onClick={() => setShowDeleteConfirm(null)}
                                  className="px-3 py-1 text-sm bg-gray-200 hover:bg-gray-300 rounded"
                                >
                                  Cancel
                                </button>
                                <button
                                  onClick={() => handleDeleteList(list.list_id)}
                                  className="px-3 py-1 text-sm bg-red-600 hover:bg-red-700 text-white rounded"
                                >
                                  Delete
                                </button>
                              </div>
                            </div>
                          )}
                        </div>

                        <div className="p-4">
                          {listItems[list.list_id]?.length > 0 ? (
                            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                              {listItems[list.list_id].map((item) => {
                                const product = formatProductForDisplay(item)
                                return (
                                  <div
                                    key={item.product_id}
                                    className="border rounded-lg p-3 relative flex flex-col h-full bg-white"
                                  >
                                    {/* Favorite Button */}
                                    <button
                                      onClick={() => handleRemoveFromList(list.list_id, item.product_id)}
                                      className="absolute top-3 right-3 z-10 bg-white rounded-full p-1.5 border shadow-sm hover:bg-gray-100 transition-colors text-red-500"
                                    >
                                      <Heart size={18} className="fill-current" />
                                    </button>

                                    {/* Product Image */}
                                    <Link
                                      href={`/product/${item.model || item.product_id}`}
                                      className="relative mb-3 block"
                                    >
                                      <Image
                                        src={product.image || "/placeholder.svg"}
                                        alt={product.name}
                                        width={200}
                                        height={200}
                                        className="w-full aspect-square object-contain"
                                      />
                                    </Link>

                                    {/* Price */}
                                    <div className="flex items-baseline mb-1">
                                      <span className="text-sm">Now</span>
                                      <span className="text-2xl font-bold ml-1">${Math.floor(product.price)}</span>
                                      <span className="text-sm font-bold">
                                        {(product.price % 1).toFixed(2).substring(2)}
                                      </span>
                                      {product.originalPrice && (
                                        <span className="text-sm text-gray-500 line-through ml-2">
                                          ${product.originalPrice.toFixed(2)}
                                        </span>
                                      )}
                                      {product.perOz && (
                                        <span className="text-xs text-gray-500 ml-2">{product.perOz}</span>
                                      )}
                                    </div>

                                    {/* Product Name */}
                                    <h3 className="font-medium text-sm mb-1 line-clamp-2 flex-grow">
                                      <Link
                                        href={`/product/${item.model || item.product_id}`}
                                        className="hover:text-red-600"
                                      >
                                        {product.name}
                                      </Link>
                                    </h3>
                                    {product.desc && (
                                      <p className="text-xs text-gray-600 mb-2 line-clamp-2">{product.desc}</p>
                                    )}

                                    {/* Ratings */}
                                    <div className="flex items-center mb-3">
                                      <div className="flex">
                                        {Array.from({ length: 5 }).map((_, i) => (
                                          <Star
                                            key={i}
                                            size={14}
                                            className={
                                              i < Math.floor(product.rating)
                                                ? "text-yellow-400 fill-yellow-400"
                                                : "text-gray-300"
                                            }
                                          />
                                        ))}
                                      </div>
                                      <span className="text-xs text-gray-500 ml-1">{product.rating}</span>
                                      <span className="text-xs text-gray-500 ml-1">({product.reviews})</span>
                                    </div>

                                    {/* Add Button */}
                                    <button
                                      className="w-full bg-[#FF0000] hover:bg-red-700 text-white rounded-full py-1.5 mb-2 flex items-center justify-center"
                                      onClick={() => handleAddToCart(item)}
                                    >
                                      <Plus size={16} className="mr-1" />
                                      <span>Add to cart</span>
                                    </button>

                                    {/* Pickup/Delivery */}
                                    <div className="text-xs">
                                      <div className="flex items-center">
                                        <span className="font-medium">Pickup</span>
                                        <span className="ml-1">today</span>
                                      </div>
                                      <div className="flex items-center">
                                        <span className="font-medium">Delivery</span>
                                        <span className="ml-1">today</span>
                                      </div>
                                    </div>
                                  </div>
                                )
                              })}

                              {/* Add more items card */}
                              <div className="border border-dashed rounded-lg p-3 flex flex-col items-center justify-center h-full min-h-[300px] bg-gray-50">
                                <div className="w-12 h-12 rounded-full bg-gray-200 flex items-center justify-center mb-3">
                                  <Plus size={24} className="text-gray-500" />
                                </div>
                                <p className="text-gray-500 text-center">Add more items to this list</p>
                                <p className="text-gray-400 text-xs text-center mt-2">
                                  Click the heart icon on products to add them to your favorites
                                </p>
                              </div>
                            </div>
                          ) : (
                            <div className="text-center py-8 bg-gray-50 rounded-lg">
                              <p className="text-gray-500">
                                This list is empty. Add items by clicking the heart icon on products.
                              </p>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12 bg-white rounded-lg shadow-sm">
                    <div className="w-16 h-16 mx-auto bg-gray-200 rounded-full flex items-center justify-center mb-4">
                      <Heart size={32} className="text-gray-400" />
                    </div>
                    <h2 className="text-xl font-medium mb-2">No lists yet</h2>
                    <p className="text-gray-500 mb-6">Create a list to save your favorite items</p>
                    <button
                      onClick={() => setShowCreateListModal(true)}
                      className="bg-[#FF0000] hover:bg-red-700 text-white py-2 px-6 rounded-full inline-flex items-center transition-colors"
                    >
                      <Plus size={18} className="mr-2" />
                      Create new list
                    </button>
                  </div>
                )}

                {/* Favorites Section */}
                <div className="mt-12">
                  <h2 className="text-xl font-bold mb-6">Favorites</h2>
                  {favorites.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
                      {favorites.map((item) => {
                        const product = formatProductForDisplay(item)
                        return (
                          <div
                            key={item.product_id}
                            className="border rounded-lg p-3 relative flex flex-col h-full bg-white"
                          >
                            {/* Favorite Button */}
                            <button
                              onClick={() => handleRemoveFromFavorites(item.product_id)}
                              className="absolute top-3 right-3 z-10 bg-white rounded-full p-1.5 border shadow-sm hover:bg-gray-100 transition-colors text-red-500"
                            >
                              <Heart size={18} className="fill-current" />
                            </button>

                            {/* Product Image */}
                            <Link href={`/product/${item.model || item.product_id}`} className="relative mb-3 block">
                              <Image
                                src={product.image || "/placeholder.svg"}
                                alt={product.name}
                                width={200}
                                height={200}
                                className="w-full aspect-square object-contain"
                              />
                            </Link>

                            {/* Price */}
                            <div className="flex items-baseline mb-1">
                              <span className="text-sm">Now</span>
                              <span className="text-2xl font-bold ml-1">${Math.floor(product.price)}</span>
                              <span className="text-sm font-bold">{(product.price % 1).toFixed(2).substring(2)}</span>
                              {product.originalPrice && (
                                <span className="text-sm text-gray-500 line-through ml-2">
                                  ${product.originalPrice.toFixed(2)}
                                </span>
                              )}
                              {product.perOz && <span className="text-xs text-gray-500 ml-2">{product.perOz}</span>}
                            </div>

                            {/* Product Name */}
                            <h3 className="font-medium text-sm mb-1 line-clamp-2 flex-grow">
                              <Link href={`/product/${item.model || item.product_id}`} className="hover:text-red-600">
                                {product.name}
                              </Link>
                            </h3>
                            {product.desc && <p className="text-xs text-gray-600 mb-2 line-clamp-2">{product.desc}</p>}

                            {/* Ratings */}
                            <div className="flex items-center mb-3">
                              <div className="flex">
                                {Array.from({ length: 5 }).map((_, i) => (
                                  <Star
                                    key={i}
                                    size={14}
                                    className={
                                      i < Math.floor(product.rating)
                                        ? "text-yellow-400 fill-yellow-400"
                                        : "text-gray-300"
                                    }
                                  />
                                ))}
                              </div>
                              <span className="text-xs text-gray-500 ml-1">{product.rating}</span>
                              <span className="text-xs text-gray-500 ml-1">({product.reviews})</span>
                            </div>

                            {/* Add Button */}
                            <button
                              className="w-full bg-[#FF0000] hover:bg-red-700 text-white rounded-full py-1.5 mb-2 flex items-center justify-center"
                              onClick={() => handleAddToCart(item)}
                            >
                              <Plus size={16} className="mr-1" />
                              <span>Add to cart</span>
                            </button>

                            {/* Add to list dropdown */}
                            <div className="relative">
                              <button
                                onClick={() => setShowAddToListDropdown(item.product_id)}
                                className="w-full border border-gray-300 text-gray-700 rounded-full py-1.5 flex items-center justify-center"
                              >
                                <span className="mr-1">Add to list</span>
                                <ChevronDown size={14} />
                              </button>

                              {showAddToListDropdown === item.product_id && (
                                <div className="absolute bottom-full left-0 w-full bg-white border rounded-lg shadow-lg mb-1 z-10">
                                  <div className="p-2 border-b">
                                    <p className="text-xs font-medium">Select a list</p>
                                  </div>
                                  <div className="max-h-48 overflow-y-auto">
                                    {lists.map((list) => (
                                      <button
                                        key={list.list_id}
                                        onClick={() => handleAddToList(list.list_id, item)}
                                        className="w-full text-left px-3 py-2 text-sm hover:bg-gray-100 flex items-center justify-between"
                                      >
                                        <span>{list.name}</span>
                                        {listItems[list.list_id]?.some(
                                          (listItem: any) => listItem.product_id === item.product_id,
                                        ) && <Check size={14} className="text-green-600" />}
                                      </button>
                                    ))}
                                  </div>
                                  {lists.length === 0 && (
                                    <div className="p-3 text-center text-sm text-gray-500">
                                      <p>No lists available</p>
                                      <button
                                        onClick={() => {
                                          setShowAddToListDropdown(null)
                                          setShowCreateListModal(true)
                                        }}
                                        className="mt-2 text-blue-600 hover:underline text-xs"
                                      >
                                        Create a new list
                                      </button>
                                    </div>
                                  )}
                                </div>
                              )}
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  ) : (
                    <div className="text-center py-12 bg-white rounded-lg shadow-sm">
                      <div className="w-16 h-16 mx-auto bg-gray-200 rounded-full flex items-center justify-center mb-4">
                        <Heart size={32} className="text-gray-400" />
                      </div>
                      <h2 className="text-xl font-medium mb-2">No favorites yet</h2>
                      <p className="text-gray-500">Click the heart icon on products to add them to your favorites</p>
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        )}

        {/* Create List Modal */}
        <AnimatePresence>
          {showCreateListModal && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
              <motion.div
                className="bg-white rounded-lg p-6 w-full max-w-md"
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
              >
                <h2 className="text-xl font-bold mb-4">Create a new list</h2>
                <div className="mb-4">
                  <label htmlFor="list-name" className="block text-sm font-medium text-gray-700 mb-1">
                    List name
                  </label>
                  <input
                    type="text"
                    id="list-name"
                    value={newListName}
                    onChange={(e) => setNewListName(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="e.g., Fishing Trip Essentials"
                  />
                </div>
                <div className="flex justify-end space-x-3">
                  <button
                    onClick={() => setShowCreateListModal(false)}
                    className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleCreateList}
                    className="px-4 py-2 bg-[#FF0000] hover:bg-red-700 text-white rounded-md"
                    disabled={!newListName.trim()}
                  >
                    Create list
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </main>
    </div>
  )
}
