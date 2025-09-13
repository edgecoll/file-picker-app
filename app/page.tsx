"use client"

import { FilePicker } from "@/components/file-browser/file-picker"
import type { DriveFile } from "@/lib/google-drive"

export default function HomePage() {
  const handleFileSelect = (files: DriveFile[]) => {
    console.log("Selected files:", files)
    // Handle the selected files here
  }

  return (
    <main className="h-screen">
      <FilePicker onFileSelect={handleFileSelect} multiSelect={true} maxFiles={5} />
    </main>
  )
}
