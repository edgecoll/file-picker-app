"use client"

import { useState, useCallback } from "react"
import { useDriveFiles, useDriveFolders, useRefreshFiles } from "@/hooks/use-drive-files"
import { useFileSearch } from "@/hooks/use-file-search"
import { useAuthState } from "@/hooks/use-auth-state"
import { Toolbar } from "./toolbar"
import { FilterBar } from "./filter-bar"
import { Breadcrumb } from "./breadcrumb"
import { Sidebar } from "./sidebar"
import { FileList } from "./file-list"
import { ErrorState } from "./error-state"
import { ErrorBoundary } from "./error-boundary"
import { LoadingSkeleton } from "./loading-skeleton"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { UserIcon, LogOutIcon } from "lucide-react"
import type { DriveFile } from "@/lib/google-drive"

interface FilePickerProps {
  onFileSelect?: (files: DriveFile[]) => void
  multiSelect?: boolean
  allowedTypes?: string[]
  maxFiles?: number
}

export function FilePicker({ onFileSelect, multiSelect = false, allowedTypes, maxFiles = 10 }: FilePickerProps) {
  const { authState, logout } = useAuthState()
  const [currentFolderId, setCurrentFolderId] = useState("root")
  const [selectedFiles, setSelectedFiles] = useState<string[]>([])
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid")
  const [breadcrumbPath, setBreadcrumbPath] = useState([{ id: "root", name: "My Drive" }])

  const {
    data: files = [],
    isLoading: filesLoading,
    error: filesError,
    refetch: refetchFiles,
  } = useDriveFiles(currentFolderId, undefined, "name", authState.accessToken || undefined)

  const {
    data: folders = [],
    isLoading: foldersLoading,
    error: foldersError,
  } = useDriveFolders(currentFolderId, authState.accessToken || undefined)

  const refreshFilesMutation = useRefreshFiles()

  const { filters, filteredFiles, updateFilter, resetFilters, hasActiveFilters } = useFileSearch(files)

  const handleFolderSelect = useCallback(
    (folderId: string) => {
      setCurrentFolderId(folderId)
      setSelectedFiles([])

      // Update breadcrumb path
      if (folderId === "root") {
        setBreadcrumbPath([{ id: "root", name: "My Drive" }])
      } else {
        const folder = folders.find((f) => f.id === folderId)
        if (folder) {
          setBreadcrumbPath((prev) => [...prev, { id: folder.id, name: folder.name }])
        }
      }
    },
    [folders],
  )

  const handleFileSelect = useCallback(
    (file: DriveFile) => {
      if (file.mimeType === "application/vnd.google-apps.folder") {
        handleFolderSelect(file.id)
        return
      }

      if (multiSelect) {
        setSelectedFiles((prev) => {
          if (prev.includes(file.id)) {
            return prev.filter((id) => id !== file.id)
          }
          if (prev.length >= maxFiles) {
            return prev
          }
          return [...prev, file.id]
        })
      } else {
        setSelectedFiles([file.id])
      }
    },
    [multiSelect, maxFiles, handleFolderSelect],
  )

  const handleFileDoubleClick = useCallback(
    (file: DriveFile) => {
      if (file.mimeType === "application/vnd.google-apps.folder") {
        handleFolderSelect(file.id)
      } else if (onFileSelect) {
        const selectedFileObjects = files.filter((f) => selectedFiles.includes(f.id) || f.id === file.id)
        onFileSelect(selectedFileObjects)
      }
    },
    [files, selectedFiles, onFileSelect, handleFolderSelect],
  )

  const handleRefresh = useCallback(() => {
    refreshFilesMutation.mutate({
      folderId: currentFolderId,
      accessToken: authState.accessToken || undefined,
    })
  }, [currentFolderId, authState.accessToken, refreshFilesMutation])

  const handleSelectFiles = () => {
    if (onFileSelect && selectedFiles.length > 0) {
      const selectedFileObjects = files.filter((f) => selectedFiles.includes(f.id))
      onFileSelect(selectedFileObjects)
    }
  }

  if (!authState.isAuthenticated) {
    return (
      <Card className="p-8 text-center">
        <div className="flex flex-col items-center space-y-4">
          <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
            <UserIcon className="w-8 h-8 text-primary" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-foreground mb-2">Sign in to Google Drive</h3>
            <p className="text-muted-foreground mb-4">Connect your Google Drive account to browse and select files.</p>
            <Button>Sign in with Google</Button>
          </div>
        </div>
      </Card>
    )
  }

  return (
    <ErrorBoundary>
      <div className="flex flex-col h-screen bg-background">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b bg-card">
          <div className="flex items-center space-x-3">
            <h1 className="text-xl font-semibold text-foreground">Google Drive File Picker</h1>
            {selectedFiles.length > 0 && <Badge variant="secondary">{selectedFiles.length} selected</Badge>}
          </div>
          <div className="flex items-center space-x-3">
            {authState.user && (
              <div className="flex items-center space-x-2 text-sm">
                <img
                  src={authState.user.picture || "/placeholder.svg"}
                  alt={authState.user.name}
                  className="w-6 h-6 rounded-full"
                />
                <span className="text-muted-foreground">{authState.user.name}</span>
              </div>
            )}
            <Button variant="outline" size="sm" onClick={logout}>
              <LogOutIcon className="w-4 h-4 mr-2" />
              Sign Out
            </Button>
          </div>
        </div>

        <div className="flex flex-1 overflow-hidden">
          {/* Sidebar */}
          <Sidebar
            folders={folders}
            currentFolderId={currentFolderId}
            onFolderSelect={handleFolderSelect}
            isLoading={foldersLoading}
          />

          {/* Main Content */}
          <div className="flex-1 flex flex-col overflow-hidden">
            {/* Breadcrumb */}
            <Breadcrumb path={breadcrumbPath} onNavigate={handleFolderSelect} />

            {/* Toolbar */}
            <Toolbar
              viewMode={viewMode}
              onViewModeChange={setViewMode}
              searchQuery={filters.query}
              onSearchChange={(query) => updateFilter("query", query)}
              sortBy={filters.sortBy}
              onSortChange={(sortBy) => updateFilter("sortBy", sortBy as any)}
              sortOrder={filters.sortOrder}
              onSortOrderChange={(order) => updateFilter("sortOrder", order)}
              onRefresh={handleRefresh}
              isLoading={filesLoading || refreshFilesMutation.isPending}
            />

            {/* Filter Bar */}
            {(hasActiveFilters || filteredFiles.length !== files.length) && (
              <FilterBar
                filters={filters}
                onFilterChange={updateFilter}
                onResetFilters={resetFilters}
                hasActiveFilters={hasActiveFilters}
                resultCount={filteredFiles.length}
              />
            )}

            {/* File List */}
            <div className="flex-1 overflow-auto p-4">
              {filesError ? (
                <ErrorState error={filesError} onRetry={() => refetchFiles()} />
              ) : filesLoading ? (
                <LoadingSkeleton viewMode={viewMode} />
              ) : (
                <FileList
                  files={filteredFiles}
                  viewMode={viewMode}
                  selectedFiles={selectedFiles}
                  onFileSelect={handleFileSelect}
                  onFileDoubleClick={handleFileDoubleClick}
                />
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        {onFileSelect && selectedFiles.length > 0 && (
          <div className="flex items-center justify-between p-4 border-t bg-card">
            <div className="text-sm text-muted-foreground">
              {selectedFiles.length} of {maxFiles} files selected
            </div>
            <div className="flex items-center space-x-2">
              <Button variant="outline" onClick={() => setSelectedFiles([])}>
                Clear Selection
              </Button>
              <Button onClick={handleSelectFiles}>
                Select {selectedFiles.length} {selectedFiles.length === 1 ? "File" : "Files"}
              </Button>
            </div>
          </div>
        )}
      </div>
    </ErrorBoundary>
  )
}
