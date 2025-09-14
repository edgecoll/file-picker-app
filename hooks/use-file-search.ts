"use client";

import { useState, useMemo, useCallback } from "react";
import type { DriveFile } from "@/lib/drive";

export interface SearchFilters {
  query: string;
  fileType:
    | "all"
    | "folders"
    | "documents"
    | "images"
    | "videos"
    | "audio"
    | "other";
  sortBy: "name" | "modifiedTime" | "size";
  sortOrder: "asc" | "desc";
}

export function useFileSearch(files: DriveFile[]) {
  const [filters, setFilters] = useState<SearchFilters>({
    query: "",
    fileType: "all",
    sortBy: "name",
    sortOrder: "asc",
  });

  const filteredAndSortedFiles = useMemo(() => {
    let result = [...files];

    // Apply search query filter
    if (filters.query.trim()) {
      const query = filters.query.toLowerCase().trim();
      result = result.filter((file) =>
        file.inode_path.path.toLowerCase().includes(query)
      );
    }

    // Apply file type filter
    if (filters.fileType !== "all") {
      result = result.filter((file) => {
        switch (filters.fileType) {
          case "folders":
            return file.inode_type === "directory";
          case "documents":
            return file.inode_type === "file";
          default:
            return true;
        }
      });
    }

    // Apply sorting
    result.sort((a, b) => {
      let comparison = 0;

      switch (filters.sortBy) {
        case "name":
          comparison = a.inode_path.path.localeCompare(b.inode_path.path);
          break;
        case "modifiedTime":
          comparison =
            new Date(a.modified_at).getTime() -
            new Date(b.modified_at).getTime();
          break;
        case "size":
          const sizeA = a.size || 0;
          const sizeB = b.size || 0;
          comparison = sizeA - sizeB;
          break;
      }

      return filters.sortOrder === "desc" ? -comparison : comparison;
    });

    // Always show folders first
    const folders = result.filter((file) => file.inode_type === "directory");
    const files_only = result.filter((file) => file.inode_type === "file");

    return [...folders, ...files_only];
  }, [files, filters]);

  const updateFilter = useCallback(
    <K extends keyof SearchFilters>(key: K, value: SearchFilters[K]) => {
      setFilters((prev) => ({ ...prev, [key]: value }));
    },
    []
  );

  const resetFilters = useCallback(() => {
    setFilters({
      query: "",
      fileType: "all",
      sortBy: "name",
      sortOrder: "asc",
    });
  }, []);

  return {
    filters,
    filteredFiles: filteredAndSortedFiles,
    updateFilter,
    resetFilters,
    hasActiveFilters: filters.query.trim() !== "" || filters.fileType !== "all",
  };
}
