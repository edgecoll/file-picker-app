"use client";

import { DriveFile } from "@/lib/types";
import { FileItem } from "./file-item";
import { Skeleton } from "@/components/ui/skeleton";

interface FileListProps {
  files: DriveFile[];
  viewMode: "grid" | "list";
  selectedFiles: DriveFile[];
  onFileSelect: (file: DriveFile) => void;
  onFileDoubleClick: (file: DriveFile) => void;
  isLoading?: boolean;
  isKnowledgeBase?: boolean;
  onFileDelete: (file: DriveFile) => void;
}

export function FileList({
  files,
  viewMode,
  selectedFiles,
  onFileSelect,
  onFileDoubleClick,
  isLoading = false,
  isKnowledgeBase = false,
  onFileDelete,
}: FileListProps) {
  if (isLoading) {
    return (
      <div
        data-testid="loading-skeleton"
        aria-live="polite"
        className={
          viewMode === "grid"
            ? "grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4"
            : "space-y-2"
        }
      >
        {Array.from({ length: 8 }).map((_, i) => (
          <div
            key={i}
            className={
              viewMode === "grid"
                ? "space-y-3"
                : "flex items-center space-x-3 p-3"
            }
          >
            <Skeleton
              className={
                viewMode === "grid"
                  ? "h-12 w-12 rounded-lg mx-auto"
                  : "h-5 w-5 rounded"
              }
            />
            <div
              className={viewMode === "grid" ? "space-y-2" : "flex-1 space-y-1"}
            >
              <Skeleton
                className={
                  viewMode === "grid" ? "h-4 w-24 mx-auto" : "h-4 w-32"
                }
              />
              <Skeleton
                className={
                  viewMode === "grid" ? "h-3 w-16 mx-auto" : "h-3 w-20"
                }
              />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (files.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
          <svg
            className="w-8 h-8 text-muted-foreground"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
            />
          </svg>
        </div>
        <h3 className="text-lg font-medium text-foreground mb-2">
          No files found
        </h3>
        <p className="text-muted-foreground">
          This folder is empty or no files match your search.
        </p>
      </div>
    );
  }

  return (
    <div
      data-testid="file-list-container"
      className={
        viewMode === "grid"
          ? "grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4"
          : "space-y-1"
      }
    >
      {files.map((file) => (
        <FileItem
          key={file.resource_id}
          file={file}
          viewMode={viewMode}
          onSelect={onFileSelect}
          onDoubleClick={onFileDoubleClick}
          isSelected={selectedFiles.some(
            (f) => f.resource_id === file.resource_id
          )}
          isKnowledgeBase={isKnowledgeBase}
          onDelete={onFileDelete}
        />
      ))}
    </div>
  );
}
