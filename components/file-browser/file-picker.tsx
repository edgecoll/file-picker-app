"use client";

import { useState, useCallback, useEffect } from "react";
import {
  useDriveFiles,
  useDriveFileInfo,
  useDriveFolders,
} from "@/hooks/use-drive-files";
import { useFileSearch } from "@/hooks/use-file-search";
import { useAuthState } from "@/hooks/use-auth-state";
import { Toolbar } from "./toolbar";
import { FilterBar } from "./filter-bar";
import { Breadcrumb } from "./breadcrumb";
import { Sidebar } from "./sidebar";
import { FileList } from "./file-list";
import { ErrorState } from "./error-state";
import { ErrorBoundary } from "./error-boundary";
import { LoadingSkeleton } from "./loading-skeleton";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { LogOutIcon } from "lucide-react";
import { DriveAPI, type DriveFile } from "@/lib/drive";

interface FilePickerProps {
  multiSelect?: boolean;
  allowedTypes?: string[];
  maxFiles?: number;
}

export function FilePicker({
  multiSelect = false,
  allowedTypes,
  maxFiles = 50,
}: FilePickerProps) {
  const { authState, logout } = useAuthState();
  const [currentFolderId, setCurrentFolderId] = useState("root");
  const [selectedFiles, setSelectedFiles] = useState<string[]>([]);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [breadcrumbPath, setBreadcrumbPath] = useState([
    { id: "root", name: "My Drive" },
  ]);
  const [files, setFiles] = useState<DriveFile[]>([]);
  const [filesLoading, setFilesLoading] = useState(false);
  const [folders, setFolders] = useState<DriveFile[]>([]);

  useEffect(() => {
    const fetchFiles = async () => {
      setFilesLoading(true);
      const api = new DriveAPI();
      const fetchedFiles = await api.listFiles();
      setFiles(fetchedFiles);
      setFilesLoading(false);
      setFolders(
        fetchedFiles.filter((file) => file.inode_type === "directory")
      );
    };
    fetchFiles();
  }, []);

  /*const {
    data: files = [],
    isLoading: filesLoading,
    error: filesError,
    refetch: refetchFiles,
  } = useDriveFiles();
  const folders = files.filter((file) => file.inode_type === "directory");
*/
  /*const {
    data: folders = [],
    isLoading: foldersLoading,
    error: foldersError,
  } = useDriveFolders(currentFolderId);*/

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
      setSelectedFiles([]);

      // Update breadcrumb path
      if (folderId === "root") {
        setBreadcrumbPath([{ id: "root", name: "My Drive" }]);
        newFiles = await api.listFiles();
      } else {
        const folder = folders.find((f) => f.resource_id === folderId);
        if (folder && !breadcrumbPath.find((b) => b.id === folderId)) {
          setBreadcrumbPath((prev) => [
            ...prev,
            { id: folder.resource_id, name: folder.inode_path.path },
          ]);
        }
        newFiles = await api.getFolders(folderId);
      }

      setFiles(newFiles);
      setFilesLoading(false);
    },
    [folders, files]
  );

  const handleFileSelect = useCallback(
    (file: DriveFile) => {
      if (file.inode_type === "directory") {
        handleFolderSelect(file.resource_id);
        return;
      }

      if (multiSelect) {
        setSelectedFiles((prev) => {
          if (prev.includes(file.resource_id)) {
            return prev.filter((id) => id !== file.resource_id);
          }
          if (prev.length >= maxFiles) {
            return prev;
          }
          return [...prev, file.resource_id];
        });
      } else {
        setSelectedFiles([file.resource_id]);
      }
    },
    [multiSelect, maxFiles, handleFolderSelect]
  );

  const handleFileDoubleClick = useCallback(
    (file: DriveFile) => {
      if (file.inode_type === "directory") {
        handleFolderSelect(file.resource_id);
      } else {
        /* const selectedFileObjects = files.filter(
          (f) =>
            selectedFiles.includes(f.resource_id) ||
            f.resource_id === file.resource_id
        );*/
        console.log("Double clicked file:", file);
        //useDriveFileInfo(file.resource_id);
        const api = new DriveAPI();
        api.getFileInfo(file.resource_id);
      }
    },
    [files, selectedFiles, handleFolderSelect]
  );

  const handleRefresh = useCallback(() => {}, [currentFolderId]);

  const handleSelectFiles = () => {
    /*if (onFileSelect && selectedFiles.length > 0) {
      const selectedFileObjects = files.filter((f) =>
        selectedFiles.includes(f.resource_id)
      );
      onFileSelect(selectedFileObjects);
    }*/
  };

  return (
    <ErrorBoundary>
      <div className="flex flex-col h-screen bg-background">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b bg-card">
          <div className="flex items-center space-x-3">
            <h1 className="text-xl font-semibold text-foreground">
              File Picker
            </h1>
            {selectedFiles.length > 0 && (
              <Badge variant="secondary">{selectedFiles.length} selected</Badge>
            )}
          </div>
          <div className="flex items-center space-x-3">
            {authState.user && (
              <div className="flex items-center space-x-2 text-sm">
                <img
                  src={authState.user.picture || "/placeholder.svg"}
                  alt={authState.user.name}
                  className="w-6 h-6 rounded-full"
                />
                <span className="text-muted-foreground">
                  {authState.user.name}
                </span>
              </div>
            )}
            <Button
              className="cursor-pointer"
              variant="outline"
              size="sm"
              onClick={logout}
            >
              <LogOutIcon className="w-4 h-4 mr-2" />
              Sign Out
            </Button>
          </div>
        </div>

        <div className="flex flex-1 overflow-hidden">
          {/* Sidebar */}
          <Sidebar
            folders={folders}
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
              {
                /*filesError ? (
                <ErrorState error={filesError} onRetry={() => refetchFiles()} />
              ) : */
                filesLoading ? (
                  <LoadingSkeleton viewMode={viewMode} />
                ) : (
                  <FileList
                    files={filteredFiles}
                    viewMode={viewMode}
                    selectedFiles={selectedFiles}
                    onFileSelect={handleFileSelect}
                    onFileDoubleClick={handleFileDoubleClick}
                  />
                )
              }
            </div>
          </div>
        </div>

        {/* Footer */}
        {selectedFiles.length > 0 && (
          <div className="flex items-center justify-between p-4 border-t bg-card">
            <div className="text-sm text-muted-foreground">
              {selectedFiles.length} of {maxFiles} files selected
            </div>
            <div className="flex items-center space-x-2">
              <Button variant="outline" onClick={() => setSelectedFiles([])}>
                Clear Selection
              </Button>
              <Button onClick={handleSelectFiles}>
                Select {selectedFiles.length}{" "}
                {selectedFiles.length === 1 ? "File" : "Files"}
              </Button>
            </div>
          </div>
        )}
      </div>
    </ErrorBoundary>
  );
}
