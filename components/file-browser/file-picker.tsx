"use client";

import { useState, useCallback, useEffect } from "react";
import { useFileSearch } from "@/hooks/use-file-search";
import { Toolbar } from "./toolbar";
import { FilterBar } from "./filter-bar";
import { Breadcrumb } from "./breadcrumb";
import { Sidebar } from "./sidebar";
import { FileList } from "./file-list";
import { ErrorBoundary } from "./error-boundary";
import { LoadingSkeleton } from "./loading-filepicker-skeleton";
import { DriveAPI } from "@/lib/drive";
import type { DriveFile } from "@/lib/types";
import { useToast } from "@/hooks/use-toast";
import type { User } from "@/hooks/use-auth-state";
import Header from "../header";
import Footer from "../footer";
import {
  alreadyExists,
  getValidSelectedFiles,
  parentExists,
  handleFolderSelect,
} from "./utils";
import { FileDetailsModal } from "./file-details-modal";

interface FilePickerProps {
  multiSelect?: boolean;
  maxFiles?: number;
  user: User;
  isMobile: boolean;
}

export function FilePicker({
  multiSelect = true,
  maxFiles = 25,
  user,
  isMobile,
}: FilePickerProps) {
  const { toast } = useToast();
  const [currentFolderId, setCurrentFolderId] = useState("root");
  const [selectedFiles, setSelectedFiles] = useState<DriveFile[]>([]);
  const [viewMode, setViewMode] = useState<"grid" | "list">(
    isMobile ? "list" : "grid"
  );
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

  const handleFileDoubleClick = useCallback(
    (file: DriveFile) => {
      if (file.inode_type === "directory") {
        handleFolderSelect(
          file.resource_id,
          setFilesLoading,
          setCurrentFolderId,
          breadcrumbPath,
          setBreadcrumbPath,
          folders,
          setFolders,
          setFiles
        );
        return;
      }

      setSelectedFileForDetails(file);
      setIsFileDetailsModalOpen(true);
    },
    [handleFolderSelect, folders, breadcrumbPath]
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

  const handleRefresh = useCallback(async () => {
    setFilesLoading(true);
    try {
      const api = new DriveAPI();
      const fetchedFiles =
        currentFolderId === "root"
          ? await api.listFiles(true)
          : await api.getFolders(currentFolderId);

      const folders = fetchedFiles.filter(
        (file) => file.inode_type === "directory"
      );
      setFiles(fetchedFiles);
      setFolders(folders);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to refresh files. Please try again.",
        variant: "destructive",
      });
    } finally {
      setFilesLoading(false);
    }
  }, [currentFolderId]);

  const selectItem = isMobile ? handleFileDoubleClick : handleFileSelect;
  const openItem = isMobile ? handleFileSelect : handleFileDoubleClick;

  return (
    <ErrorBoundary>
      <div className="flex flex-col h-screen bg-background">
        <Header selectedFiles={selectedFiles} user={user} />

        <div className="flex flex-1 overflow-hidden">
          <Sidebar
            folders={sidebarFolders}
            currentFolderId={currentFolderId}
            onFolderSelect={(folderId) =>
              handleFolderSelect(
                folderId,
                setFilesLoading,
                setCurrentFolderId,
                breadcrumbPath,
                setBreadcrumbPath,
                folders,
                setFolders,
                setFiles,
                true
              )
            }
            isLoading={false}
          />

          <div className="flex-1 flex flex-col overflow-hidden">
            <Breadcrumb
              path={breadcrumbPath}
              onNavigate={(folderId) =>
                handleFolderSelect(
                  folderId,
                  setFilesLoading,
                  setCurrentFolderId,
                  breadcrumbPath,
                  setBreadcrumbPath,
                  folders,
                  setFolders,
                  setFiles
                )
              }
            />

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

            {(hasActiveFilters || filteredFiles.length !== files.length) && (
              <FilterBar
                filters={filters}
                onFilterChange={updateFilter}
                onResetFilters={resetFilters}
                hasActiveFilters={hasActiveFilters}
                resultCount={filteredFiles.length}
              />
            )}

            <div className="flex-1 overflow-auto p-2 sm:p-4">
              {filesLoading ? (
                <LoadingSkeleton viewMode={viewMode} />
              ) : (
                <FileList
                  files={filteredFiles}
                  viewMode={viewMode}
                  selectedFiles={selectedFiles}
                  onFileSelect={selectItem}
                  onFileDoubleClick={openItem}
                  onFileDelete={() => {}}
                  isMobile={isMobile}
                />
              )}
            </div>
          </div>
        </div>

        <Footer
          selectedFiles={selectedFiles}
          setSelectedFiles={setSelectedFiles}
          maxFiles={maxFiles}
        />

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
