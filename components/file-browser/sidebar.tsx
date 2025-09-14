"use client";

import type { DriveFile } from "@/lib/drive";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import { FolderIcon, ChevronDownIcon, HardDriveIcon } from "lucide-react";
import { useState } from "react";

interface SidebarProps {
  folders: DriveFile[];
  currentFolderId: string;
  onFolderSelect: (folderId: string) => void;
  isLoading?: boolean;
}

export function Sidebar({
  folders,
  currentFolderId,
  onFolderSelect,
  isLoading = false,
}: SidebarProps) {
  const [expandedFolders, setExpandedFolders] = useState<Set<string>>(
    new Set(["root"])
  );

  const toggleFolder = (folderId: string) => {
    const newExpanded = new Set(expandedFolders);
    if (newExpanded.has(folderId)) {
      newExpanded.delete(folderId);
    } else {
      newExpanded.add(folderId);
    }
    setExpandedFolders(newExpanded);
  };

  if (isLoading) {
    return (
      <div className="w-64 border-r bg-sidebar p-4 space-y-2">
        <div className="flex items-center space-x-2 mb-4">
          <Skeleton className="h-5 w-5" />
          <Skeleton className="h-4 w-24" />
        </div>
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="flex items-center space-x-2 pl-4">
            <Skeleton className="h-4 w-4" />
            <Skeleton className="h-4 w-20" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="w-64 border-r bg-sidebar">
      <div className="p-4 border-b">
        <div className="flex items-center space-x-2">
          <HardDriveIcon className="h-5 w-5 text-primary" />
          <span className="font-semibold text-sidebar-foreground">Drive</span>
        </div>
      </div>

      <ScrollArea className="h-[calc(100vh-120px)]">
        <div className="p-2">
          <Button
            variant={currentFolderId === "root" ? "secondary" : "ghost"}
            className="w-full justify-start mb-2"
            onClick={() => onFolderSelect("root")}
          >
            <div className="flex items-center space-x-2">
              <ChevronDownIcon className="h-4 w-4" />
              <FolderIcon className="h-4 w-4" />
              <span>My Drive</span>
            </div>
          </Button>

          <div className="pl-4 space-y-1">
            {folders.map((folder) => (
              <Button
                key={folder.resource_id}
                variant={
                  currentFolderId === folder.resource_id ? "secondary" : "ghost"
                }
                className="w-full justify-start text-sm"
                onClick={() => onFolderSelect(folder.resource_id)}
              >
                <div className="flex items-center space-x-2">
                  <FolderIcon className="h-4 w-4" />
                  <span className="truncate">{folder.inode_path.path}</span>
                </div>
              </Button>
            ))}
          </div>
        </div>
      </ScrollArea>
    </div>
  );
}
