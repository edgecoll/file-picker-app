"use client";

import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import type { DriveFile } from "@/lib/types";
import { DriveAPI } from "@/lib/drive";
import { handleFolderSelect } from "../file-browser/utils";
import { Badge } from "../ui/badge";
import getFileIcon from "../file-browser/file-icon";
import { formatFileSize } from "../file-browser/utils";
import { LoadingSkeleton } from "../file-browser/loading-filelist-skeleton";
import { useToast } from "@/hooks/use-toast";
interface AddFilesModalProps {
  isOpen: boolean;
  onClose: () => void;
  knowledgebaseId: string;
}

export function AddFilesModal({
  isOpen,
  onClose,
  knowledgebaseId,
}: AddFilesModalProps) {
  const { toast } = useToast();
  const [filesLoading, setFilesLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [files, setFiles] = useState<DriveFile[] | null>(null);
  const [selectedFiles, setSelectedFiles] = useState<DriveFile[]>([]);
  const [folders, setFolders] = useState<DriveFile[]>([]);
  const [breadcrumbPath, setBreadcrumbPath] = useState([
    { id: "root", name: "My Drive" },
  ]);

  useEffect(() => {
    if (isOpen) {
      fetchFileList();
    }
  }, [isOpen]);

  const fetchFileList = async () => {
    setFilesLoading(true);
    setError(null);

    try {
      const api = new DriveAPI();
      const fetchedFiles = await api.listFiles();
      setFiles(fetchedFiles);
      const folders = fetchedFiles.filter(
        (file) => file.inode_type === "directory"
      );
      setFolders(folders);
    } catch (err) {
      setError("Failed to load files. Please try again.");
    } finally {
      setFilesLoading(false);
    }
  };

  const handleAddFilesToKnowledgeBase = async () => {
    setFilesLoading(true);
    try {
      const api = new DriveAPI();
      const result = await api.addFilesToKnowledgeBase(
        knowledgebaseId,
        selectedFiles
      );
      if (result.success) {
        setFilesLoading(true);
        toast({
          title: "File added",
          description: "Selected file has been added to the knowledge base.",
          duration: 4000,
        });
        onClose();
        setTimeout(() => {
          window.location.reload();
        }, 3000);
      } else {
        setError(
          "Failed to add files to the knowledge base. Please try again."
        );
      }
    } catch (err) {
      setError("An error occurred. Please try again.");
    } finally {
      setFilesLoading(false);
    }
  };
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="w-[95vw]  max-w-4xl sm:w-[50vw] sm:max-w-full h-[90vh] max-h-[90vh] p-0 flex flex-col">
        <DialogHeader className="px-4 sm:px-6 pt-4 flex-shrink-0">
          <DialogTitle className="flex flex-col items-center gap-3 text-lg sm:text-xl">
            <div className="text-center">
              File Picker{" "}
              {selectedFiles.length > 0 && (
                <Badge variant="secondary">
                  {selectedFiles.length} selected
                </Badge>
              )}
            </div>
            <div className="text-xs sm:text-sm text-center px-2">
              Limited version: You can only upload one file at a time
            </div>
          </DialogTitle>
        </DialogHeader>

        <ScrollArea className="flex-1 px-4 sm:px-6 min-h-0 w-full">
          {filesLoading ? (
            <LoadingSkeleton viewMode="list" />
          ) : error ? (
            <div className="text-center py-8">
              <p className="text-destructive mb-4 text-sm px-2">{error}</p>
              <Button onClick={fetchFileList} variant="outline" size="sm">
                Try Again
              </Button>
            </div>
          ) : files ? (
            <div className="pb-4">
              <div className="flex w-full min-h-max flex-col gap-1 rounded-t-lg border border-border bg-background px-1">
                <div className="sticky flex h-9 items-center gap-2 pl-2 sm:pl-2.5 text-xs sm:text-sm">
                  <div className="flex flex-grow items-center gap-2">
                    <p>Name</p>
                  </div>
                  <div className="hidden xs:block w-16 sm:w-20 text-right">
                    Size
                  </div>
                </div>
              </div>
              {breadcrumbPath.length > 1 && (
                <div className="relative flex min-h-max flex-col gap-1 border border-t-0 border-b-0 border-border bg-background p-1">
                  <div
                    className="flex h-9 items-center gap-0.5 rounded-md pl-2 sm:pl-2.5 text-xs sm:text-sm transition-colors cursor-pointer hover:bg-gray-100"
                    onClick={() => {
                      if (breadcrumbPath.length > 1) {
                        const newPath = breadcrumbPath.slice(
                          0,
                          breadcrumbPath.length - 1
                        );
                        const newFolderId =
                          newPath[newPath.length - 1].id || "root";
                        handleFolderSelect(
                          newFolderId,
                          setFilesLoading,
                          () => {},
                          breadcrumbPath,
                          setBreadcrumbPath,
                          folders,
                          setFolders,
                          setFiles
                        );
                      }
                    }}
                  >
                    <div className="flex w-full items-center gap-2">
                      <span className="text-lg text-gray-400">{"←"}</span>
                      <span className="text-gray-400 truncate">
                        Back to /
                        {breadcrumbPath[breadcrumbPath.length - 1].name}
                      </span>
                    </div>
                  </div>
                </div>
              )}
              <div className="relative flex min-h-max flex-col gap-1 rounded-b-lg border border-t-0 border-border bg-background p-1">
                {files.map((file) => {
                  return (
                    <div
                      key={file.resource_id}
                      onClick={() => {
                        if (file.inode_type === "directory")
                          handleFolderSelect(
                            file.resource_id,
                            setFilesLoading,
                            () => {},
                            breadcrumbPath,
                            setBreadcrumbPath,
                            folders,
                            setFolders,
                            setFiles
                          );
                      }}
                      className="flex h-9 items-center gap-0.5 rounded-md pl-2 sm:pl-2.5 text-xs sm:text-sm transition-colors cursor-pointer hover:bg-gray-100"
                    >
                      <div className="flex w-full items-center gap-2 min-w-0">
                        {file.inode_type !== "directory" && (
                          <input
                            type="checkbox"
                            className="h-3 w-3 sm:h-4 sm:w-4 flex-shrink-0"
                            checked={selectedFiles.some(
                              (f) => f.resource_id === file.resource_id
                            )}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setSelectedFiles((prev) => [...prev, file]);
                              } else {
                                setSelectedFiles(
                                  selectedFiles.filter(
                                    (f) => f.resource_id !== file.resource_id
                                  )
                                );
                              }
                            }}
                          />
                        )}
                        <div className="flex flex-grow items-center gap-2 min-w-0">
                          <div className="flex-shrink-0">
                            {getFileIcon(file.content_mime)}
                          </div>
                          <span className="truncate flex-1">
                            {file.inode_path.path.split("/").pop()}
                          </span>
                        </div>
                        {file.inode_type !== "directory" && (
                          <div className="hidden xs:block w-16 sm:w-20 text-right text-xs sm:text-sm flex-shrink-0">
                            {formatFileSize(file.size)}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="text-center py-8">
              <p className="text-muted-foreground text-sm">
                No files available
              </p>
            </div>
          )}
        </ScrollArea>
        <DialogFooter className="flex-shrink-0 p-3 sm:p-4 border-t">
          <div className="flex flex-col sm:flex-row w-full gap-2 sm:gap-0 sm:justify-between">
            <Button
              className="cursor-pointer order-2 sm:order-1 bg-transparent"
              variant="outline"
              onClick={onClose}
              size="sm"
            >
              Cancel
            </Button>
            <div className="flex flex-col sm:flex-row xs:flex-row gap-2 order-1 sm:order-2">
              <Button
                className="cursor-pointer bg-transparent"
                variant="outline"
                onClick={() => setSelectedFiles([])}
                disabled={selectedFiles.length === 0}
                size="sm"
              >
                Clear
              </Button>
              <Button
                className="cursor-pointer"
                onClick={handleAddFilesToKnowledgeBase}
                disabled={selectedFiles.length === 0}
                size="sm"
              >
                Add Selected Files
              </Button>
            </div>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
