"use client"

import { useState, useMemo, useCallback } from "react"
import type { DriveFile } from "@/lib/google-drive"

export interface SearchFilters {
  query: string
  fileType: "all" | "folders" | "documents" | "images" | "videos" | "audio" | "other"
  sortBy: "name" | "modifiedTime" | "size"
  sortOrder: "asc" | "desc"
}

export function useFileSearch(files: DriveFile[]) {
  const [filters, setFilters] = useState<SearchFilters>({
    query: "",
    fileType: "all",
    sortBy: "name",
    sortOrder: "asc",
  })

  const filteredAndSortedFiles = useMemo(() => {
    let result = [...files]

    // Apply search query filter
    if (filters.query.trim()) {
      const query = filters.query.toLowerCase().trim()
      result = result.filter((file) => file.name.toLowerCase().includes(query))
    }

    // Apply file type filter
    if (filters.fileType !== "all") {
      result = result.filter((file) => {
        switch (filters.fileType) {
          case "folders":
            return file.mimeType === "application/vnd.google-apps.folder"
          case "documents":
            return (
              file.mimeType.includes("document") ||
              file.mimeType.includes("pdf") ||
              file.mimeType.includes("text") ||
              file.mimeType.includes("spreadsheet") ||
              file.mimeType.includes("presentation")
            )
          case "images":
            return file.mimeType.startsWith("image/")
          case "videos":
            return file.mimeType.startsWith("video/")
          case "audio":
            return file.mimeType.startsWith("audio/")
          case "other":
            return (
              !file.mimeType.startsWith("image/") &&
              !file.mimeType.startsWith("video/") &&
              !file.mimeType.startsWith("audio/") &&
              file.mimeType !== "application/vnd.google-apps.folder" &&
              !file.mimeType.includes("document") &&
              !file.mimeType.includes("pdf") &&
              !file.mimeType.includes("text") &&
              !file.mimeType.includes("spreadsheet") &&
              !file.mimeType.includes("presentation")
            )
          default:
            return true
        }
      })
    }

    // Apply sorting
    result.sort((a, b) => {
      let comparison = 0

      switch (filters.sortBy) {
        case "name":
          comparison = a.name.localeCompare(b.name)
          break
        case "modifiedTime":
          comparison = new Date(a.modifiedTime).getTime() - new Date(b.modifiedTime).getTime()
          break
        case "size":
          const sizeA = Number.parseInt(a.size || "0")
          const sizeB = Number.parseInt(b.size || "0")
          comparison = sizeA - sizeB
          break
      }

      return filters.sortOrder === "desc" ? -comparison : comparison
    })

    // Always show folders first
    const folders = result.filter((file) => file.mimeType === "application/vnd.google-apps.folder")
    const files_only = result.filter((file) => file.mimeType !== "application/vnd.google-apps.folder")

    return [...folders, ...files_only]
  }, [files, filters])

  const updateFilter = useCallback(<K extends keyof SearchFilters>(key: K, value: SearchFilters[K]) => {
    setFilters((prev) => ({ ...prev, [key]: value }))
  }, [])

  const resetFilters = useCallback(() => {
    setFilters({
      query: "",
      fileType: "all",
      sortBy: "name",
      sortOrder: "asc",
    })
  }, [])

  return {
    filters,
    filteredFiles: filteredAndSortedFiles,
    updateFilter,
    resetFilters,
    hasActiveFilters: filters.query.trim() !== "" || filters.fileType !== "all",
  }
}
