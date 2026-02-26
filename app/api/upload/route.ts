import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@supabase/supabase-js"

export async function POST(request: NextRequest) {
  try {
    console.log("[v0] Upload API called")

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
    const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

    if (!supabaseUrl) {
      console.error("[v0] Missing NEXT_PUBLIC_SUPABASE_URL")
      return NextResponse.json(
        { success: false, error: "Server configuration error: Missing Supabase URL" },
        { status: 500 },
      )
    }

    if (!supabaseServiceKey) {
      console.error("[v0] Missing SUPABASE_SERVICE_ROLE_KEY")
      return NextResponse.json(
        { success: false, error: "Server configuration error: Missing Supabase service key" },
        { status: 500 },
      )
    }

    console.log("[v0] Environment variables validated")

    const formData = await request.formData()
    const file = formData.get("file") as File | null

    if (!file) {
      console.error("[v0] No file provided in request")
      return NextResponse.json({ success: false, error: "No file provided" }, { status: 400 })
    }

    console.log("[v0] File received:", {
      name: file.name,
      type: file.type,
      size: file.size,
    })

    const allowedTypes = ["image/jpeg", "image/jpg", "image/png", "image/webp"]
    if (!allowedTypes.includes(file.type)) {
      console.error("[v0] Invalid file type:", file.type)
      return NextResponse.json(
        { success: false, error: "Invalid file type. Only JPEG, PNG, and WebP images are allowed." },
        { status: 400 },
      )
    }

    const maxSize = 5 * 1024 * 1024 // 5MB
    if (file.size > maxSize) {
      console.error("[v0] File too large:", file.size)
      return NextResponse.json({ success: false, error: "File size exceeds 5MB limit" }, { status: 400 })
    }

    const supabase = createClient(supabaseUrl, supabaseServiceKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    })

    console.log("[v0] Supabase client created")

    const { data: buckets, error: bucketsError } = await supabase.storage.listBuckets()

    if (bucketsError) {
      console.error("[v0] Error listing buckets:", bucketsError)
      return NextResponse.json(
        { success: false, error: "Failed to access storage: " + bucketsError.message },
        { status: 500 },
      )
    }

    console.log(
      "[v0] Available buckets:",
      buckets?.map((b) => b.name),
    )

    const bucketExists = buckets?.some((bucket) => bucket.name === "photos")

    if (!bucketExists) {
      console.log("[v0] Creating photos bucket")
      const { data: newBucket, error: createError } = await supabase.storage.createBucket("photos", {
        public: true,
        fileSizeLimit: 5242880, // 5MB
        allowedMimeTypes: ["image/jpeg", "image/png", "image/webp"],
      })

      if (createError) {
        console.error("[v0] Error creating bucket:", createError)
        return NextResponse.json(
          { success: false, error: "Failed to create storage bucket: " + createError.message },
          { status: 500 },
        )
      }

      console.log("[v0] Photos bucket created successfully")
    }

    const arrayBuffer = await file.arrayBuffer()

    console.log("[v0] File read into ArrayBuffer, size:", arrayBuffer.byteLength)

    const timestamp = Date.now()
    const randomString = Math.random().toString(36).substring(2, 10)
    const extension = file.name.split(".").pop() || "jpg"
    const fileName = `person-${timestamp}-${randomString}.${extension}`

    console.log("[v0] Generated filename:", fileName)

    // Use Supabase Storage REST API directly to avoid client SDK issues
    const uploadUrl = `${supabaseUrl}/storage/v1/object/photos/${fileName}`

    console.log("[v0] Uploading via REST API to:", uploadUrl)

    const uploadResponse = await fetch(uploadUrl, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${supabaseServiceKey}`,
        "Content-Type": file.type,
        "Cache-Control": "3600",
        "x-upsert": "false",
      },
      body: arrayBuffer,
    })

    if (!uploadResponse.ok) {
      const errorBody = await uploadResponse.text()
      console.error("[v0] Upload error:", uploadResponse.status, errorBody)
      return NextResponse.json(
        { success: false, error: "Failed to upload file: " + errorBody },
        { status: 500 },
      )
    }

    const uploadData = await uploadResponse.json()
    console.log("[v0] File uploaded successfully:", uploadData)

    const publicUrl = `${supabaseUrl}/storage/v1/object/public/photos/${fileName}`

    console.log("[v0] Public URL generated:", publicUrl)

    return NextResponse.json({
      success: true,
      url: publicUrl,
      fileName: fileName,
      message: "File uploaded successfully",
    })
  } catch (error) {
    console.error("[v0] Unexpected error in upload route:", error)
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error occurred",
      },
      { status: 500 },
    )
  }
}
