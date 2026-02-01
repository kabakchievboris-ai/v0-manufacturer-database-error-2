import { put } from "@vercel/blob"
import { NextResponse } from "next/server"

export async function POST(request: Request) {
  try {
    console.log("[v0] Upload API called")

    // Check if BLOB_READ_WRITE_TOKEN is available
    if (!process.env.BLOB_READ_WRITE_TOKEN) {
      console.error("[v0] BLOB_READ_WRITE_TOKEN is not set")
      return NextResponse.json({ error: "Blob storage not configured" }, { status: 500 })
    }

    const formData = await request.formData()
    const file = formData.get("file") as File

    if (!file) {
      console.log("[v0] No file in request")
      return NextResponse.json({ error: "No file provided" }, { status: 400 })
    }

    console.log("[v0] Uploading file:", file.name, "Size:", file.size, "Type:", file.type)

    const blob = await put(file.name, file, {
      access: "public",
      contentType: file.type,
    })

    console.log("[v0] Upload successful:", blob.url)

    return NextResponse.json({ success: true, url: blob.url })
  } catch (error) {
    console.error("[v0] Error uploading file:", error)
    const errorMessage = error instanceof Error ? error.message : "Failed to upload file"
    return NextResponse.json({ error: errorMessage }, { status: 500 })
  }
}
