"use client";

import { DriveFile } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Trash2Icon as DeleteIcon } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import getFileIcon from "./file-icon";
import { formatFileSize } from "./utils";

interface FileItemProps {
  file: DriveFile;
  viewMode: "grid" | "list";
  onSelect: (file: DriveFile) => void;
  onDoubleClick: (file: DriveFile) => void;
  isSelected: boolean;
  isKnowledgeBase?: boolean;
  onDelete: (file: DriveFile) => void;
  isMobile: boolean;
}

export function FileItem({
  file,
  viewMode,
  onSelect,
  onDoubleClick,
  isSelected,
  isKnowledgeBase = false,
  onDelete,
  isMobile,
}: FileItemProps) {
  const isFolder = file.inode_type === "directory";
  const modifiedDate = new Date(file.modified_at);
  const timeAgo = formatDistanceToNow(modifiedDate, { addSuffix: true });
  const fileName =
    file.inode_path.path.split("/").pop() || file.inode_path.path;
  if (viewMode === "grid") {
    return (
      <Card
        data-testId="file-item"
        aria-selected={isSelected}
        className={`p-3 cursor-pointer transition-all hover:shadow-md ${
          isSelected ? "ring-2 ring-primary bg-accent/10" : ""
        }`}
        onClick={() => onSelect(file)}
        onDoubleClick={() => onDoubleClick(file)}
      >
        <div
          data-testid="file-item-content"
          className={`${
            file.inode_type === "directory" ? "mt-4" : "mt-0"
          } flex flex-col items-center space-y-2`}
        >
          <div className="flex items-center justify-center w-12 h-12 rounded-lg bg-muted">
            {getFileIcon(file.content_mime, "xl")}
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
      data-testid="file-item"
      className={`flex flex-row items-center space-x-4 p-2 sm:p-3 rounded-lg cursor-pointer transition-all hover:bg-accent/50 ${
        isSelected ? "bg-accent/10 ring-1 ring-primary" : ""
      }`}
    >
      {!isKnowledgeBase && isMobile && (
        <input
          type="checkbox"
          checked={isSelected}
          onChange={() => onDoubleClick(file)}
          onClick={(e) => e.stopPropagation()}
          className="h-4 w-4"
          data-testid="file-item-checkbox"
        />
      )}
      <div
        data-testid="file-item-content"
        className="flex items-center space-x-4 flex-1 min-w-0"
        onClick={() => onSelect(file)}
        onDoubleClick={() => onDoubleClick(file)}
      >
        <div className="flex-shrink-0">{getFileIcon(file.content_mime)}</div>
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
              className={`h-6 w-6 p-0 ${
                !isKnowledgeBase ? "hidden group-hover:inline-flex" : ""
              }`}
            >
              {<DeleteIcon className="h-3 w-3" />}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
