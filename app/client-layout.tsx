"use client"

import { useEffect, Suspense } from "react"
import type React from "react"
import "./globals.css"
import WalmartNavbar from "@/components/walmart-navbar"
import Footer from "@/components/footer"
import { ThemeProvider } from "@/components/theme-provider"
import { CartProvider } from "@/context/cart-context"
import { CompareProvider } from "@/context/compare-context"
import { AuthProvider } from "@/components/auth-provider"
import { MobileBottomNav } from "@/components/mobile-bottom-nav"
import { usePathname } from "next/navigation"
import { Inter } from "next/font/google"
import { DesktopCategoriesMenu } from "@/components/desktop-categories-menu"

const inter = Inter({ subsets: ["latin"] })

// Add error handling wrapper
function LayoutContent({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const isProductPage = pathname?.startsWith("/product/")
  const isCheckoutPage = pathname?.startsWith("/checkout")
  const isAdminPage = pathname?.startsWith("/admin")

  return (
    <div className="flex flex-col min-h-screen">
      {!isCheckoutPage && !isAdminPage && (
        <>
          {!isProductPage && (
            <>
              <WalmartNavbar />
              <DesktopCategoriesMenu />
            </>
          )}

          {isProductPage && (
            <div className="hidden md:block">
              <WalmartNavbar />
              <DesktopCategoriesMenu />
            </div>
          )}
        </>
      )}

      <main className="flex-grow pb-16 md:pb-0">{children}</main>

      {!isCheckoutPage && !isAdminPage && (
        <>
          <Footer />
          <MobileBottomNav />
        </>
      )}
    </div>
  )
}

export default function ClientLayout({
  children,
  initialUser,
}: {
  children: React.ReactNode
  initialUser?: any
}) {
  useEffect(() => {
    const checkDatabaseTables = async () => {
      try {
        console.log("Checking database tables...")
        const response = await fetch("/api/check-tables")
        const data = await response.json()
        console.log("Database tables check result:", data)
      } catch (error) {
        console.error("Error checking database tables:", error)
      }
    }

    checkDatabaseTables()
  }, [])

  return (
    <html lang="bg" className={inter.className}>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="description" content="Риболовен магазин с голямо разнообразие от продукти." />
        <link rel="icon" href="/favicon.ico" />
        <title>Риболовен магазин</title>
      </head>
      <body>
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false} forcedTheme="light">
          <AuthProvider initialUser={initialUser}>
            <CartProvider>
              <CompareProvider>
                <Suspense fallback={<div>Loading...</div>}>
                  <LayoutContent>{children}</LayoutContent>
                </Suspense>
              </CompareProvider>
            </CartProvider>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
