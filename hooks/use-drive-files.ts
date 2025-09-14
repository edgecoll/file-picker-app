"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { DriveAPI, type DriveFile } from "@/lib/drive";
import { useToast } from "@/hooks/use-toast";

const QUERY_KEYS = {
  files: (folderId: string, query?: string, orderBy?: string) =>
    ["drive-files", folderId, query, orderBy] as const,
  folders: (parentId: string) => ["drive-folders", parentId] as const,
  fileInfo: (fileId: string) => ["drive-file", fileId] as const,
} as const;

export function useDriveFiles() {
  const { toast } = useToast();

  return useQuery({
    queryKey: QUERY_KEYS.files("root"),
    queryFn: async (): Promise<DriveFile[]> => {
      try {
        const api = new DriveAPI();
        return await api.listFiles();
      } catch (error) {
        toast({
          title: "Error loading files",
          description:
            error instanceof Error
              ? error.message
              : "Failed to load files from Google Drive",
          variant: "destructive",
        });
        throw error;
      }
    },
    enabled: true,
  });
}

export function useDriveFolders(parentId = "root") {
  const { toast } = useToast();

  return useQuery({
    queryKey: QUERY_KEYS.folders(parentId),
    queryFn: async (): Promise<DriveFolder[]> => {
      try {
        const api = new DriveAPI();
        return await api.getFolders(parentId);
      } catch (error) {
        toast({
          title: "Error loading folders",
          description:
            error instanceof Error
              ? error.message
              : "Failed to load folders from Google Drive",
          variant: "destructive",
        });
        throw error;
      }
    },
    enabled: true,
  });
}

export function useDriveFileInfo(fileId: string) {
  const { toast } = useToast();

  return useQuery({
    queryKey: QUERY_KEYS.fileInfo(fileId),
    queryFn: async (): Promise<DriveFile> => {
      try {
        const api = new DriveAPI();
        return await api.getFileInfo(fileId);
      } catch (error) {
        toast({
          title: "Error loading file info",
          description:
            error instanceof Error
              ? error.message
              : "Failed to load file information",
          variant: "destructive",
        });
        throw error;
      }
    },
    enabled: !!fileId,
  });
}

export function useRefreshFiles() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ folderId }: { folderId: string }) => {
      // Invalidate all file queries for this folder
      await queryClient.invalidateQueries({
        queryKey: ["drive-files", folderId],
      });
    },
    onSuccess: () => {
      toast({
        title: "Files refreshed",
        description: "File list has been updated",
      });
    },
    onError: (error) => {
      toast({
        title: "Error refreshing files",
        description:
          error instanceof Error ? error.message : "Failed to refresh files",
        variant: "destructive",
      });
    },
  });
}

export function usePrefetchFolder() {
  const queryClient = useQueryClient();

  return (folderId: string) => {
    queryClient.prefetchQuery({
      queryKey: QUERY_KEYS.files(folderId),
      queryFn: async () => {
        const api = new DriveAPI();
        return api.listFiles(folderId);
      },
      staleTime: 5 * 60 * 1000, // 5 minutes
    });
  };
}
