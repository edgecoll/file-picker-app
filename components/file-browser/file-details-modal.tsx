"use client";

import type React from "react";

import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  FileIcon,
  FolderIcon,
  CalendarIcon,
  UserIcon,
  LinkIcon,
  HashIcon,
  HardDriveIcon,
  ExternalLinkIcon,
} from "lucide-react";
import { formatDistanceToNow, format } from "date-fns";
import type { DriveFile, FileDetails } from "@/lib/types";
import { DriveAPI } from "@/lib/drive";

interface FileDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  file: DriveFile | null;
}

function formatFileSize(bytes: number): string {
  const units = ["B", "KB", "MB", "GB"];
  let unitIndex = 0;
  let fileSize = bytes;

  while (fileSize >= 1024 && unitIndex < units.length - 1) {
    fileSize /= 1024;
    unitIndex++;
  }

  return `${fileSize.toFixed(1)} ${units[unitIndex]}`;
}

function getFileIcon(mimeType: string): React.ReactNode {
  if (mimeType === "directory") {
    return <FolderIcon className="h-6 w-6 text-blue-500" />;
  }
  return <FileIcon className="h-6 w-6 text-muted-foreground" />;
}

export function FileDetailsModal({
  isOpen,
  onClose,
  file,
}: FileDetailsModalProps) {
  const [fileDetails, setFileDetails] = useState<FileDetails | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen && file) {
      fetchFileDetails();
    }
  }, [isOpen, file]);

  const fetchFileDetails = async () => {
    if (!file) return;

    setIsLoading(true);
    setError(null);

    try {
      const api = new DriveAPI();
      const details = await api.getFileInfo(file.resource_id);
      setFileDetails(details.file);
    } catch (err) {
      setError("Failed to load file details");
      console.error("Error fetching file details:", err);
    } finally {
      setIsLoading(false);
    }
  };

  if (!file) return null;

  const fileName =
    file.inode_path.path.split("/").pop() || file.inode_path.path;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[80vh] p-0">
        <DialogHeader className="p-6 pb-4">
          <DialogTitle className="flex items-center gap-3 text-xl">
            {getFileIcon(file.inode_type)}
            <span className="truncate">{fileName}</span>
          </DialogTitle>
        </DialogHeader>

        <ScrollArea className="px-6 pb-6">
          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          ) : error ? (
            <div className="text-center py-8">
              <p className="text-destructive mb-4">{error}</p>
              <Button onClick={fetchFileDetails} variant="outline">
                Try Again
              </Button>
            </div>
          ) : fileDetails ? (
            <div className="space-y-6">
              {/* Basic Information */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold flex items-center gap-2">
                  <FileIcon className="h-5 w-5" />
                  File Information
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-sm">
                      <HashIcon className="h-4 w-4 text-muted-foreground" />
                      <span className="font-medium">Resource ID:</span>
                    </div>
                    <p className="text-sm text-muted-foreground font-mono bg-muted p-2 rounded">
                      {fileDetails.resource_id}
                    </p>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-sm">
                      <Badge variant="outline">{fileDetails.status}</Badge>
                      <Badge variant="secondary">
                        {fileDetails.content_mime}
                      </Badge>
                    </div>
                  </div>
                </div>

                {fileDetails.size && (
                  <div className="flex items-center gap-2 text-sm">
                    <HardDriveIcon className="h-4 w-4 text-muted-foreground" />
                    <span className="font-medium">Size:</span>
                    <span>{formatFileSize(fileDetails.size)}</span>
                  </div>
                )}
              </div>

              <Separator />

              {/* Timestamps */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold flex items-center gap-2">
                  <CalendarIcon className="h-5 w-5" />
                  Timestamps
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <p className="text-sm font-medium">Created</p>
                    <p className="text-sm text-muted-foreground">
                      {format(new Date(fileDetails.created_at), "PPpp")}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {formatDistanceToNow(new Date(fileDetails.created_at), {
                        addSuffix: true,
                      })}
                    </p>
                  </div>

                  <div className="space-y-2">
                    <p className="text-sm font-medium">Modified</p>
                    <p className="text-sm text-muted-foreground">
                      {format(new Date(fileDetails.modified_at), "PPpp")}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {formatDistanceToNow(new Date(fileDetails.modified_at), {
                        addSuffix: true,
                      })}
                    </p>
                  </div>
                </div>

                {fileDetails.indexed_at && (
                  <div className="space-y-2">
                    <p className="text-sm font-medium">Indexed</p>
                    <p className="text-sm text-muted-foreground">
                      {format(new Date(fileDetails.indexed_at), "PPpp")}
                    </p>
                  </div>
                )}
              </div>

              <Separator />

              {/* Metadata */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold flex items-center gap-2">
                  <UserIcon className="h-5 w-5" />
                  Metadata
                </h3>

                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Created by:</span>
                    <span className="text-sm text-muted-foreground">
                      {fileDetails.dataloader_metadata.created_by}
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">
                      Last modified by:
                    </span>
                    <span className="text-sm text-muted-foreground">
                      {fileDetails.dataloader_metadata.last_modified_by}
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Content hash:</span>
                    <span className="text-xs text-muted-foreground font-mono bg-muted p-1 rounded">
                      {fileDetails.content_hash}
                    </span>
                  </div>
                </div>
              </div>

              {/* Web URL */}
              {fileDetails.dataloader_metadata.web_url && (
                <>
                  <Separator />
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold flex items-center gap-2">
                      <LinkIcon className="h-5 w-5" />
                      Access
                    </h3>

                    <Button
                      variant="outline"
                      className="w-full justify-start bg-transparent"
                      onClick={() =>
                        window.open(
                          fileDetails.dataloader_metadata.web_url,
                          "_blank"
                        )
                      }
                    >
                      <ExternalLinkIcon className="h-4 w-4 mr-2" />
                      Open in Google Drive
                    </Button>
                  </div>
                </>
              )}
            </div>
          ) : (
            <div className="text-center py-8">
              <p className="text-muted-foreground">No details available</p>
            </div>
          )}
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
