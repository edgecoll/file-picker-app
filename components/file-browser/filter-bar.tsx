"use client"

import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { XIcon, FilterIcon } from "lucide-react"
import type { SearchFilters } from "@/hooks/use-file-search"

interface FilterBarProps {
  filters: SearchFilters
  onFilterChange: <K extends keyof SearchFilters>(key: K, value: SearchFilters[K]) => void
  onResetFilters: () => void
  hasActiveFilters: boolean
  resultCount: number
}

export function FilterBar({ filters, onFilterChange, onResetFilters, hasActiveFilters, resultCount }: FilterBarProps) {
  const fileTypeLabels = {
    all: "All Files",
    folders: "Folders",
    documents: "Documents",
    images: "Images",
    videos: "Videos",
    audio: "Audio",
    other: "Other",
  }

  return (
    <div className="flex items-center justify-between gap-4 p-4 bg-muted/30 border-b">
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2">
          <FilterIcon className="h-4 w-4 text-muted-foreground" />
          <span className="text-sm font-medium">Filters:</span>
        </div>

        <Select value={filters.fileType} onValueChange={(value) => onFilterChange("fileType", value as any)}>
          <SelectTrigger className="w-36">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {Object.entries(fileTypeLabels).map(([value, label]) => (
              <SelectItem key={value} value={value}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {hasActiveFilters && (
          <div className="flex items-center gap-2">
            {filters.query && (
              <Badge variant="secondary" className="gap-1">
                Search: "{filters.query}"
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-4 w-4 p-0 hover:bg-transparent"
                  onClick={() => onFilterChange("query", "")}
                >
                  <XIcon className="h-3 w-3" />
                </Button>
              </Badge>
            )}

            {filters.fileType !== "all" && (
              <Badge variant="secondary" className="gap-1">
                Type: {fileTypeLabels[filters.fileType]}
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-4 w-4 p-0 hover:bg-transparent"
                  onClick={() => onFilterChange("fileType", "all")}
                >
                  <XIcon className="h-3 w-3" />
                </Button>
              </Badge>
            )}

            <Button variant="outline" size="sm" onClick={onResetFilters}>
              Clear All
            </Button>
          </div>
        )}
      </div>

      <div className="text-sm text-muted-foreground">
        {resultCount} {resultCount === 1 ? "item" : "items"}
      </div>
    </div>
  )
}
