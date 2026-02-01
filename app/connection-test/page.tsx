"use client"

import { useState, useEffect } from "react"

export default function ConnectionTest() {
  const [status, setStatus] = useState<"loading" | "success" | "error">("loading")
  const [message, setMessage] = useState("")
  const [time, setTime] = useState("")

  useEffect(() => {
    async function testConnection() {
      try {
        const response = await fetch("/api/test-db-connection")
        const data = await response.json()

        if (data.success) {
          setStatus("success")
          setMessage("Database connection successful!")
          setTime(data.time || "")
        } else {
          setStatus("error")
          setMessage(`Database connection failed: ${data.error}`)
        }
      } catch (error) {
        setStatus("error")
        setMessage(`Error testing connection: ${error instanceof Error ? error.message : String(error)}`)
      }
    }

    testConnection()
  }, [])

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-2xl font-bold mb-4">Database Connection Test</h1>

      <div
        className={`p-4 rounded-md ${
          status === "loading" ? "bg-gray-100" : status === "success" ? "bg-green-100" : "bg-red-100"
        }`}
      >
        <p className="font-semibold">
          Status: {status === "loading" ? "Testing connection..." : status === "success" ? "Connected" : "Failed"}
        </p>
        <p>{message}</p>
        {time && <p>Server time: {time}</p>}
      </div>

      <div className="mt-4">
        <p className="text-sm text-gray-600">
          Using connection string:{" "}
          {process.env.DATABASE_URL ? "From environment variable" : "Hardcoded direct connection"}
        </p>
      </div>
    </div>
  )
}
