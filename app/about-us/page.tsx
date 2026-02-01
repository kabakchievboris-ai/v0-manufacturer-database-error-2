import type { Metadata } from "next"
import { generateOrganizationSchema, generateBreadcrumbSchema } from "@/lib/seo-utils"

export const metadata: Metadata = {
  title: "За Нас - Наслука | Риболовен Магазин от 2005 | История и Ценности",
  description:
    "Разберете повече за Наслука - водещият онлайн магазин за риболовни принадлежности в България. От 2005 година предлагаме качествено риболовно оборудване, експертни съвети и отлично обслужване. 18+ години опит, 5000+ продукта, 10000+ доволни клиенти.",
  keywords: [
    "за наслука",
    "история наслука",
    "риболовен магазин българия",
    "водещ магазин риболов",
    "риболовни принадлежности свищов",
    "основани 2005",
    "риболовно оборудване",
    "качествени риболовни продукти",
    "експертни съвети риболов",
    "доверен риболовен магазин",
    "shimano българия",
    "daiwa българия",
    "професионално риболовно оборудване",
    "магазини за риболов българия",
    "онлайн риболовен магазин",
    "традиция в риболова",
    "най-добър риболовен магазин",
    "асортимент риболов",
  ].join(", "),
  openGraph: {
    title: "За Нас - Наслука | 18+ Години Опит в Риболова",
    description:
      "Традиция и страст към риболова от 2005. Водещ магазин за риболовни принадлежности с 5000+ продукта и 10000+ доволни клиенти. Открийте нашата история.",
    type: "website",
    url: "https://nasluka-shop.com/about-us",
    siteName: "Наслука",
    locale: "bg_BG",
    images: [
      {
        url: "https://nasluka-shop.com/og-about-us.jpg",
        width: 1200,
        height: 630,
        alt: "Наслука - Магазин за Риболов от 2005",
      },
      {
        url: "https://nasluka-shop.com/fishing-store-aisles.png",
        width: 800,
        height: 600,
        alt: "Интериор на магазин Наслука",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "За Нас - Наслука | Традиция в Риболова от 2005",
    description:
      "18+ години опит, 5000+ продукта, 10000+ доволни клиенти. Разберете повече за водещия магазин за риболов в България.",
    images: ["https://nasluka-shop.com/og-about-us.jpg"],
  },
  alternates: {
    canonical: "https://nasluka-shop.com/about-us",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
}

export default function AboutUs() {
  const breadcrumbSchema = generateBreadcrumbSchema([
    { name: "Начало", url: "https://nasluka-shop.com" },
    { name: "За Нас", url: "https://nasluka-shop.com/about-us" },
  ])

  const organizationSchema = generateOrganizationSchema()

  const aboutPageSchema = {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    name: "За Нас - Наслука",
    description: "История и ценности на Наслука - водещ магазин за риболовни принадлежности в България от 2005 година",
    url: "https://nasluka-shop.com/about-us",
    mainEntity: {
      "@type": "Organization",
      name: "Наслука",
      foundingDate: "2005",
      description: "Водещ магазин за риболовни принадлежности и екипировка в България",
      numberOfEmployees: "10-50",
      slogan: "Риболовът е нашата страст",
    },
  }

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(aboutPageSchema) }} />

      {/* Hero Section with Parallax Effect */}
      <div className="relative w-full h-[500px] md:h-[600px] overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: "url('/sunset-fishing.png')",
            transform: "translateZ(0)",
          }}
        >
          <div className="absolute inset-0 bg-gradient-to-r from-[#0057b7]/90 to-[#0057b7]/60"></div>
        </div>

        {/* Hero Content */}
        <div className="absolute inset-0 flex items-center">
          <div className="container mx-auto px-4 md:px-8">
            <div className="max-w-2xl">
              <h1 className="text-4xl md:text-6xl font-bold mb-6 text-white">Риболовът е нашата страст</h1>
              <p className="text-lg md:text-xl text-white/90 leading-relaxed mb-8">
                От 2005 година Наслука предлага най-качествените риболовни принадлежности и аксесоари за професионалисти
                и любители.
              </p>
              <div className="flex flex-wrap gap-4">
                <a
                  href="#our-story"
                  className="inline-flex items-center px-6 py-3 bg-white text-[#0057b7] font-medium rounded-md hover:bg-white/90 transition-colors"
                >
                  Научете повече
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-5 w-5 ml-2"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                  >
                    <path
                      fillRule="evenodd"
                      d="M10.293 5.293a1 1 0 011.414 0l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414-1.414L12.586 11H5a1 1 0 110-2h7.586l-2.293-2.293a1 1 0 010-1.414z"
                      clipRule="evenodd"
                    />
                  </svg>
                </a>
                <a
                  href="/catalog"
                  className="inline-flex items-center px-6 py-3 bg-[#FFD700] border-2 border-white text-[#0057b7] font-medium rounded-md hover:bg-[#FFD700]/80 transition-colors"
                >
                  Разгледайте продуктите
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Banner */}
      <div className="bg-[#FFD700] text-[#0057b7] py-8">
        <div className="container mx-auto px-4 md:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            <div className="flex flex-col items-center">
              <span className="text-3xl md:text-4xl font-bold">18+</span>
              <span className="text-sm md:text-base mt-2">Години опит</span>
            </div>
            <div className="flex flex-col items-center">
              <span className="text-3xl md:text-4xl font-bold">5000+</span>
              <span className="text-sm md:text-base mt-2">Продукта</span>
            </div>
            <div className="flex flex-col items-center">
              <span className="text-3xl md:text-4xl font-bold">2+</span>
              <span className="text-sm md:text-base mt-2">Магазина</span>
            </div>
            <div className="flex flex-col items-center">
              <span className="text-3xl md:text-4xl font-bold">10000+</span>
              <span className="text-sm md:text-base mt-2">Доволни клиенти</span>
            </div>
          </div>
        </div>
      </div>

      {/* Our Story Section */}
      <section id="our-story" className="py-20 px-4 md:px-8 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row gap-12 items-center">
            <div className="md:w-1/2">
              <div className="relative">
                <img src="/fishing-store-aisles.png" alt="Наслука Магазин" className="rounded-lg shadow-xl" />
                <div className="absolute -bottom-6 -right-6 bg-[#0057b7] text-white p-4 rounded-lg shadow-lg hidden md:block">
                  <p className="text-lg font-semibold">Основани 2005</p>
                </div>
              </div>
            </div>
            <div className="md:w-1/2">
              <div className="inline-block mb-6 px-4 py-1 bg-[#f0f9ff] rounded-full">
                <span className="text-[#0057b7] font-medium">Нашата история</span>
              </div>
              <h2 className="text-3xl md:text-4xl font-bold mb-6 text-[#0057b7]">Традиция в риболова от 2005</h2>
              <p className="text-lg mb-6 text-gray-700">
                Електронният магазин за риболовно оборудване www.nasluka-shop.com е създаден през пролетта на 2012 г.
                Представлява своеобразно продължение на магазин Наслука - водещият магазин за риболовни принадлежности и
                екипировка, отворил врати през 2005 г. в град Свищов.
              </p>
              <p className="text-lg mb-6 text-gray-700">
                Магазин Наслука предлага богат асортимент ловно и риболовно оборудване - Въдици, Макари, Влакна, Куки,
                Примамки за риболов, многообразие от аксесоари и всякаква допълнителна екипировка, необходима за ловни и
                риболовни риболовни излети, къмпинг и туризъм.
              </p>
              <p className="text-lg mb-8 text-gray-700">
                Поддържаната гама от продукти покрива всички познати и практикувани в България видове риболов - на
                Плувка, Спининг, Джиг, Фидер, Шарански риболов, Морски риболов, риболов на Сом и др.
              </p>
              <div className="flex flex-wrap gap-4">
                <div className="flex items-center">
                  <div className="w-12 h-12 rounded-full bg-[#0057b7] flex items-center justify-center mr-4">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-6 w-6 text-white"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <span className="text-gray-700">Качествени продукти</span>
                </div>
                <div className="flex items-center">
                  <div className="w-12 h-12 rounded-full bg-[#0057b7] flex items-center justify-center mr-4">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-6 w-6 text-white"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <span className="text-gray-700">Експертни съвети</span>
                </div>
                <div className="flex items-center">
                  <div className="w-12 h-12 rounded-full bg-[#0057b7] flex items-center justify-center mr-4">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-6 w-6 text-white"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <span className="text-gray-700">Отлично обслужване</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Our Values Section */}
      <section className="py-20 px-4 md:px-8 bg-[#f0f9ff]">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <div className="inline-block mb-4 px-4 py-1 bg-white rounded-full">
              <span className="text-[#0057b7] font-medium">Нашите ценности</span>
            </div>
            <h2 className="text-3xl md:text-4xl font-bold mb-6 text-[#0057b7]">Какво ни прави различни</h2>
            <p className="text-lg text-gray-700 max-w-3xl mx-auto">
              Nasluka-shop.com се съобразява с изискванията на привържениците на лова и риболова, същевременно отчитаме
              предпочитанията за оборудване на практикуващите къмпинг и туризъм.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-white p-8 rounded-lg shadow-md border-t-4 border-[#FFD700] hover:shadow-xl transition-shadow">
              <div className="w-16 h-16 rounded-full bg-[#FFD700] flex items-center justify-center mb-6 mx-auto">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-8 w-8 text-[#0057b7]"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
                  />
                </svg>
              </div>
              <h3 className="text-xl font-bold mb-4 text-center text-[#0057b7]">Качество</h3>
              <p className="text-gray-700 text-center">
                Динамиката на пазара и нарастващото търсене ни стимулират да поддържаме разнообразен асортимент
                принадлежности от ниския, средния и високия ценови клас.
              </p>
            </div>

            <div className="bg-white p-8 rounded-lg shadow-md border-t-4 border-[#FFD700] hover:shadow-xl transition-shadow">
              <div className="w-16 h-16 rounded-full bg-[#FFD700] flex items-center justify-center mb-6 mx-auto">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-8 w-8 text-[#0057b7]"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4"
                  />
                </svg>
              </div>
              <h3 className="text-xl font-bold mb-4 text-center text-[#0057b7]">Асортимент</h3>
              <p className="text-gray-700 text-center">
                Предлагаме както доказани продукти на утвърдени в бранша марки, така и нови, авангардни модели,
                създадени по най-съвременни технологии.
              </p>
            </div>

            <div className="bg-white p-8 rounded-lg shadow-md border-t-4 border-[#FFD700] hover:shadow-xl transition-shadow">
              <div className="w-16 h-16 rounded-full bg-[#FFD700] flex items-center justify-center mb-6 mx-auto">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-8 w-8 text-[#0057b7]"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
                  />
                </svg>
              </div>
              <h3 className="text-xl font-bold mb-4 text-center text-[#0057b7]">Обслужване</h3>
              <p className="text-gray-700 text-center">
                Стремим се към постоянно актуализиране и осъвременяване на асортиментната гама в онлайн магазина.
                Приоритетите ни са високо качество, сигурност и приемливи цени.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Brands Section */}
      <section className="py-20 px-4 md:px-8 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row gap-12 items-center">
            <div className="md:w-1/2 order-2 md:order-1">
              <div className="inline-block mb-4 px-4 py-1 bg-[#fff9e6] rounded-full">
                <span className="text-[#0057b7] font-medium">Нашите марки</span>
              </div>
              <h2 className="text-3xl md:text-4xl font-bold mb-6 text-[#0057b7]">Световноизвестни брандове</h2>
              <p className="text-lg mb-6 text-gray-700">
                В магазина можете да откриете артикули от световноизвестни брандове като Shimano, Daiwa, Mepps, Rapala,
                FishPro, Fox, Filstar, Sokudi, Mikado, Fil Fishing, Delphin, Hunter, Ryuji и др.
              </p>

              <div className="space-y-4">
                <div className="flex items-start">
                  <div className="w-8 h-8 rounded-full bg-[#FFD700] flex items-center justify-center mr-4 mt-1 flex-shrink-0">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-4 w-4 text-[#0057b7]"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <div>
                    <h3 className="font-bold text-lg text-[#0057b7]">Богат асортимент</h3>
                    <p className="text-gray-700">
                      В магазина ще намерите продукти на повечето известни марки в риболовния бранш.
                    </p>
                  </div>
                </div>

                <div className="flex items-start">
                  <div className="w-8 h-8 rounded-full bg-[#FFD700] flex items-center justify-center mr-4 mt-1 flex-shrink-0">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-4 w-4 text-[#0057b7]"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <div>
                    <h3 className="font-bold text-lg text-[#0057b7]">Разнообразие от продукти</h3>
                    <p className="text-gray-700">
                      Богато разнообразие от въдици и макари, аксесоари, захранки, палатки, дъждобрани, ботуши,
                      гащеризони, дрехи и много други.
                    </p>
                  </div>
                </div>

                <div className="flex items-start">
                  <div className="w-8 h-8 rounded-full bg-[#FFD700] flex items-center justify-center mr-4 mt-1 flex-shrink-0">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-4 w-4 text-[#0057b7]"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <div>
                    <h3 className="font-bold text-lg text-[#0057b7]">Експертна помощ</h3>
                    <p className="text-gray-700">
                      Препоръки и съвети от компетентни лица, гарантирано качество, сервизно обслужване.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="md:w-1/2 order-1 md:order-2">
              <div className="grid grid-cols-2 gap-4">
                <div className="aspect-square rounded-lg overflow-hidden">
                  <img src="/fishing-rod-display.png" alt="Колекция от въдици" className="w-full h-full object-cover" />
                </div>
                <div className="aspect-square rounded-lg overflow-hidden">
                  <img
                    src="/fishing-reel-showcase.png"
                    alt="Макари за риболов"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="aspect-square rounded-lg overflow-hidden">
                  <img
                    src="/tackle-box-treasures.png"
                    alt="Колекция от примамки"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="aspect-square rounded-lg overflow-hidden">
                  <img
                    src="/tackle-box-essentials.png"
                    alt="Риболовни аксесоари"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Customer Service Section */}
      <section className="py-20 px-4 md:px-8 bg-[#f0f9ff]">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <div className="inline-block mb-4 px-4 py-1 bg-white rounded-full">
              <span className="text-[#0057b7] font-medium">Обслужване на клиенти</span>
            </div>
            <h2 className="text-3xl md:text-4xl font-bold mb-6 text-[#0057b7]">Нашите клиенти са на първо място</h2>
            <p className="text-lg text-gray-700 max-w-3xl mx-auto">
              Отделяме специално внимание на информираността на нашите клиенти. Стараем се да достигнем европейско ниво
              на обслужване, както и много добри гаранционни условия и това се оценява положително.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            <div className="bg-white p-8 rounded-lg shadow-md relative">
              <div className="absolute top-0 right-0 transform translate-x-4 -translate-y-4 bg-[#FFD700] text-[#0057b7] p-3 rounded-full">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-6 w-6"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z"
                  />
                </svg>
              </div>
              <h3 className="text-xl font-bold mb-4 text-[#0057b7]">Лоялност към клиентите</h3>
              <p className="text-gray-700 mb-4">
                Благодарение на коректното отношение и постоянно нарастващият асортимент, НАСЛУКА печели все повече
                симпатизанти и редовни клиенти. Удовлетворените, лоялни клиенти са наша основна цел, поради което
                отдаваме голямо значение на бързата обработка и доставка на поръчките.
              </p>
            </div>

            <div className="bg-white p-8 rounded-lg shadow-md relative">
              <div className="absolute top-0 right-0 transform translate-x-4 -translate-y-4 bg-[#FFD700] text-[#0057b7] p-3 rounded-full">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-6 w-6"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              </div>
              <h3 className="text-xl font-bold mb-4 text-[#0057b7]">Лесно пазаруване</h3>
              <p className="text-gray-700 mb-4">
                Пазаруването в онлайн магазина е лесно, бързо и удобно. Можете да се убедите сами! Nasluka-shop.com -
                Вашият риболовен магазин!
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 md:px-8 bg-[#0057b7] text-white">
        <div className="max-w-7xl mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-6">Готови ли сте за следващото риболовно приключение?</h2>
          <p className="text-xl mb-8 max-w-3xl mx-auto">
            Разгледайте нашата колекция от висококачествени риболовни принадлежности и аксесоари, подбрани от експерти
            за всички видове риболов.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <a
              href="/catalog"
              className="inline-flex items-center px-8 py-4 bg-[#FFD700] text-[#0057b7] font-bold rounded-md hover:bg-[#FFD700]/80 transition-colors"
            >
              Разгледайте продуктите
            </a>
            <a
              href="/contact"
              className="inline-flex items-center px-8 py-4 border-2 border-white text-white font-bold rounded-md hover:bg-white/10 transition-colors"
            >
              Свържете се с нас
            </a>
          </div>
          <p className="text-lg mt-8">Благодарим Ви, че ни се доверихте и избрахте нас!</p>
        </div>
      </section>
    </>
  )
}
