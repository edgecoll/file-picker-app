import { DriveAPI } from "@/lib/drive";
import { DriveFile } from "@/lib/types";

export const alreadyExists = (
  selectedFiles: DriveFile[],
  file: DriveFile
): boolean => {
  return selectedFiles.some((f) => f.resource_id === file.resource_id);
};

export const parentExists = (
  selectedFiles: DriveFile[],
  file: DriveFile
): boolean => {
  return selectedFiles.some(
    (f) =>
      f.inode_type === "directory" &&
      file.inode_path.path.indexOf("/") >= 0 &&
      file.inode_path.path.startsWith(f.inode_path.path + "/")
  );
};

export const getValidSelectedFiles = (
  existingFile: DriveFile,
  newFile: DriveFile
): boolean => {
  let isValid = true;
  if (
    newFile.inode_type === "directory" &&
    existingFile.inode_type === "file" &&
    existingFile.inode_path.path.indexOf("/") >= 0
  ) {
    if (
      existingFile.inode_path.path.startsWith(newFile.inode_path.path + "/")
    ) {
      isValid = false;
    }
  }

  return isValid;
};

export const handleFolderSelect = async (
  folderId: string,
  setFilesLoading: (filesLoading: boolean) => void,
  setCurrentFolderId: (folderId: string) => void,
  breadcrumbPath: { id: string; name: string }[],
  setBreadcrumbPath: React.Dispatch<
    React.SetStateAction<{ id: string; name: string }[]>
  >,
  folders: DriveFile[],
  setFolders: (newFolders: DriveFile[]) => void,
  setFiles: (newFiles: DriveFile[]) => void,
  isSidebarClick: boolean = false
) => {
  const api = new DriveAPI();
  let newFiles: DriveFile[] = [];
  setFilesLoading(true);
  setCurrentFolderId(folderId);

  // Update breadcrumb path and load files
  if (folderId === "root" || isSidebarClick) {
    const rootPath = [{ id: "root", name: "My Drive" }];
    if (isSidebarClick)
      rootPath.push({
        id: folderId,
        name:
          folders
            .find((f) => f.resource_id === folderId)
            ?.inode_path.path.split("/")
            .pop() || "Unknown Folder",
      });
    setBreadcrumbPath(rootPath);
    newFiles = await api.listFiles();
  } else {
    const folder = folders.find((f) => f.resource_id === folderId);
    const existingInBreadcrumb = breadcrumbPath.find((b) => b.id === folderId);
    if (folder && !existingInBreadcrumb) {
      setBreadcrumbPath((prev) => [
        ...prev,
        {
          id: folder.resource_id,
          name:
            folder.inode_path.path.split("/").pop() || folder.inode_path.path,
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
  const newFolders = newFiles.filter((file) => file.inode_type === "directory");
  if (newFolders.length > 0) setFolders(newFolders);
  setFiles(newFiles);
  setFilesLoading(false);
};

export const formatFileSize = (bytes?: number): string => {
  if (!bytes) return "";

  const units = ["B", "KB", "MB", "GB"];
  let unitIndex = 0;
  let fileSize = bytes;

  while (fileSize >= 1024 && unitIndex < units.length - 1) {
    fileSize /= 1024;
    unitIndex++;
  }

  return `${fileSize.toFixed(1)} ${units[unitIndex]}`;
};
