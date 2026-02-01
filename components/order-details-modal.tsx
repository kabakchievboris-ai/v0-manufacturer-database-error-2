"use client"

import { Fragment } from "react"
import { X, Package, Truck, CreditCard, MapPin, Calendar, ShoppingBag, FileText } from "lucide-react"
import { Dialog, Transition } from "@headlessui/react"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"

interface OrderItem {
  order_item_id: number
  product_id: number
  product_name: string
  quantity: number
  price: number
  total: number
  sku: string
}

interface Order {
  order_id: number
  created_at: string
  status: string
  total_amount: number
  payment_method: string
  shipping_method: string
  customer_name: string
  shipping_address: string
  billing_address: string
  items: OrderItem[]
}

interface OrderDetailsModalProps {
  order: Order
  isOpen: boolean
  onClose: () => void
  formatPrice: (price: number) => string
  formatDate: (date: string) => string
  getStatusBadge: (status: string) => JSX.Element
}

export default function OrderDetailsModal({
  order,
  isOpen,
  onClose,
  formatPrice,
  formatDate,
  getStatusBadge,
}: OrderDetailsModalProps) {
  return (
    <Transition appear show={isOpen} as={Fragment}>
      <Dialog as="div" className="relative z-50" onClose={onClose}>
        <Transition.Child
          as={Fragment}
          enter="ease-out duration-300"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in duration-200"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="fixed inset-0 bg-black bg-opacity-25" />
        </Transition.Child>

        <div className="fixed inset-0 overflow-y-auto">
          <div className="flex min-h-full items-center justify-center p-4 text-center">
            <Transition.Child
              as={Fragment}
              enter="ease-out duration-300"
              enterFrom="opacity-0 scale-95"
              enterTo="opacity-100 scale-100"
              leave="ease-in duration-200"
              leaveFrom="opacity-100 scale-100"
              leaveTo="opacity-0 scale-95"
            >
              <Dialog.Panel className="w-full max-w-4xl transform overflow-hidden rounded-lg bg-white p-6 text-left align-middle shadow-xl transition-all">
                <div className="flex justify-between items-start mb-4">
                  <Dialog.Title as="h3" className="text-lg font-medium leading-6 text-gray-900">
                    Детайли за поръчка #{order.order_id}
                  </Dialog.Title>
                  <button type="button" className="text-gray-400 hover:text-gray-500" onClick={onClose}>
                    <X className="h-6 w-6" />
                  </button>
                </div>

                {/* Обща информация */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <div className="flex items-center mb-3">
                      <Calendar className="h-5 w-5 mr-2 text-gray-500" />
                      <h4 className="font-medium">Дата на поръчката</h4>
                    </div>
                    <p>{formatDate(order.created_at)}</p>
                  </div>

                  <div className="bg-gray-50 p-4 rounded-lg">
                    <div className="flex items-center mb-3">
                      <Package className="h-5 w-5 mr-2 text-gray-500" />
                      <h4 className="font-medium">Статус на поръчката</h4>
                    </div>
                    <div>{getStatusBadge(order.status)}</div>
                  </div>

                  <div className="bg-gray-50 p-4 rounded-lg">
                    <div className="flex items-center mb-3">
                      <CreditCard className="h-5 w-5 mr-2 text-gray-500" />
                      <h4 className="font-medium">Метод на плащане</h4>
                    </div>
                    <p>{order.payment_method}</p>
                  </div>

                  <div className="bg-gray-50 p-4 rounded-lg">
                    <div className="flex items-center mb-3">
                      <Truck className="h-5 w-5 mr-2 text-gray-500" />
                      <h4 className="font-medium">Метод на доставка</h4>
                    </div>
                    <p>{order.shipping_method}</p>
                  </div>
                </div>

                {/* Адреси */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                  <div>
                    <div className="flex items-center mb-3">
                      <MapPin className="h-5 w-5 mr-2 text-gray-500" />
                      <h4 className="font-medium">Адрес за доставка</h4>
                    </div>
                    <p className="whitespace-pre-line">{order.shipping_address}</p>
                  </div>

                  <div>
                    <div className="flex items-center mb-3">
                      <MapPin className="h-5 w-5 mr-2 text-gray-500" />
                      <h4 className="font-medium">Адрес за фактуриране</h4>
                    </div>
                    <p className="whitespace-pre-line">{order.billing_address || "Същият като адреса за доставка"}</p>
                  </div>
                </div>

                {/* Продукти */}
                <div className="mb-6">
                  <div className="flex items-center mb-3">
                    <ShoppingBag className="h-5 w-5 mr-2 text-gray-500" />
                    <h4 className="font-medium">Продукти в поръчката</h4>
                  </div>

                  <div className="border rounded-lg overflow-hidden">
                    <div className="grid grid-cols-12 gap-2 p-3 bg-gray-50 text-sm font-medium text-gray-500">
                      <div className="col-span-6">Продукт</div>
                      <div className="col-span-2 text-center">Цена</div>
                      <div className="col-span-2 text-center">Количество</div>
                      <div className="col-span-2 text-right">Общо</div>
                    </div>

                    {order.items &&
                      order.items.map((item) => (
                        <div key={item.order_item_id} className="grid grid-cols-12 gap-2 p-3 border-t text-sm">
                          <div className="col-span-6">
                            <div className="font-medium">{item.product_name}</div>
                            <div className="text-gray-500">SKU: {item.sku}</div>
                          </div>
                          <div className="col-span-2 text-center">{formatPrice(item.price)}</div>
                          <div className="col-span-2 text-center">{item.quantity}</div>
                          <div className="col-span-2 text-right font-medium">{formatPrice(item.total)}</div>
                        </div>
                      ))}

                    <div className="grid grid-cols-12 gap-2 p-3 border-t bg-gray-50">
                      <div className="col-span-10 text-right font-medium">Общо:</div>
                      <div className="col-span-2 text-right font-bold">{formatPrice(order.total_amount)}</div>
                    </div>
                  </div>
                </div>

                {/* Проследяване */}
                <div className="mb-6">
                  <h4 className="font-medium mb-3">Проследяване на поръчката</h4>
                  <div className="bg-gray-50 p-4 rounded-lg text-center">
                    <p className="text-gray-500 mb-2">Проследяването на поръчката ще бъде налично след изпращане.</p>
                    <Button variant="outline" disabled={order.status.toLowerCase() !== "shipped"}>
                      Проследи поръчката
                    </Button>
                  </div>
                </div>

                <Separator className="my-4" />

                <div className="flex justify-end gap-3">
                  <Button variant="outline" onClick={onClose}>
                    Затвори
                  </Button>
                  <Button
                    onClick={() => {
                      // Тук ще добавим функционалност за изтегляне на фактура
                      alert("Функционалността за изтегляне на фактура ще бъде добавена скоро!")
                    }}
                  >
                    <FileText className="h-4 w-4 mr-2" />
                    Изтегли фактура
                  </Button>
                </div>
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </div>
      </Dialog>
    </Transition>
  )
}
