"use client"

import { useState } from "react"
import { useForm } from "react-hook-form"
import { z } from "zod"
import { zodResolver } from "@hookform/resolvers/zod"
import { submitWholesaleForm } from "./actions"
import { Loader2 } from "lucide-react"

const formSchema = z
  .object({
    fullName: z.string().min(3, { message: "Името трябва да съдържа поне 3 символа" }),
    email: z.string().email({ message: "Невалиден имейл адрес" }),
    phone: z.string().regex(/^0[0-9]{8,9}$/, { message: "Невалиден телефонен номер" }),
    companyName: z.string().min(2, { message: "Името на фирмата трябва да съдържа поне 2 символа" }),
    businessDetails: z.string().min(5, { message: "Моля, добавете повече детайли за дейността" }),
    city: z.string().min(2, { message: "Името на града трябва да съдържа поне 2 символа" }),
    address: z.string().min(5, { message: "Адресът трябва да съдържа поне 5 символа" }),
    password: z
      .string()
      .min(8, { message: "Паролата трябва да съдържа поне 8 символа" })
      .regex(/[A-Z]/, { message: "Паролата трябва да съдържа поне една главна буква" })
      .regex(/[a-z]/, { message: "Паролата трябва да съдържа поне една малка буква" })
      .regex(/[0-9]/, { message: "Паролата трябва да съдържа поне една цифра" }),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Паролите не съвпадат",
    path: ["confirmPassword"],
  })

type FormValues = z.infer<typeof formSchema>

export default function WholesaleForm() {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [formSuccess, setFormSuccess] = useState<string | null>(null)
  const [formError, setFormError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      fullName: "",
      email: "",
      phone: "",
      companyName: "",
      businessDetails: "",
      city: "",
      address: "",
      password: "",
      confirmPassword: "",
    },
  })

  const onSubmit = async (data: FormValues) => {
    setIsSubmitting(true)
    setFormSuccess(null)
    setFormError(null)

    try {
      const result = await submitWholesaleForm(data)
      if (result.success) {
        setFormSuccess(result.message)
        reset()
      } else {
        setFormError(result.message)
      }
    } catch (error) {
      setFormError("Възникна грешка при изпращането на формата. Моля, опитайте отново.")
      console.error(error)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="bg-gray-50 min-h-screen py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-lg shadow-lg overflow-hidden">
          {/* Header */}
          <div className="bg-green-700 py-6 px-6 sm:px-8">
            <h1 className="text-2xl font-bold text-white">За клиенти на едро - специални цени и отстъпки</h1>
            <p className="mt-2 text-green-100">Станете наш партньор и се възползвайте от специалните ни предложения</p>
          </div>

          {/* Content */}
          <div className="p-6 sm:p-8">
            <div className="prose max-w-none mb-8">
              <p className="text-gray-700">
                За да станете наш партньор и да получите възможност за поръчки на едрови цени моля попълнете формуляра
                по-долу:
              </p>
            </div>

            {formSuccess && (
              <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-md">
                <p className="text-green-800">{formSuccess}</p>
              </div>
            )}

            {formError && (
              <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-md">
                <p className="text-red-800">{formError}</p>
              </div>
            )}

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                {/* Име и фамилия */}
                <div>
                  <label htmlFor="fullName" className="block text-sm font-medium text-gray-700">
                    Лице за контакт - Име и фамилия
                  </label>
                  <input
                    type="text"
                    id="fullName"
                    {...register("fullName")}
                    className={`mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-green-500 focus:ring-green-500 sm:text-sm ${errors.fullName ? "border-red-300" : ""}`}
                  />
                  {errors.fullName && <p className="mt-1 text-sm text-red-600">{errors.fullName.message}</p>}
                </div>

                {/* Имейл */}
                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                    Имейл
                  </label>
                  <input
                    type="email"
                    id="email"
                    placeholder="Напишете вашият имейл адрес"
                    {...register("email")}
                    className={`mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-green-500 focus:ring-green-500 sm:text-sm ${errors.email ? "border-red-300" : ""}`}
                  />
                  {errors.email && <p className="mt-1 text-sm text-red-600">{errors.email.message}</p>}
                </div>

                {/* Телефон */}
                <div>
                  <label htmlFor="phone" className="block text-sm font-medium text-gray-700">
                    Телефон
                  </label>
                  <input
                    type="tel"
                    id="phone"
                    placeholder="08XX XXX XXX"
                    {...register("phone")}
                    className={`mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-green-500 focus:ring-green-500 sm:text-sm ${errors.phone ? "border-red-300" : ""}`}
                  />
                  {errors.phone && <p className="mt-1 text-sm text-red-600">{errors.phone.message}</p>}
                </div>

                {/* Име на фирма */}
                <div>
                  <label htmlFor="companyName" className="block text-sm font-medium text-gray-700">
                    Име на фирма
                  </label>
                  <input
                    type="text"
                    id="companyName"
                    placeholder="Моля, напишете името на фирмата"
                    {...register("companyName")}
                    className={`mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-green-500 focus:ring-green-500 sm:text-sm ${errors.companyName ? "border-red-300" : ""}`}
                  />
                  {errors.companyName && <p className="mt-1 text-sm text-red-600">{errors.companyName.message}</p>}
                </div>
              </div>

              {/* Детайли за дейността */}
              <div>
                <label htmlFor="businessDetails" className="block text-sm font-medium text-gray-700">
                  Детайли за дейността
                </label>
                <input
                  type="text"
                  id="businessDetails"
                  placeholder="Например: Магазин за риболов"
                  {...register("businessDetails")}
                  className={`mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-green-500 focus:ring-green-500 sm:text-sm ${errors.businessDetails ? "border-red-300" : ""}`}
                />
                {errors.businessDetails && (
                  <p className="mt-1 text-sm text-red-600">{errors.businessDetails.message}</p>
                )}
              </div>

              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                {/* Град */}
                <div>
                  <label htmlFor="city" className="block text-sm font-medium text-gray-700">
                    Град
                  </label>
                  <input
                    type="text"
                    id="city"
                    placeholder="Град"
                    {...register("city")}
                    className={`mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-green-500 focus:ring-green-500 sm:text-sm ${errors.city ? "border-red-300" : ""}`}
                  />
                  {errors.city && <p className="mt-1 text-sm text-red-600">{errors.city.message}</p>}
                </div>

                {/* Адрес на обекта */}
                <div>
                  <label htmlFor="address" className="block text-sm font-medium text-gray-700">
                    Адрес на обекта
                  </label>
                  <input
                    type="text"
                    id="address"
                    placeholder="Адрес на обекта"
                    {...register("address")}
                    className={`mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-green-500 focus:ring-green-500 sm:text-sm ${errors.address ? "border-red-300" : ""}`}
                  />
                  {errors.address && <p className="mt-1 text-sm text-red-600">{errors.address.message}</p>}
                </div>

                {/* Парола */}
                <div>
                  <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                    Парола
                  </label>
                  <input
                    type="password"
                    id="password"
                    placeholder="Парола"
                    {...register("password")}
                    className={`mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-green-500 focus:ring-green-500 sm:text-sm ${errors.password ? "border-red-300" : ""}`}
                  />
                  {errors.password && <p className="mt-1 text-sm text-red-600">{errors.password.message}</p>}
                </div>

                {/* Потвърждение на парола */}
                <div>
                  <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700">
                    Потвърдете паролата
                  </label>
                  <input
                    type="password"
                    id="confirmPassword"
                    placeholder="Потвърдете паролата"
                    {...register("confirmPassword")}
                    className={`mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-green-500 focus:ring-green-500 sm:text-sm ${errors.confirmPassword ? "border-red-300" : ""}`}
                  />
                  {errors.confirmPassword && (
                    <p className="mt-1 text-sm text-red-600">{errors.confirmPassword.message}</p>
                  )}
                </div>
              </div>

              <div className="bg-gray-50 p-4 rounded-md">
                <p className="text-sm text-gray-600">
                  Преди да натиснете бутона ИЗПРАТИ по-долу, моля убедете се, че сте попълнили всички полета от
                  формуляра. След прегледа на посочената от Вас информация и в случай на одобрение, ще получите
                  специален код, койте ще Ви послужи за регистрация като търговец на едро.
                </p>
              </div>

              <div>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="animate-spin -ml-1 mr-2 h-4 w-4" />
                      Изпращане...
                    </>
                  ) : (
                    "ИЗПРАТИ"
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Additional Information */}
        <div className="mt-8 bg-white rounded-lg shadow-lg overflow-hidden">
          <div className="p-6 sm:p-8">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Предимства за клиенти на едро</h2>
            <ul className="space-y-2 text-gray-700">
              <li className="flex items-start">
                <svg className="h-5 w-5 text-green-500 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                <span>Преференциални цени за всички продукти</span>
              </li>
              <li className="flex items-start">
                <svg className="h-5 w-5 text-green-500 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                <span>Приоритетна обработка на поръчките</span>
              </li>
              <li className="flex items-start">
                <svg className="h-5 w-5 text-green-500 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                <span>Специални отстъпки за големи поръчки</span>
              </li>
              <li className="flex items-start">
                <svg className="h-5 w-5 text-green-500 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                <span>Достъп до ексклузивни продукти</span>
              </li>
              <li className="flex items-start">
                <svg className="h-5 w-5 text-green-500 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                <span>Персонален мениджър за вашия акаунт</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}
