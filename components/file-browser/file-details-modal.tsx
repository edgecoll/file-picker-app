"use client";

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
import getFileIcon from "./file-icon";
import { formatFileSize } from "./utils";

interface FileDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  file: DriveFile | null;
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
      <DialogContent className="w-[95vw] max-w-2xl h-[90vh] max-h-[90vh] p-0 ">
        <DialogHeader className="p-3 px-2 sm:p-6 pb-0 sm:pb-4 flex-shrink-0">
          <DialogTitle className="flex items-center gap-2 sm:gap-3 text-lg sm:text-xl mt-6">
            {getFileIcon(file.content_mime)}
            <span className="truncate text-sm sm:text-base">{fileName}</span>
          </DialogTitle>
        </DialogHeader>

        <ScrollArea className="flex-1 px-4 sm:px-6 pb-4 sm:pb-6 overflow-hidden">
          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          ) : error ? (
            <div className="text-center py-8">
              <p className="text-destructive mb-4 text-sm">{error}</p>
              <Button onClick={fetchFileDetails} variant="outline" size="sm">
                Try Again
              </Button>
            </div>
          ) : fileDetails ? (
            <div className="space-y-4 sm:space-y-6">
              {/* Basic Information */}
              <div className="space-y-3 sm:space-y-4">
                <h3 className="text-base sm:text-lg font-semibold flex items-center gap-2">
                  <FileIcon className="h-4 w-4 sm:h-5 sm:w-5" />
                  File Information
                </h3>

                <div className="grid grid-cols-1 gap-3 sm:gap-4">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-xs sm:text-sm">
                      <HashIcon className="h-3 w-3 sm:h-4 sm:w-4 text-muted-foreground flex-shrink-0" />
                      <span className="font-medium">Resource ID:</span>
                    </div>
                    <div className="text-xs sm:text-sm text-muted-foreground font-mono bg-muted p-2 rounded overflow-x-auto">
                      <div className="min-w-0 break-all">
                        {fileDetails.resource_id}
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm">
                      <Badge variant="outline" className="text-xs">
                        {fileDetails.status}
                      </Badge>
                      <Badge variant="secondary" className="text-xs break-all">
                        {fileDetails.content_mime}
                      </Badge>
                    </div>
                  </div>
                </div>

                {fileDetails.size && (
                  <div className="flex items-center gap-2 text-xs sm:text-sm">
                    <HardDriveIcon className="h-3 w-3 sm:h-4 sm:w-4 text-muted-foreground flex-shrink-0" />
                    <span className="font-medium">Size:</span>
                    <span>{formatFileSize(fileDetails.size)}</span>
                  </div>
                )}
              </div>

              <Separator />

              {/* Timestamps */}
              <div className="space-y-3 sm:space-y-4">
                <h3 className="text-base sm:text-lg font-semibold flex items-center gap-2">
                  <CalendarIcon className="h-4 w-4 sm:h-5 sm:w-5" />
                  Timestamps
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                  <div className="space-y-1 sm:space-y-2">
                    <p className="text-xs sm:text-sm font-medium">Created</p>
                    <p className="text-xs sm:text-sm text-muted-foreground break-words">
                      {format(new Date(fileDetails.created_at), "PPpp")}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {formatDistanceToNow(new Date(fileDetails.created_at), {
                        addSuffix: true,
                      })}
                    </p>
                  </div>

                  <div className="space-y-1 sm:space-y-2">
                    <p className="text-xs sm:text-sm font-medium">Modified</p>
                    <p className="text-xs sm:text-sm text-muted-foreground break-words">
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
                  <div className="space-y-1 sm:space-y-2">
                    <p className="text-xs sm:text-sm font-medium">Indexed</p>
                    <p className="text-xs sm:text-sm text-muted-foreground break-words">
                      {format(new Date(fileDetails.indexed_at), "PPpp")}
                    </p>
                  </div>
                )}
              </div>

              <Separator />

              {/* Metadata */}
              <div className="space-y-3 sm:space-y-4">
                <h3 className="text-base sm:text-lg font-semibold flex items-center gap-2">
                  <UserIcon className="h-4 w-4 sm:h-5 sm:w-5" />
                  Metadata
                </h3>

                <div className="space-y-2 sm:space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 sm:gap-0">
                    <span className="text-xs sm:text-sm font-medium">
                      Created by:
                    </span>
                    <span className="text-xs sm:text-sm text-muted-foreground break-words">
                      {fileDetails.dataloader_metadata.created_by}
                    </span>
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 sm:gap-0">
                    <span className="text-xs sm:text-sm font-medium">
                      Last modified by:
                    </span>
                    <span className="text-xs sm:text-sm text-muted-foreground break-words">
                      {fileDetails.dataloader_metadata.last_modified_by}
                    </span>
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 sm:gap-0">
                    <span className="text-xs sm:text-sm font-medium">
                      Content hash:
                    </span>
                    <div className="text-xs text-muted-foreground font-mono bg-muted p-1 rounded overflow-x-auto">
                      <div className="min-w-0 break-all">
                        {fileDetails.content_hash}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Web URL */}
              {fileDetails.dataloader_metadata.web_url && (
                <>
                  <Separator />
                  <div className="space-y-3 sm:space-y-4">
                    <h3 className="text-base sm:text-lg font-semibold flex items-center gap-2">
                      <LinkIcon className="h-4 w-4 sm:h-5 sm:w-5" />
                      Access
                    </h3>

                    <Button
                      variant="outline"
                      className="w-full justify-start bg-transparent text-xs sm:text-sm"
                      onClick={() =>
                        window.open(
                          fileDetails.dataloader_metadata.web_url,
                          "_blank"
                        )
                      }
                    >
                      <ExternalLinkIcon className="h-3 w-3 sm:h-4 sm:w-4 mr-2 flex-shrink-0" />
                      <span className="truncate">Open in Google Drive</span>
                    </Button>
                  </div>
                </>
              )}
            </div>
          ) : (
            <div className="text-center py-8">
              <p className="text-muted-foreground text-sm">
                No details available
              </p>
            </div>
          )}
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
