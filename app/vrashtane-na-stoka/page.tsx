"use client"

import Link from "next/link"
import Image from "next/image"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { ChevronDown, ChevronUp, Phone, Shield, HeartHandshake, Mail } from "lucide-react"

export default function VrashtaneNaStokaPage() {
  const [expandedSection, setExpandedSection] = useState<string | null>(null)

  const toggleSection = (section: string) => {
    if (expandedSection === section) {
      setExpandedSection(null)
    } else {
      setExpandedSection(section)
    }
  }

  return (
    <div className="flex flex-col min-h-screen">
      <div className="w-full flex-grow">
        {/* Breadcrumb */}
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center text-sm">
            <Link href="/" className="text-blue-600 hover:underline">
              Начало
            </Link>
            <span className="mx-2 text-gray-500">&gt;</span>
            <Link href="/help" className="text-blue-600 hover:underline">
              Помощ
            </Link>
            <span className="mx-2 text-gray-500">&gt;</span>
            <span className="text-gray-700">Връщане на стока</span>
          </div>
        </div>

        {/* Page Title */}
        <div className="container mx-auto px-4 pb-6">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900">Връщане на стока</h1>
        </div>

        {/* Hero Section */}
        <div className="container mx-auto px-4 mb-12">
          <div className="flex flex-col md:flex-row overflow-hidden rounded-lg shadow-sm border">
            <div className="bg-blue-50 p-8 md:p-12 flex flex-col justify-center md:w-1/2">
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
                Право на <span className="text-blue-500">връщане</span>
              </h2>
              <p className="text-lg text-gray-700 mb-6">
                В Наслука можете не само да купувате лесно, но и да връщате лесно продукти.
              </p>
              <div>
                <Button className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-md">
                  Свържете се с нас
                </Button>
              </div>
            </div>
            <div className="md:w-1/2">
              <Image
                src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/%7B45ABF80E-32CF-4FE5-99E9-A25AD981AE19%7D-wVn28Roa4a7dnyXBq1QQR9bzfJ5XVI.png"
                alt="Служител помага на клиент с връщане на продукт"
                width={800}
                height={400}
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="container mx-auto px-4 mb-12">
          <div className="max-w-3xl mx-auto">
            <div className="prose prose-lg">
              <p className="font-medium text-gray-800">
                Ако не сте доволни от закупения продукт, независимо от причината, може да се откажете от договора,
                сключен от разстояние в рамките на 14 дни от доставката му.
              </p>

              <p>
                Съгласно чл. 55, ал. 1 от Закона за защита на потребителя, клиентът има право, без да дължи обезщетение
                и без да посочва причина, да върне получената стока в срок до 14 календарни дни, считано от датата на
                получаването й.
              </p>

              <h3 className="text-xl font-bold mt-8 mb-4">Върнатата стока трябва да отговаря на следните условия:</h3>

              <ul className="list-disc pl-6 space-y-4">
                <li>
                  <strong>Да е в запазена оригинална опаковка с ненарушена цялост.</strong> Стоката следва да е в
                  оригиналната опаковка и с пълната окомплектовка на продукта - кутии, книжки, чантички, упътвания и
                  други. Това гарантира на клиента, че няма да бъдат наложени удръжки за липсващата окомплектовка.
                </li>

                <li>
                  <strong>Върнатият продукт трябва да бъде без следи от употреба,</strong> без драскотини, наранявания,
                  без следи от удари или други външни белези. Клиентът има право да тества закупения продукт и да се
                  увери, че отговаря на очакванията, но е задължен да го пази в безупречно състояние и вид, което
                  гарантира, че няма да бъдат наложени удръжки за нанесени повреди и щети.
                </li>

                <li>
                  <strong>Клиентът е длъжен да заплати разходите по връщането на стоката,</strong> включително да
                  възстанови направените транспортни разходи (в случай, че е получил пратката с безплатна доставка) и
                  други куриерски или банкови такси, свързани с покупката.
                </li>

                <li>
                  <strong>Стоката се връща до адреса на магазина, задължително с преглед и тест на продуктите!</strong>
                </li>

                <li>
                  <strong>Сумите за поръчката се възстановяват</strong> или чрез наложен платеж, или по банков път.
                </li>
              </ul>

              <p className="mt-6">
                При приемане на върнатата стока си запазваме правото да проверим за щети и въздействия, причинени от
                евентуално необичайно използване от Ваша страна.
              </p>

              <div className="bg-blue-50 p-6 rounded-lg mt-8 mb-6">
                <p className="font-medium">
                  Ако желаете да се възползвате от това Ваше право, се свържете по телефон или ел. поща с наш служител и
                  ние с удоволствие ще Ви съдействаме.
                </p>
                <p className="mt-4 font-bold text-center">Благодарим Ви, че ни се доверихте и избрахте нас!</p>
              </div>
            </div>
          </div>
        </div>

        {/* FAQ Section */}
        <div className="container mx-auto px-4 mb-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">Често задавани въпроси</h2>

          <div className="max-w-3xl mx-auto">
            {/* Question 1 */}
            <div className="border-b border-gray-200 py-4">
              <button
                className="w-full flex justify-between items-center text-left"
                onClick={() => toggleSection("q1")}
              >
                <span className="font-semibold text-gray-900">Какъв е срокът за връщане на продукт?</span>
                {expandedSection === "q1" ? (
                  <ChevronUp className="text-blue-600" />
                ) : (
                  <ChevronDown className="text-blue-600" />
                )}
              </button>
              {expandedSection === "q1" && (
                <div className="mt-4 pl-4 text-gray-700">
                  <p>
                    Имате право да върнете продукт в срок от 14 календарни дни от датата на получаване на стоката,
                    съгласно чл. 55, ал. 1 от Закона за защита на потребителя.
                  </p>
                </div>
              )}
            </div>

            {/* Question 2 */}
            <div className="border-b border-gray-200 py-4">
              <button
                className="w-full flex justify-between items-center text-left"
                onClick={() => toggleSection("q2")}
              >
                <span className="font-semibold text-gray-900">Трябва ли да посочвам причина за връщането?</span>
                {expandedSection === "q2" ? (
                  <ChevronUp className="text-blue-600" />
                ) : (
                  <ChevronDown className="text-blue-600" />
                )}
              </button>
              {expandedSection === "q2" && (
                <div className="mt-4 pl-4 text-gray-700">
                  <p>
                    Не, не е необходимо да посочвате причина за връщането на стоката в 14-дневния срок. Това е Ваше
                    законово право.
                  </p>
                </div>
              )}
            </div>

            {/* Question 3 */}
            <div className="border-b border-gray-200 py-4">
              <button
                className="w-full flex justify-between items-center text-left"
                onClick={() => toggleSection("q3")}
              >
                <span className="font-semibold text-gray-900">Кой заплаща разходите по връщането?</span>
                {expandedSection === "q3" ? (
                  <ChevronUp className="text-blue-600" />
                ) : (
                  <ChevronDown className="text-blue-600" />
                )}
              </button>
              {expandedSection === "q3" && (
                <div className="mt-4 pl-4 text-gray-700">
                  <p>
                    Клиентът е длъжен да заплати разходите по връщането на стоката, включително транспортни разходи и
                    други куриерски или банкови такси, свързани с покупката.
                  </p>
                </div>
              )}
            </div>

            {/* Question 4 */}
            <div className="border-b border-gray-200 py-4">
              <button
                className="w-full flex justify-between items-center text-left"
                onClick={() => toggleSection("q4")}
              >
                <span className="font-semibold text-gray-900">Как ще получа обратно парите си?</span>
                {expandedSection === "q4" ? (
                  <ChevronUp className="text-blue-600" />
                ) : (
                  <ChevronDown className="text-blue-600" />
                )}
              </button>
              {expandedSection === "q4" && (
                <div className="mt-4 pl-4 text-gray-700">
                  <p>
                    Сумите за поръчката се възстановяват по начин, уговорен с клиента - или чрез наложен платеж, или по
                    банков път.
                  </p>
                </div>
              )}
            </div>

            {/* Question 5 */}
            <div className="border-b border-gray-200 py-4">
              <button
                className="w-full flex justify-between items-center text-left"
                onClick={() => toggleSection("q5")}
              >
                <span className="font-semibold text-gray-900">Какво се случва, ако продуктът е използван?</span>
                {expandedSection === "q5" ? (
                  <ChevronUp className="text-blue-600" />
                ) : (
                  <ChevronDown className="text-blue-600" />
                )}
              </button>
              {expandedSection === "q5" && (
                <div className="mt-4 pl-4 text-gray-700">
                  <p>
                    Върнатият продукт трябва да бъде без следи от употреба, без драскотини, наранявания, без следи от
                    удари или други външни белези. При приемане на върнатата стока си запазваме правото да проверим за
                    щети и въздействия, причинени от евентуално необичайно използване.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Contact Section */}
        <div className="container mx-auto px-4 mb-16">
          <div className="bg-blue-50 rounded-lg p-8">
            <h2 className="text-2xl font-bold text-center mb-8">Свържете се с нас</h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
              {/* Phone */}
              <div className="bg-white p-6 rounded-lg text-center shadow-sm">
                <div className="flex justify-center mb-4">
                  <div className="bg-blue-100 p-4 rounded-full">
                    <Phone className="h-6 w-6 text-blue-600" />
                  </div>
                </div>
                <h3 className="text-lg font-bold mb-2">Телефон</h3>
                <p className="text-gray-600 mb-2">Работно време: 9:00 - 18:00</p>
                <a href="tel:+35929876543" className="text-blue-600 font-medium hover:underline">
                  +359 2 987 6543
                </a>
              </div>

              {/* Email */}
              <div className="bg-white p-6 rounded-lg text-center shadow-sm">
                <div className="flex justify-center mb-4">
                  <div className="bg-blue-100 p-4 rounded-full">
                    <Mail className="h-6 w-6 text-blue-600" />
                  </div>
                </div>
                <h3 className="text-lg font-bold mb-2">Имейл</h3>
                <p className="text-gray-600 mb-2">Отговаряме в рамките на 24 часа</p>
                <a href="mailto:returns@nasluka.bg" className="text-blue-600 font-medium hover:underline">
                  returns@nasluka.bg
                </a>
              </div>

              {/* Support */}
              <div className="bg-white p-6 rounded-lg text-center shadow-sm">
                <div className="flex justify-center mb-4">
                  <div className="bg-blue-100 p-4 rounded-full">
                    <HeartHandshake className="h-6 w-6 text-blue-600" />
                  </div>
                </div>
                <h3 className="text-lg font-bold mb-2">Обслужване на клиенти</h3>
                <p className="text-gray-600 mb-2">Тук сме, за да помогнем</p>
                <a href="/contact-us" className="text-blue-600 font-medium hover:underline">
                  Формуляр за контакт
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Reminder Box */}
        <div className="container mx-auto px-4 mb-16">
          <div className="bg-green-50 border border-green-200 rounded-lg p-6 max-w-3xl mx-auto">
            <div className="flex items-start">
              <div className="mt-1 mr-4">
                <Shield className="h-6 w-6 text-green-600" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-green-800 mb-2">Нашата гаранция към Вас</h3>
                <p className="text-green-700">
                  В Наслука се стремим да предоставим най-доброто обслужване на нашите клиенти. Вашето удовлетворение е
                  наш основен приоритет и затова предлагаме лесна и прозрачна процедура за връщане на стоки.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
