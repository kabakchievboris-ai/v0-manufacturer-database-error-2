"use client"

import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { MapPin, Phone, Mail, Clock, Send, CheckCircle2 } from "lucide-react"
import Image from "next/image"
import Link from "next/link"

// Form validation schema
const formSchema = z.object({
  name: z.string().min(2, { message: "Името трябва да съдържа поне 2 символа" }),
  email: z.string().email({ message: "Моля, въведете валиден имейл адрес" }),
  phone: z.string().optional(),
  subject: z.string().min(5, { message: "Темата трябва да съдържа поне 5 символа" }),
  message: z.string().min(10, { message: "Съобщението трябва да съдържа поне 10 символа" }),
})

type FormValues = z.infer<typeof formSchema>

export default function ContactUsClientPage() {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSubmitted, setIsSubmitted] = useState(false)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      subject: "",
      message: "",
    },
  })

  const onSubmit = async (data: FormValues) => {
    setIsSubmitting(true)

    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1500))

    console.log("Form submitted:", data)
    setIsSubmitting(false)
    setIsSubmitted(true)
    reset()

    // Reset success message after 5 seconds
    setTimeout(() => {
      setIsSubmitted(false)
    }, 5000)
  }

  // ContactPage structured data
  const contactPageSchema = {
    "@context": "https://schema.org",
    "@type": "ContactPage",
    name: "Контакти - Наслука",
    description: "Свържете се с Наслука за всички ваши нужди за риболовно оборудване",
    url: "https://nasluka-shop.com/contact-us",
  }

  const localBusinessSchema = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name: "Наслука",
    telephone: "+359-2-987-6543",
    email: "info@nasluka-shop.com",
    address: {
      "@type": "PostalAddress",
      streetAddress: "ул. Риболов 123, Квартал Марина",
      addressLocality: "София",
      postalCode: "1000",
      addressCountry: "BG",
    },
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
        opens: "09:00",
        closes: "18:00",
      },
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: "Saturday",
        opens: "10:00",
        closes: "16:00",
      },
    ],
  }

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(contactPageSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessSchema) }} />
      <div className="min-h-screen bg-white">
        {/* Hero Section */}
        <div className="relative h-64 md:h-80 bg-green-600 overflow-hidden">
          <div className="absolute inset-0 opacity-20">
            <Image
              src="/placeholder.svg?height=800&width=1600&text=Риболовно+Оборудване+Фон"
              alt="Фон с риболовно оборудване"
              fill
              className="object-cover"
            />
          </div>
          <div className="absolute inset-0 bg-gradient-to-r from-green-800/70 to-green-600/50" />
          <div className="relative container mx-auto px-4 h-full flex flex-col justify-center">
            <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">Свържете се с нас</h1>
            <p className="text-white/90 text-lg md:text-xl max-w-2xl">
              Ние сме тук, за да помогнем с всички ваши нужди за риболов. Свържете се с нашия екип за въпроси или
              запитвания.
            </p>
          </div>
        </div>

        <div className="container mx-auto px-4 py-12">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
            {/* Contact Information */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-lg shadow-lg p-8 border border-green-100">
                <h2 className="text-2xl font-bold text-green-700 mb-6">Свържете се с нас</h2>

                <div className="space-y-6">
                  <div className="flex items-start">
                    <div className="bg-green-100 p-3 rounded-full mr-4">
                      <MapPin className="h-6 w-6 text-green-600" />
                    </div>
                    <div>
                      <h3 className="font-bold text-gray-800">Нашето местоположение</h3>
                      <p className="text-gray-600 mt-1">
                        ул. Риболов 123
                        <br />
                        Квартал Марина
                        <br />
                        София, 1000
                        <br />
                        България
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start">
                    <div className="bg-green-100 p-3 rounded-full mr-4">
                      <Phone className="h-6 w-6 text-green-600" />
                    </div>
                    <div>
                      <h3 className="font-bold text-gray-800">Телефонен номер</h3>
                      <p className="text-gray-600 mt-1">
                        <Link href="tel:+35929876543" className="hover:text-green-600 transition-colors">
                          +359 2 987 6543
                        </Link>
                      </p>
                      <p className="text-gray-600">
                        <Link href="tel:+35929876544" className="hover:text-green-600 transition-colors">
                          +359 2 987 6544
                        </Link>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start">
                    <div className="bg-green-100 p-3 rounded-full mr-4">
                      <Mail className="h-6 w-6 text-green-600" />
                    </div>
                    <div>
                      <h3 className="font-bold text-gray-800">Имейл адрес</h3>
                      <p className="text-gray-600 mt-1">
                        <Link href="mailto:info@fishpro.com" className="hover:text-green-600 transition-colors">
                          info@fishpro.com
                        </Link>
                      </p>
                      <p className="text-gray-600">
                        <Link href="mailto:support@fishpro.com" className="hover:text-green-600 transition-colors">
                          support@fishpro.com
                        </Link>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start">
                    <div className="bg-green-100 p-3 rounded-full mr-4">
                      <Clock className="h-6 w-6 text-green-600" />
                    </div>
                    <div>
                      <h3 className="font-bold text-gray-800">Работно време</h3>
                      <p className="text-gray-600 mt-1">
                        Понеделник - Петък: 9:00 - 18:00
                        <br />
                        Събота: 10:00 - 16:00
                        <br />
                        Неделя: Затворено
                      </p>
                    </div>
                  </div>
                </div>

                {/* Map Placeholder */}
                <div className="mt-8 rounded-lg overflow-hidden border border-gray-200">
                  <Image
                    src="/placeholder.svg?height=300&width=400&text=Карта+на+местоположението"
                    alt="Карта на местоположението на магазина"
                    width={400}
                    height={300}
                    className="w-full h-auto"
                  />
                </div>
              </div>
            </div>

            {/* Contact Form */}
            <div className="lg:col-span-2">
              <div className="bg-white rounded-lg shadow-lg p-8 border border-green-100">
                <h2 className="text-2xl font-bold text-green-700 mb-6">Изпратете ни съобщение</h2>

                {isSubmitted ? (
                  <div className="bg-green-50 border border-green-200 rounded-lg p-6 text-center">
                    <CheckCircle2 className="h-12 w-12 text-green-600 mx-auto mb-4" />
                    <h3 className="text-xl font-bold text-green-800 mb-2">Благодарим Ви!</h3>
                    <p className="text-green-700">
                      Вашето съобщение беше изпратено успешно. Ще се свържем с вас възможно най-скоро.
                    </p>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
                          Вашето име <span className="text-red-500">*</span>
                        </label>
                        <input
                          id="name"
                          type="text"
                          className={`w-full px-4 py-3 rounded-lg border ${errors.name ? "border-red-500" : "border-gray-300"} focus:outline-none focus:ring-2 focus:ring-green-500`}
                          placeholder="Иван Иванов"
                          {...register("name")}
                        />
                        {errors.name && <p className="mt-1 text-sm text-red-500">{errors.name.message}</p>}
                      </div>

                      <div>
                        <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                          Имейл адрес <span className="text-red-500">*</span>
                        </label>
                        <input
                          id="email"
                          type="email"
                          className={`w-full px-4 py-3 rounded-lg border ${errors.email ? "border-red-500" : "border-gray-300"} focus:outline-none focus:ring-2 focus:ring-green-500`}
                          placeholder="ivan@example.com"
                          {...register("email")}
                        />
                        {errors.email && <p className="mt-1 text-sm text-red-500">{errors.email.message}</p>}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-1">
                          Телефонен номер (по избор)
                        </label>
                        <input
                          id="phone"
                          type="tel"
                          className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-green-500"
                          placeholder="+359 XX XXX XXX"
                          {...register("phone")}
                        />
                      </div>

                      <div>
                        <label htmlFor="subject" className="block text-sm font-medium text-gray-700 mb-1">
                          Тема <span className="text-red-500">*</span>
                        </label>
                        <input
                          id="subject"
                          type="text"
                          className={`w-full px-4 py-3 rounded-lg border ${errors.subject ? "border-red-500" : "border-gray-300"} focus:outline-none focus:ring-2 focus:ring-green-500`}
                          placeholder="Запитване за продукт"
                          {...register("subject")}
                        />
                        {errors.subject && <p className="mt-1 text-sm text-red-500">{errors.subject.message}</p>}
                      </div>
                    </div>

                    <div>
                      <label htmlFor="message" className="block text-sm font-medium text-gray-700 mb-1">
                        Вашето съобщение <span className="text-red-500">*</span>
                      </label>
                      <textarea
                        id="message"
                        rows={6}
                        className={`w-full px-4 py-3 rounded-lg border ${errors.message ? "border-red-500" : "border-gray-300"} focus:outline-none focus:ring-2 focus:ring-green-500`}
                        placeholder="Как можем да ви помогнем?"
                        {...register("message")}
                      ></textarea>
                      {errors.message && <p className="mt-1 text-sm text-red-500">{errors.message.message}</p>}
                    </div>

                    <div className="flex justify-end">
                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className="px-6 py-3 bg-green-600 text-white font-medium rounded-lg hover:bg-green-700 transition-colors focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 disabled:opacity-70 flex items-center"
                      >
                        {isSubmitting ? (
                          <>
                            <svg
                              className="animate-spin -ml-1 mr-2 h-4 w-4 text-white"
                              xmlns="http://www.w3.org/2000/svg"
                              fill="none"
                              viewBox="0 0 24 24"
                            >
                              <circle
                                className="opacity-25"
                                cx="12"
                                cy="12"
                                r="10"
                                stroke="currentColor"
                                strokeWidth="4"
                              ></circle>
                              <path
                                className="opacity-75"
                                fill="currentColor"
                                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                              ></path>
                            </svg>
                            Изпращане...
                          </>
                        ) : (
                          <>
                            <Send className="mr-2 h-4 w-4" />
                            Изпрати съобщение
                          </>
                        )}
                      </button>
                    </div>
                  </form>
                )}
              </div>

              {/* FAQ Section */}
              <div className="mt-8 bg-white rounded-lg shadow-lg p-8 border border-green-100">
                <h2 className="text-2xl font-bold text-green-700 mb-6">Често задавани въпроси</h2>

                <div className="space-y-6">
                  {[
                    {
                      question: "Какви са вашите опции за доставка?",
                      answer:
                        "Предлагаме стандартна доставка (3-5 работни дни), експресна доставка (1-2 работни дни) и безплатна доставка за поръчки над 100 лв. Международна доставка е налична за избрани държави.",
                    },
                    {
                      question: "Как мога да проследя поръчката си?",
                      answer:
                        "След като поръчката ви бъде изпратена, ще получите номер за проследяване по имейл. Можете също да проследите поръчката си, като влезете в профила си и прегледате историята на поръчките.",
                    },
                    {
                      question: "Каква е вашата политика за връщане?",
                      answer:
                        "Приемаме връщане в рамките на 30 дни от покупката. Артикулите трябва да са неизползвани и в оригиналната опаковка. Моля, посетете нашата страница за връщане за повече информация.",
                    },
                    {
                      question: "Предлагате ли риболовни лицензи?",
                      answer:
                        "Ние не издаваме директно риболовни лицензи, но можем да предоставим информация за това как да получите такъв от съответните органи във вашия район.",
                    },
                  ].map((faq, index) => (
                    <div key={index} className="border-b border-gray-200 pb-4 last:border-0 last:pb-0">
                      <h3 className="text-lg font-bold text-gray-800 mb-2">{faq.question}</h3>
                      <p className="text-gray-600">{faq.answer}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
