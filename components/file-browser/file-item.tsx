"use client";

import { DriveFile } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  FileIcon,
  FolderIcon,
  FileTextIcon,
  ImageIcon,
  VideoIcon,
  MusicIcon,
  ArchiveIcon,
  Trash2Icon as DeleteIcon,
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";

interface FileItemProps {
  file: DriveFile;
  viewMode: "grid" | "list";
  onSelect: (file: DriveFile) => void;
  onDoubleClick: (file: DriveFile) => void;
  isSelected: boolean;
  isKnowledgeBase?: boolean;
  onDelete: (file: DriveFile) => void;
}

function getFileIcon(mimeType: string, size: string = "sm"): React.ReactNode {
  const iconSize = size === "xl" ? "h-8 w-8" : "h-5 w-5";
  if (mimeType === "directory") {
    return <FolderIcon className={`${iconSize} text-blue-500`} />;
  }

  if (mimeType.startsWith("image/")) {
    return <ImageIcon className={`${iconSize} text-green-500`} />;
  }

  if (mimeType.startsWith("video/")) {
    return <VideoIcon className={`${iconSize} text-purple-500`} />;
  }

  if (mimeType.startsWith("audio/")) {
    return <MusicIcon className={`${iconSize} text-orange-500`} />;
  }

  if (mimeType.includes("file")) {
    return <FileTextIcon className={`${iconSize} text-red-500`} />;
  }

  if (mimeType.includes("zip") || mimeType.includes("archive")) {
    return <ArchiveIcon className={`${iconSize} text-yellow-500`} />;
  }

  return <FileIcon className={`${iconSize} text-muted-foreground`} />;
}

function formatFileSize(bytes?: number): string {
  if (!bytes) return "";

  const units = ["B", "KB", "MB", "GB"];
  let unitIndex = 0;
  let fileSize = bytes;

  while (fileSize >= 1024 && unitIndex < units.length - 1) {
    fileSize /= 1024;
    unitIndex++;
  }

  return `${fileSize.toFixed(1)} ${units[unitIndex]}`;
}

export function FileItem({
  file,
  viewMode,
  onSelect,
  onDoubleClick,
  isSelected,
  isKnowledgeBase = false,
  onDelete,
}: FileItemProps) {
  const isFolder = file.inode_type === "directory";
  const modifiedDate = new Date(file.modified_at);
  const timeAgo = formatDistanceToNow(modifiedDate, { addSuffix: true });
  const fileName =
    file.inode_path.path.split("/").pop() || file.inode_path.path;
  if (viewMode === "grid") {
    return (
      <Card
        className={`p-3 cursor-pointer transition-all hover:shadow-md ${
          isSelected ? "ring-2 ring-primary bg-accent/10" : ""
        }`}
        onClick={() => onSelect(file)}
        onDoubleClick={() => onDoubleClick(file)}
      >
        <div
          className={`${
            file.inode_type === "directory" ? "mt-4" : "mt-0"
          } flex flex-col items-center space-y-2`}
        >
          <div className="flex items-center justify-center w-12 h-12 rounded-lg bg-muted">
            {getFileIcon(file.inode_type, "xl")}
          </div>
          <div className="text-center space-y-1 w-full">
            <p className="text-sm font-medium truncate" title={fileName}>
              {fileName}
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
    );
  }

  return (
    <div
      className={`flex items-center space-x-3 p-3 rounded-lg cursor-pointer transition-all hover:bg-accent/50 ${
        isSelected ? "bg-accent/10 ring-1 ring-primary" : ""
      }`}
      onClick={() => onSelect(file)}
      onDoubleClick={() => onDoubleClick(file)}
    >
      <div className="flex-shrink-0">{getFileIcon(file.inode_type)}</div>
      <div className="flex-1 min-w-0">
        <p
          className="text-sm font-medium text-foreground truncate"
          title={fileName}
        >
          {fileName}
        </p>
        <p className="text-xs text-muted-foreground">Modified {timeAgo}</p>
      </div>
      <div className="flex items-center space-x-2 text-xs text-muted-foreground">
        {!isFolder && file.size && <span>{formatFileSize(file.size)}</span>}
        {!isFolder && (
          <Button
            onClick={() => onDelete(file)}
            variant="ghost"
            size="sm"
            className="h-6 w-6 p-0"
          >
            {isKnowledgeBase && <DeleteIcon className="h-3 w-3" />}
          </Button>
        )}
      </div>
    </div>
  );
}
