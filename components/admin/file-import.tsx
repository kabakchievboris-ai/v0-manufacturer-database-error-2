"use client"

import type React from "react"

import { useState, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Upload, FileSpreadsheet, AlertCircle, CheckCircle2 } from "lucide-react"
import { toast } from "sonner"
import { Progress } from "@/components/ui/progress"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"

export function FileImport() {
  const [isUploading, setIsUploading] = useState(false)
  const [progress, setProgress] = useState(0)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null
    setSelectedFile(file)
    setError(null)
    setSuccess(null)
  }

  const handleUpload = async () => {
    if (!selectedFile) {
      setError("Please select a file to import")
      return
    }

    // Check file extension
    const fileExt = selectedFile.name.split(".").pop()?.toLowerCase()
    if (fileExt !== "csv" && fileExt !== "xlsx") {
      setError("Please select a CSV or XLSX file")
      return
    }

    setIsUploading(true)
    setProgress(0)
    setError(null)
    setSuccess(null)

    // Create form data
    const formData = new FormData()
    formData.append("file", selectedFile)
    formData.append("fileType", fileExt || "")

    try {
      // Simulate progress
      const progressInterval = setInterval(() => {
        setProgress((prev) => {
          const newProgress = prev + 5
          return newProgress > 90 ? 90 : newProgress
        })
      }, 300)

      // Send the file to the server
      const response = await fetch("/api/admin/import-products", {
        method: "POST",
        body: formData,
      })

      clearInterval(progressInterval)

      if (!response.ok) {
        let errorMessage = `Import failed with status: ${response.status}`
        try {
          const errorData = await response.json()
          if (errorData?.error) {
            errorMessage = errorData.error
          }
        } catch (e) {
          // If we can't parse JSON, use the default error message
        }
        throw new Error(errorMessage)
      }

      const data = await response.json()

      setProgress(100)
      setSuccess(`Successfully imported ${data.importedCount} products`)
      toast.success(`Successfully imported ${data.importedCount} products`)

      // Reset file input
      if (fileInputRef.current) {
        fileInputRef.current.value = ""
      }
      setSelectedFile(null)
    } catch (err: any) {
      setError(err.message || "Failed to import file")
      toast.error(`Import failed: ${err.message || "Unknown error"}`)
      setProgress(0)
    } finally {
      setIsUploading(false)
    }
  }

  const triggerFileInput = () => {
    fileInputRef.current?.click()
  }

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="text-xl">Import Products</CardTitle>
        <CardDescription>Import products from CSV or XLSX files</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div
            className="border-2 border-dashed rounded-lg p-6 text-center cursor-pointer hover:bg-gray-50 transition-colors"
            onClick={triggerFileInput}
          >
            <input type="file" ref={fileInputRef} onChange={handleFileChange} accept=".csv,.xlsx" className="hidden" />
            <Upload className="h-10 w-10 mx-auto mb-2 text-gray-400" />
            <p className="text-sm font-medium">
              {selectedFile ? selectedFile.name : "Click to select a CSV or XLSX file"}
            </p>
            <p className="text-xs text-gray-500 mt-1">
              {selectedFile ? `${(selectedFile.size / 1024).toFixed(2)} KB` : "Supported formats: CSV, XLSX"}
            </p>
          </div>

          {isUploading && (
            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <span>Uploading...</span>
                <span>{progress}%</span>
              </div>
              <Progress value={progress} className="h-2" />
            </div>
          )}

          {error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>Error</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {success && (
            <Alert variant="default" className="bg-green-50 border-green-200 text-green-800">
              <CheckCircle2 className="h-4 w-4 text-green-600" />
              <AlertTitle>Success</AlertTitle>
              <AlertDescription>{success}</AlertDescription>
            </Alert>
          )}
        </div>
      </CardContent>
      <CardFooter className="flex justify-between">
        <Button variant="outline" onClick={triggerFileInput} disabled={isUploading}>
          Select File
        </Button>
        <Button
          onClick={handleUpload}
          disabled={!selectedFile || isUploading}
          className="bg-yellow-400 hover:bg-yellow-500 text-gray-800"
        >
          <FileSpreadsheet className="mr-2 h-4 w-4" />
          {isUploading ? "Importing..." : "Import"}
        </Button>
      </CardFooter>
    </Card>
  )
}
