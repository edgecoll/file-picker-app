import {
  ArchiveIcon,
  FileIcon,
  FileTextIcon,
  FolderIcon,
  ImageIcon,
  MusicIcon,
  VideoIcon,
} from "lucide-react";

const getFileIcon = (
  mimeType: string | undefined,
  size: string = "sm"
): React.ReactNode => {
  const iconSize = size === "xl" ? "h-8 w-8" : "h-5 w-5";
  if (!mimeType) {
    return <FolderIcon className={`${iconSize} text-orange-500`} />;
  }

  if (mimeType.includes("image")) {
    return <ImageIcon className={`${iconSize} text-gray-500`} />;
  }
  if (mimeType.includes("text")) {
    return <FileTextIcon className={`${iconSize} text-gray-500`} />;
  }

  if (mimeType.includes("video")) {
    return <VideoIcon className={`${iconSize} text-purple-500`} />;
  }

  if (mimeType.includes("audio")) {
    return <MusicIcon className={`${iconSize} text-orange-500`} />;
  }

  if (mimeType.includes("pdf")) {
    return <FileTextIcon className={`${iconSize} text-red-500`} />;
  }

  if (mimeType.includes("zip") || mimeType.includes("archive")) {
    return <ArchiveIcon className={`${iconSize} text-blue-500`} />;
  }

  return <FileIcon className={`${iconSize} text-muted-foreground`} />;
};

export default getFileIcon;
