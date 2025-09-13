"use client"

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { GoogleDriveAPI, mockDriveFiles, type DriveFile, type DriveFolder } from "@/lib/google-drive"
import { useToast } from "@/hooks/use-toast"

const QUERY_KEYS = {
  files: (folderId: string, query?: string, orderBy?: string) => ["drive-files", folderId, query, orderBy] as const,
  folders: (parentId: string) => ["drive-folders", parentId] as const,
  fileInfo: (fileId: string) => ["drive-file", fileId] as const,
} as const

export function useDriveFiles(folderId = "root", searchQuery?: string, orderBy = "name", accessToken?: string) {
  const { toast } = useToast()

  return useQuery({
    queryKey: QUERY_KEYS.files(folderId, searchQuery, orderBy),
    queryFn: async (): Promise<DriveFile[]> => {
      // Use mock data if no access token is provided
      if (!accessToken) {
        // Simulate API delay
        await new Promise((resolve) => setTimeout(resolve, 1000))
        return mockDriveFiles.filter((file) => {
          if (searchQuery) {
            return file.name.toLowerCase().includes(searchQuery.toLowerCase())
          }
          return true
        })
      }

      try {
        const api = new GoogleDriveAPI(accessToken)
        return await api.listFiles(folderId, searchQuery, orderBy)
      } catch (error) {
        toast({
          title: "Error loading files",
          description: error instanceof Error ? error.message : "Failed to load files from Google Drive",
          variant: "destructive",
        })
        throw error
      }
    },
    enabled: true,
  })
}

export function useDriveFolders(parentId = "root", accessToken?: string) {
  const { toast } = useToast()

  return useQuery({
    queryKey: QUERY_KEYS.folders(parentId),
    queryFn: async (): Promise<DriveFolder[]> => {
      // Use mock data if no access token is provided
      if (!accessToken) {
        await new Promise((resolve) => setTimeout(resolve, 500))
        return [
          { id: "1", name: "Documents", parents: ["root"] },
          { id: "5", name: "Images", parents: ["root"] },
        ]
      }

      try {
        const api = new GoogleDriveAPI(accessToken)
        return await api.getFolders(parentId)
      } catch (error) {
        toast({
          title: "Error loading folders",
          description: error instanceof Error ? error.message : "Failed to load folders from Google Drive",
          variant: "destructive",
        })
        throw error
      }
    },
    enabled: true,
  })
}

export function useDriveFileInfo(fileId: string, accessToken?: string) {
  const { toast } = useToast()

  return useQuery({
    queryKey: QUERY_KEYS.fileInfo(fileId),
    queryFn: async (): Promise<DriveFile> => {
      if (!accessToken) {
        const mockFile = mockDriveFiles.find((f) => f.id === fileId)
        if (!mockFile) throw new Error("File not found")
        return mockFile
      }

      try {
        const api = new GoogleDriveAPI(accessToken)
        return await api.getFileInfo(fileId)
      } catch (error) {
        toast({
          title: "Error loading file info",
          description: error instanceof Error ? error.message : "Failed to load file information",
          variant: "destructive",
        })
        throw error
      }
    },
    enabled: !!fileId,
  })
}

export function useRefreshFiles() {
  const queryClient = useQueryClient()
  const { toast } = useToast()

  return useMutation({
    mutationFn: async ({ folderId, accessToken }: { folderId: string; accessToken?: string }) => {
      // Invalidate all file queries for this folder
      await queryClient.invalidateQueries({
        queryKey: ["drive-files", folderId],
      })
    },
    onSuccess: () => {
      toast({
        title: "Files refreshed",
        description: "File list has been updated",
      })
    },
    onError: (error) => {
      toast({
        title: "Error refreshing files",
        description: error instanceof Error ? error.message : "Failed to refresh files",
        variant: "destructive",
      })
    },
  })
}

export function usePrefetchFolder() {
  const queryClient = useQueryClient()

  return (folderId: string, accessToken?: string) => {
    queryClient.prefetchQuery({
      queryKey: QUERY_KEYS.files(folderId),
      queryFn: async () => {
        if (!accessToken) {
          return mockDriveFiles
        }
        const api = new GoogleDriveAPI(accessToken)
        return api.listFiles(folderId)
      },
      staleTime: 5 * 60 * 1000, // 5 minutes
    })
  }
}
