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
