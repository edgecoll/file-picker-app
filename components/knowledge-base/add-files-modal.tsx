"use client";

import type React from "react";

import { useState, useEffect, useCallback } from "react";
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
        onClose();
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
      <DialogContent className="sm:max-w-4xl sm:max-h-[70vh] p-0">
        <DialogHeader className="pl-6 pt-4">
          <DialogTitle className="flex flex-col items-center gap-3 text-xl">
            <div>
              File Picker{" "}
              {selectedFiles.length > 0 && (
                <Badge variant="secondary">
                  {selectedFiles.length} selected
                </Badge>
              )}
            </div>
            <div className="text-sm">
              Limited version: You can only upload one file at a time
            </div>
          </DialogTitle>
        </DialogHeader>

        <ScrollArea className="px-6 pb-6">
          {filesLoading ? (
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          ) : error ? (
            <div className="text-center py-8">
              <p className="text-destructive mb-4">{error}</p>
              <Button onClick={fetchFileList} variant="outline">
                Try Again
              </Button>
            </div>
          ) : files ? (
            <div className="max-h-[450px]">
              <div className="flex min-h-max flex-col gap-1 rounded-t-lg border border-border bg-background px-1 top-12">
                <div className="transition-color sticky flex h-9 items-center gap-2 pl-2.5 text-sm">
                  <div className="flex flex-grow items-center gap-2">
                    {/*
                    // Select/Deselect all functionality can be added later
                    <input
                      type="checkbox"
                      className="h-4 w-4"
                      checked={selectedFiles.length === files.length}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setSelectedFiles(files.map((file) => file));
                        } else {
                          setSelectedFiles([]);
                        }
                      }}
                    />*/}
                    <p>Name</p>
                  </div>
                  <div style={{ width: "5rem" }}>Size</div>
                </div>
              </div>
              {breadcrumbPath.length > 1 && (
                <div className="relative flex min-h-max flex-col gap-1 border border-t-0 border-b-0 border-border bg-background p-1">
                  <div
                    className="flex h-9 items-center gap-0.5 rounded-md pl-2.5 text-sm transition-colors cursor-pointer hover:bg-gray-100"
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
                      <span className="text-gray-400">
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
                      className="flex h-9 items-center gap-0.5 rounded-md pl-2.5 text-sm transition-colors cursor-pointer hover:bg-gray-100"
                    >
                      <div className="flex w-full items-center gap-2">
                        {file.inode_type !== "directory" && (
                          <input
                            type="checkbox"
                            className="h-4 w-4"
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
                        <div className="flex flex-grow items-center gap-2">
                          {getFileIcon(file.content_mime)}
                          <span className="truncate">
                            {file.inode_path.path.split("/").pop()}
                          </span>
                        </div>
                        {file.inode_type !== "directory" && (
                          <div style={{ width: "5rem" }}>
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
              <p className="text-muted-foreground">No files available</p>
            </div>
          )}
        </ScrollArea>
        <DialogFooter className="w-full flex p-4 items-center sm:justify-between">
          <Button
            className="cursor-pointer"
            variant="outline"
            onClick={onClose}
          >
            Cancel
          </Button>
          <div className="flex flex-row gap-4">
            <Button
              className="cursor-pointer"
              variant="outline"
              onClick={() => setSelectedFiles([])}
              disabled={selectedFiles.length === 0}
            >
              Clear
            </Button>
            <Button
              className="cursor-pointer"
              onClick={handleAddFilesToKnowledgeBase}
              disabled={selectedFiles.length === 0}
            >
              Add Selected Files
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
