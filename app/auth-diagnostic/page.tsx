"use client"

import { useState } from "react"

export default function AuthDiagnosticPage() {
  const [email, setEmail] = useState("")
  const [results, setResults] = useState<any>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  const checkAccount = async () => {
    if (!email) {
      setError("Please enter an email address")
      return
    }

    setLoading(true)
    setError("")
    setResults(null)

    try {
      const response = await fetch(`/api/auth-diagnostic?email=${encodeURIComponent(email)}`)
      const data = await response.json()
      setResults(data)
    } catch (err) {
      setError("Error checking account: " + (err instanceof Error ? err.message : String(err)))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="container mx-auto p-4 max-w-3xl">
      <h1 className="text-2xl font-bold mb-4">Authentication Diagnostic Tool</h1>

      <div className="mb-6 p-4 bg-yellow-50 border border-yellow-200 rounded">
        <p className="text-yellow-800">
          This tool helps diagnose authentication issues by checking if an account exists in the database and verifying
          the password format.
        </p>
      </div>

      <div className="mb-6">
        <label htmlFor="email" className="block text-sm font-medium mb-1">
          Email Address
        </label>
        <div className="flex gap-2">
          <input
            type="email"
            id="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="flex-1 px-3 py-2 border border-gray-300 rounded-md"
            placeholder="Enter email to check"
          />
          <button
            onClick={checkAccount}
            disabled={loading}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
          >
            {loading ? "Checking..." : "Check Account"}
          </button>
        </div>
        {error && <p className="mt-2 text-red-600">{error}</p>}
      </div>

      {results && (
        <div className="border rounded-md overflow-hidden">
          <div className="bg-gray-100 px-4 py-2 font-medium">Results</div>
          <div className="p-4">
            <div className="mb-4">
              <h3 className="font-medium">Account Status:</h3>
              <p className={results.accountExists ? "text-green-600" : "text-red-600"}>
                {results.accountExists ? "Account found in database" : "Account not found in database"}
              </p>
            </div>

            {results.accountExists && (
              <>
                <div className="mb-4">
                  <h3 className="font-medium">Password Format:</h3>
                  <p className={results.validPasswordFormat ? "text-green-600" : "text-red-600"}>
                    {results.validPasswordFormat
                      ? "Password appears to be in bcrypt format"
                      : "Password is NOT in bcrypt format"}
                  </p>
                </div>

                <div className="mb-4">
                  <h3 className="font-medium">Account Details:</h3>
                  <pre className="bg-gray-50 p-3 rounded overflow-auto text-sm">
                    {JSON.stringify(results.accountDetails, null, 2)}
                  </pre>
                </div>
              </>
            )}

            <div className="mt-4 p-3 bg-blue-50 text-blue-800 rounded">
              <h3 className="font-medium mb-1">Recommendation:</h3>
              <p>{results.recommendation}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
