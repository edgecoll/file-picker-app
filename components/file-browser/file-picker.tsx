"use client";

import { useState, useCallback, useEffect } from "react";
import { useFileSearch } from "@/hooks/use-file-search";
import { Toolbar } from "./toolbar";
import { FilterBar } from "./filter-bar";
import { Breadcrumb } from "./breadcrumb";
import { Sidebar } from "./sidebar";
import { FileList } from "./file-list";
import { ErrorBoundary } from "./error-boundary";
import { LoadingSkeleton } from "./loading-skeleton";
import { DriveAPI } from "@/lib/drive";
import type { DriveFile } from "@/lib/types";
import { useToast } from "@/hooks/use-toast";
import type { User } from "@/hooks/use-auth-state";
import Header from "../header";
import Footer from "../footer";
import { alreadyExists, getValidSelectedFiles, parentExists } from "./utils";
import { FileDetailsModal } from "./file-details-modal";

interface FilePickerProps {
  multiSelect?: boolean;
  maxFiles?: number;
  user: User;
}

export function FilePicker({
  multiSelect = true,
  maxFiles = 50,
  user,
}: FilePickerProps) {
  const { toast } = useToast();
  const [currentFolderId, setCurrentFolderId] = useState("root");
  const [selectedFiles, setSelectedFiles] = useState<DriveFile[]>([]);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [breadcrumbPath, setBreadcrumbPath] = useState([
    { id: "root", name: "My Drive" },
  ]);
  const [files, setFiles] = useState<DriveFile[]>([]);
  const [filesLoading, setFilesLoading] = useState(true);
  const [folders, setFolders] = useState<DriveFile[]>([]);
  const [sidebarFolders, setSidebarFolders] = useState<DriveFile[]>([]);
  const [selectedFileForDetails, setSelectedFileForDetails] =
    useState<DriveFile | null>(null);
  const [isFileDetailsModalOpen, setIsFileDetailsModalOpen] = useState(false);

  useEffect(() => {
    const fetchFiles = async () => {
      setFilesLoading(true);
      const api = new DriveAPI();
      const fetchedFiles = await api.listFiles();
      const folders = fetchedFiles.filter(
        (file) => file.inode_type === "directory"
      );
      setFiles(fetchedFiles);
      setFolders(folders);
      setSidebarFolders(folders);
      setFilesLoading(false);
    };
    fetchFiles();
  }, []);

  const {
    filters,
    filteredFiles,
    updateFilter,
    resetFilters,
    hasActiveFilters,
  } = useFileSearch(files);

  const handleFolderSelect = useCallback(
    async (folderId: string) => {
      const api = new DriveAPI();
      let newFiles: DriveFile[] = [];
      setFilesLoading(true);
      setCurrentFolderId(folderId);

      // Update breadcrumb path
      if (folderId === "root") {
        setBreadcrumbPath([{ id: "root", name: "My Drive" }]);
        newFiles = await api.listFiles();
      } else {
        const folder = folders.find((f) => f.resource_id === folderId);
        const existingInBreadcrumb = breadcrumbPath.find(
          (b) => b.id === folderId
        );
        if (folder && !existingInBreadcrumb) {
          setBreadcrumbPath((prev) => [
            ...prev,
            {
              id: folder.resource_id,
              name:
                folder.inode_path.path.split("/").pop() ||
                folder.inode_path.path,
            },
          ]);
        } else {
          const index = breadcrumbPath.findIndex((b) => b.id === folderId);
          if (index !== -1) {
            setBreadcrumbPath(breadcrumbPath.slice(0, index + 1));
          }
        }
        newFiles = await api.getFolders(folderId);
      }
      const newFolders = newFiles.filter(
        (file) => file.inode_type === "directory"
      );
      if (newFolders.length > 0) setFolders(newFolders);
      setFiles(newFiles);
      setFilesLoading(false);
    },
    [folders, files]
  );

  const handleFileDoubleClick = useCallback(
    (file: DriveFile) => {
      if (file.inode_type === "directory") {
        handleFolderSelect(file.resource_id);
        return;
      }

      setSelectedFileForDetails(file);
      setIsFileDetailsModalOpen(true);
    },
    [handleFolderSelect]
  );

  const handleFileSelect = useCallback(
    (file: DriveFile) => {
      if (multiSelect && selectedFiles.length < maxFiles) {
        if (alreadyExists(selectedFiles, file)) {
          setSelectedFiles((prev) =>
            prev.filter((f) => f.resource_id !== file.resource_id)
          );
          return;
        }
        setSelectedFiles((prev) => {
          const filteredPrev = prev.filter((f) =>
            getValidSelectedFiles(f, file)
          );

          const parentFolderExists = parentExists(selectedFiles, file);
          if (parentFolderExists) {
            toast({
              title: "Error selecting file",
              description:
                "Cannot select a file/folder inside a selected folder",
              variant: "destructive",
            });
            return [...filteredPrev];
          }

          return [...filteredPrev, file];
        });
      } else {
        setSelectedFiles([file]);
      }
    },
    [selectedFiles, handleFolderSelect]
  );

  const handleRefresh = useCallback(() => {}, [currentFolderId]);

  return (
    <ErrorBoundary>
      <div className="flex flex-col h-screen bg-background">
        {/* Header */}
        <Header selectedFiles={selectedFiles} user={user} />

        <div className="flex flex-1 overflow-hidden">
          {/* Sidebar */}
          <Sidebar
            folders={sidebarFolders}
            currentFolderId={currentFolderId}
            onFolderSelect={handleFolderSelect}
            isLoading={false}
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
              isLoading={filesLoading}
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
              {filesLoading ? (
                <LoadingSkeleton viewMode={viewMode} />
              ) : (
                <FileList
                  files={filteredFiles}
                  viewMode={viewMode}
                  selectedFiles={selectedFiles}
                  onFileSelect={handleFileSelect}
                  onFileDoubleClick={handleFileDoubleClick}
                  onFileDelete={() => {}}
                />
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <Footer
          selectedFiles={selectedFiles}
          setSelectedFiles={setSelectedFiles}
          maxFiles={maxFiles}
        />

        {/* File Details Modal */}
        <FileDetailsModal
          isOpen={isFileDetailsModalOpen}
          onClose={() => {
            setIsFileDetailsModalOpen(false);
            setSelectedFileForDetails(null);
          }}
          file={selectedFileForDetails}
        />
      </div>
    </ErrorBoundary>
  );
}
