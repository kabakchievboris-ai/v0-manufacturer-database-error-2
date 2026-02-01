"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { CheckCircle, AlertCircle, Loader2 } from "lucide-react"

export default function SetupAuthTablesPage() {
  const [isLoading, setIsLoading] = useState(false)
  const [result, setResult] = useState<{ success: boolean; message: string } | null>(null)

  async function setupTables() {
    setIsLoading(true)
    setResult(null)

    try {
      // Setup customers table
      const customersResponse = await fetch("/api/setup-auth-tables")
      const customersData = await customersResponse.json()

      if (!customersData.success) {
        throw new Error(customersData.error || "Failed to set up customers table")
      }

      // Setup sessions table
      const sessionsResponse = await fetch("/api/setup-sessions-table")
      const sessionsData = await sessionsResponse.json()

      if (!sessionsData.success) {
        throw new Error(sessionsData.error || "Failed to set up sessions table")
      }

      setResult({
        success: true,
        message: "Authentication tables set up successfully!",
      })
    } catch (error) {
      setResult({
        success: false,
        message: error instanceof Error ? error.message : "An unknown error occurred",
      })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="container mx-auto py-10">
      <Card className="max-w-md mx-auto">
        <CardHeader>
          <CardTitle>Setup Authentication Tables</CardTitle>
          <CardDescription>
            Initialize the database tables required for authentication (customers and sessions)
          </CardDescription>
        </CardHeader>
        <CardContent>
          {result && (
            <Alert variant={result.success ? "default" : "destructive"} className="mb-4">
              {result.success ? <CheckCircle className="h-4 w-4" /> : <AlertCircle className="h-4 w-4" />}
              <AlertTitle>{result.success ? "Success" : "Error"}</AlertTitle>
              <AlertDescription>{result.message}</AlertDescription>
            </Alert>
          )}
        </CardContent>
        <CardFooter>
          <Button onClick={setupTables} disabled={isLoading} className="w-full">
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Setting up tables...
              </>
            ) : (
              "Setup Authentication Tables"
            )}
          </Button>
        </CardFooter>
      </Card>
    </div>
  )
}
