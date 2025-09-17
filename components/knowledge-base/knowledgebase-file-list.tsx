"use client";

import { useEffect, useState } from "react";
import { FileList } from "@/components/file-browser/file-list";
import { DriveAPI } from "@/lib/drive";
import { DriveFile } from "@/lib/types";
import { LoadingSkeleton } from "../file-browser/loading-filepicker-skeleton";
import { Breadcrumb } from "../file-browser/breadcrumb";
import { useToast } from "@/hooks/use-toast";
import { AddFilesModal } from "./add-files-modal";
import { Button } from "../ui/button";
import { PlusIcon, SearchIcon } from "lucide-react";
import { Input } from "../ui/input";

const KnowledgebaseFileList = ({
  knowledgebaseId,
}: {
  knowledgebaseId: string;
}) => {
  const { toast } = useToast();
  const api = new DriveAPI();
  const [files, setFiles] = useState<DriveFile[]>([]);
  const [filteredFiles, setFilteredFiles] = useState<DriveFile[]>(files);
  const [filesLoading, setFilesLoading] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [breadcrumbPath, setBreadcrumbPath] = useState([
    { id: "/", name: "Root" },
  ]);
  const [isAddFilesModalOpen, setIsAddFilesModalOpen] =
    useState<boolean>(false);

  const getknowledgebaseFiles = async (path: string = "/") => {
    setFilesLoading(true);
    const knowledgebaseFiles = await api.getKnowledgeBaseFiles(
      knowledgebaseId,
      path
    );

    if (!knowledgebaseFiles.success) {
      toast({
        title: "Error",
        description: "Failed to load files.",
        variant: "destructive",
      });
      setFilesLoading(false);
      return;
    }

    setFiles(knowledgebaseFiles.files);
    setFilteredFiles(knowledgebaseFiles.files);
    setFilesLoading(false);
  };

  useEffect(() => {
    getknowledgebaseFiles();
  }, [knowledgebaseId]);

  const selectedFiles: DriveFile[] = [];
  const selectItem = (file: DriveFile) => {
    // For demonstration, we'll just log the selected file.
    console.log("Selected file:", file);
    // In a real application, you might want to update state or perform other actions.
    // Here, we can manage selected files if needed.
  };

  const openItem = (file: DriveFile) => {
    if (file.inode_type === "directory") {
      const newPath = "/" + file.inode_path.path;
      setBreadcrumbPath((prev) => [
        ...prev,
        {
          id: newPath,
          name: file.inode_path.path.split("/").pop() || "Folder",
        },
      ]);
      getknowledgebaseFiles(newPath);
    }
  };
  const handleFolderSelect = (folderId: string) => {
    // Update breadcrumb path
    if (folderId === "/") {
      setBreadcrumbPath([{ id: "/", name: "root" }]);
    } else {
      setBreadcrumbPath((prev) => {
        const index = prev.findIndex((b) => b.id === folderId);
        if (index !== -1) {
          return prev.slice(0, index + 1);
        }
        return prev;
      });
    }
    getknowledgebaseFiles(folderId);
  };

  const handleDeleteFile = async (file: DriveFile) => {
    setFilesLoading(true);
    const knowledgebaseFiles = await api.deleteKnowledgeBaseFile(
      knowledgebaseId,
      "/" + file.inode_path.path
    );
    console.log("Delete response:", knowledgebaseFiles);
    if (!knowledgebaseFiles.success) {
      toast({
        title: "Error",
        description: "Failed to delete file.",
        variant: "destructive",
      });
      setFilesLoading(false);
      return;
    }
    setFiles(knowledgebaseFiles.files);
    setFilesLoading(false);
  };
  const onSearchChange = (query: string) => {
    setSearchQuery(query);
    const newFilteredFiles = files.filter((file) =>
      file.inode_path.path.toLowerCase().includes(query.toLowerCase())
    );
    setFilteredFiles(newFilteredFiles);
  };

  return filesLoading ? (
    <LoadingSkeleton viewMode={"list"} />
  ) : (
    <>
      <Breadcrumb
        path={breadcrumbPath}
        onNavigate={handleFolderSelect}
        isKnowledgeBase
      />
      <div className="flex items-center justify-between gap-4 p-4 border-b bg-card">
        <div className="flex items-center gap-2">
          <div className="relative">
            <SearchIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search files..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="pl-10 w-60 sm:w-64 bg-white"
            />
          </div>
        </div>

        <Button
          variant="outline"
          className="cursor-pointer has-[>svg]:px-2 sm:has-[>svg]:px-3"
          onClick={() => setIsAddFilesModalOpen(true)}
        >
          <PlusIcon className="w-4 h-4" /> Add Files
        </Button>
      </div>

      <div className="w-full pt-2 sm:pt-0 px-2 sm:px-6">
        <FileList
          files={filteredFiles}
          viewMode={"list"}
          selectedFiles={selectedFiles}
          onFileSelect={openItem}
          onFileDoubleClick={openItem}
          isKnowledgeBase
          onFileDelete={handleDeleteFile}
          isMobile={false}
        />
      </div>
      {/* File Details Modal */}
      <AddFilesModal
        isOpen={isAddFilesModalOpen}
        onClose={() => {
          setIsAddFilesModalOpen(false);
        }}
        knowledgebaseId={knowledgebaseId}
      />
    </>
  );
};

export default KnowledgebaseFileList;
