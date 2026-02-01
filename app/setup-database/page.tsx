"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { ArrowRight, Database, RefreshCw } from "lucide-react"
import Link from "next/link"

export default function SetupDatabasePage() {
  const [isLoading, setIsLoading] = useState(false)
  const [result, setResult] = useState<{ success: boolean; message: string } | null>(null)

  const handleSetupDatabase = async () => {
    setIsLoading(true)
    try {
      const response = await fetch("/api/setup-database", {
        method: "POST",
      })
      const data = await response.json()
      setResult(data)
    } catch (error) {
      setResult({
        success: false,
        message: `Error setting up database: ${error instanceof Error ? error.message : String(error)}`,
      })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="container py-10 max-w-3xl">
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl">Database Setup</CardTitle>
          <CardDescription>
            Set up your database tables and populate them with sample fishing equipment data
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="bg-gray-50 p-4 rounded-md border">
            <h3 className="font-medium mb-2">This setup will:</h3>
            <ul className="list-disc pl-5 space-y-1 text-sm">
              <li>Create the necessary database tables if they don't exist</li>
              <li>Add sample categories and products for fishing equipment</li>
              <li>Set up the product_category field with the pipe-delimited format</li>
              <li>
                Example:{" "}
                <code className="bg-gray-100 px-1 py-0.5 rounded text-xs">
                  Тролинг риболов|Тролинг риболов&gt;Въдици за тролинг
                </code>
              </li>
            </ul>
          </div>

          {result && (
            <div
              className={`p-4 rounded-md ${result.success ? "bg-green-50 text-green-800" : "bg-red-50 text-red-800"}`}
            >
              <p className="font-medium">{result.success ? "Success!" : "Error"}</p>
              <p className="text-sm mt-1">{result.message}</p>
            </div>
          )}
        </CardContent>
        <CardFooter className="flex justify-between">
          <Button variant="outline" asChild>
            <Link href="/admin">
              <ArrowRight className="mr-2 h-4 w-4" />
              Go to Admin
            </Link>
          </Button>
          <Button onClick={handleSetupDatabase} disabled={isLoading}>
            {isLoading ? (
              <>
                <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                Setting Up...
              </>
            ) : (
              <>
                <Database className="mr-2 h-4 w-4" />
                Setup Database
              </>
            )}
          </Button>
        </CardFooter>
      </Card>
    </div>
  )
}
