"use client";

import { useEffect, useState } from "react";
import { FileList } from "@/components/file-browser/file-list";
import { DriveAPI } from "@/lib/drive";
import { DriveFile } from "@/lib/types";
import { LoadingSkeleton } from "./loading-skeleton";
import { Breadcrumb } from "./breadcrumb";
import { set } from "date-fns";

const KnowledgebaseFileList = ({
  knowledgebaseId,
}: {
  knowledgebaseId: string;
}) => {
  const api = new DriveAPI();
  const [files, setFiles] = useState<DriveFile[]>([]);
  const [filesLoading, setFilesLoading] = useState(true);
  const [currentPath, setCurrentPath] = useState("/");
  const [breadcrumbPath, setBreadcrumbPath] = useState([
    { id: "/", name: "Root" },
  ]);

  const getknowledgebaseFiles = async (path: string) => {
    setFilesLoading(true);
    const knowledgebaseFiles = await api.getKnowledgeBaseFiles(
      knowledgebaseId,
      path
    );
    setFiles(knowledgebaseFiles.files);
    setFilesLoading(false);
  };

  useEffect(() => {
    getknowledgebaseFiles(currentPath);
  }, [knowledgebaseId]);

  const selectedFiles: DriveFile[] = [];
  const handleFileSelect = (file: DriveFile) => {
    console.log("Selected file:", file);
  };
  const handleFileDoubleClick = (file: DriveFile) => {
    console.log("Double-clicked file:", file);
    if (file.inode_type === "directory") {
      const newPath = "/" + file.inode_path.path;
      setCurrentPath(newPath);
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
    alert("entra");
    console.log("Delete file:", file);
    setFilesLoading(true);
    const knowledgebaseFiles = await api.deleteKnowledgeBaseFile(
      knowledgebaseId,
      "/" + file.inode_path.path
    );
    setFiles(knowledgebaseFiles.files);
    setFilesLoading(false);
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
      <FileList
        files={files}
        viewMode={"list"}
        selectedFiles={selectedFiles}
        onFileSelect={handleFileSelect}
        onFileDoubleClick={handleFileDoubleClick}
        isKnowledgeBase
        onFileDelete={handleDeleteFile}
      />
    </>
  );
};

export default KnowledgebaseFileList;
