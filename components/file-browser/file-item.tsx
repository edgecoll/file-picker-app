"use client"

import type { DriveFile } from "@/lib/google-drive"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  FileIcon,
  FolderIcon,
  FileTextIcon,
  ImageIcon,
  VideoIcon,
  MusicIcon,
  ArchiveIcon,
  MoreHorizontalIcon,
} from "lucide-react"
import { formatDistanceToNow } from "date-fns"

interface FileItemProps {
  file: DriveFile
  viewMode: "grid" | "list"
  onSelect: (file: DriveFile) => void
  onDoubleClick: (file: DriveFile) => void
  isSelected: boolean
}

function getFileIcon(mimeType: string) {
  if (mimeType === "application/vnd.google-apps.folder") {
    return <FolderIcon className="h-5 w-5 text-blue-500" />
  }

  if (mimeType.startsWith("image/")) {
    return <ImageIcon className="h-5 w-5 text-green-500" />
  }

  if (mimeType.startsWith("video/")) {
    return <VideoIcon className="h-5 w-5 text-purple-500" />
  }

  if (mimeType.startsWith("audio/")) {
    return <MusicIcon className="h-5 w-5 text-orange-500" />
  }

  if (mimeType.includes("pdf") || mimeType.includes("document") || mimeType.includes("text")) {
    return <FileTextIcon className="h-5 w-5 text-red-500" />
  }

  if (mimeType.includes("zip") || mimeType.includes("archive")) {
    return <ArchiveIcon className="h-5 w-5 text-yellow-500" />
  }

  return <FileIcon className="h-5 w-5 text-muted-foreground" />
}

function formatFileSize(bytes?: string): string {
  if (!bytes) return ""

  const size = Number.parseInt(bytes)
  const units = ["B", "KB", "MB", "GB"]
  let unitIndex = 0
  let fileSize = size

  while (fileSize >= 1024 && unitIndex < units.length - 1) {
    fileSize /= 1024
    unitIndex++
  }

  return `${fileSize.toFixed(1)} ${units[unitIndex]}`
}

export function FileItem({ file, viewMode, onSelect, onDoubleClick, isSelected }: FileItemProps) {
  const isFolder = file.mimeType === "application/vnd.google-apps.folder"
  const modifiedDate = new Date(file.modifiedTime)
  const timeAgo = formatDistanceToNow(modifiedDate, { addSuffix: true })

  if (viewMode === "grid") {
    return (
      <Card
        className={`p-4 cursor-pointer transition-all hover:shadow-md ${
          isSelected ? "ring-2 ring-primary bg-accent/10" : ""
        }`}
        onClick={() => onSelect(file)}
        onDoubleClick={() => onDoubleClick(file)}
      >
        <div className="flex flex-col items-center space-y-3">
          <div className="flex items-center justify-center w-12 h-12 rounded-lg bg-muted">
            {getFileIcon(file.mimeType)}
          </div>
          <div className="text-center space-y-1">
            <p className="text-sm font-medium text-balance line-clamp-2" title={file.name}>
              {file.name}
            </p>
            <div className="flex flex-col items-center space-y-1 text-xs text-muted-foreground">
              <span>{timeAgo}</span>
              {!isFolder && file.size && (
                <Badge variant="secondary" className="text-xs">
                  {formatFileSize(file.size)}
                </Badge>
              )}
            </div>
          </div>
        </div>
      </Card>
    )
  }

  return (
    <div
      className={`flex items-center space-x-3 p-3 rounded-lg cursor-pointer transition-all hover:bg-accent/50 ${
        isSelected ? "bg-accent/10 ring-1 ring-primary" : ""
      }`}
      onClick={() => onSelect(file)}
      onDoubleClick={() => onDoubleClick(file)}
    >
      <div className="flex-shrink-0">{getFileIcon(file.mimeType)}</div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-foreground truncate" title={file.name}>
          {file.name}
        </p>
        <p className="text-xs text-muted-foreground">Modified {timeAgo}</p>
      </div>
      <div className="flex items-center space-x-2 text-xs text-muted-foreground">
        {!isFolder && file.size && <span>{formatFileSize(file.size)}</span>}
        <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
          <MoreHorizontalIcon className="h-3 w-3" />
        </Button>
      </div>
    </div>
  )
}
