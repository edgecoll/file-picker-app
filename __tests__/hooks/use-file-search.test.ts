import { renderHook, act } from "@testing-library/react"
import { useFileSearch } from "@/hooks/use-file-search"
import type { DriveFile } from "@/lib/types"

const mockFiles: DriveFile[] = [
  {
    knowledge_base_id: "kb-1",
    created_at: "2024-01-15T10:30:00Z",
    modified_at: "2024-01-15T10:30:00Z",
    indexed_at: "2024-01-15T10:30:00Z",
    inode_type: "file",
    resource_id: "file-1",
    inode_path: { path: "document.pdf" },
    dataloader_metadata: {
      last_modified_at: "2024-01-15T10:30:00Z",
      last_modified_by: "user@example.com",
      created_at: "2024-01-15T10:30:00Z",
      created_by: "user@example.com",
      web_url: "https://drive.google.com/file/d/file-1/view",
      path: "document.pdf",
    },
    user_metadata: {},
    inode_id: "inode-1",
    content_hash: "hash-1",
    content_mime: "application/pdf",
    size: 1024000,
    status: "indexed",
  },
  {
    knowledge_base_id: "kb-1",
    created_at: "2024-01-14T15:20:00Z",
    modified_at: "2024-01-14T15:20:00Z",
    indexed_at: "2024-01-14T15:20:00Z",
    inode_type: "directory",
    resource_id: "folder-1",
    inode_path: { path: "Images" },
    dataloader_metadata: {
      last_modified_at: "2024-01-14T15:20:00Z",
      last_modified_by: "user@example.com",
      created_at: "2024-01-14T15:20:00Z",
      created_by: "user@example.com",
      web_url: "https://drive.google.com/drive/folders/folder-1",
      path: "Images",
    },
    user_metadata: {},
    inode_id: "inode-2",
    content_hash: "hash-2",
    content_mime: "application/vnd.google-apps.folder",
    size: 0,
    status: "indexed",
  },
  {
    knowledge_base_id: "kb-1",
    created_at: "2024-01-16T08:15:00Z",
    modified_at: "2024-01-16T08:15:00Z",
    indexed_at: "2024-01-16T08:15:00Z",
    inode_type: "file",
    resource_id: "file-2",
    inode_path: { path: "spreadsheet.xlsx" },
    dataloader_metadata: {
      last_modified_at: "2024-01-16T08:15:00Z",
      last_modified_by: "user@example.com",
      created_at: "2024-01-16T08:15:00Z",
      created_by: "user@example.com",
      web_url: "https://drive.google.com/file/d/file-2/view",
      path: "spreadsheet.xlsx",
    },
    user_metadata: {},
    inode_id: "inode-3",
    content_hash: "hash-3",
    content_mime: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    size: 512000,
    status: "indexed",
  },
]

describe("useFileSearch", () => {
  it("initializes with default filters", () => {
    const { result } = renderHook(() => useFileSearch(mockFiles))

    expect(result.current.filters).toEqual({
      query: "",
      fileType: "all",
      sortBy: "name",
      sortOrder: "asc",
    })
    expect(result.current.hasActiveFilters).toBe(false)
  })

  it("returns all files when no filters applied", () => {
    const { result } = renderHook(() => useFileSearch(mockFiles))

    // Should return folders first, then files
    expect(result.current.filteredFiles).toHaveLength(3)
    expect(result.current.filteredFiles[0].inode_type).toBe("directory")
    expect(result.current.filteredFiles[1].inode_type).toBe("file")
    expect(result.current.filteredFiles[2].inode_type).toBe("file")
  })

  it("filters files by search query", () => {
    const { result } = renderHook(() => useFileSearch(mockFiles))

    act(() => {
      result.current.updateFilter("query", "document")
    })

    expect(result.current.filteredFiles).toHaveLength(1)
    expect(result.current.filteredFiles[0].inode_path.path).toBe("document.pdf")
    expect(result.current.hasActiveFilters).toBe(true)
  })

  it("filters files by type", () => {
    const { result } = renderHook(() => useFileSearch(mockFiles))

    act(() => {
      result.current.updateFilter("fileType", "folders")
    })

    expect(result.current.filteredFiles).toHaveLength(1)
    expect(result.current.filteredFiles[0].inode_type).toBe("directory")
    expect(result.current.hasActiveFilters).toBe(true)
  })

  it("sorts files by name", () => {
    const { result } = renderHook(() => useFileSearch(mockFiles))

    act(() => {
      result.current.updateFilter("sortBy", "name")
      result.current.updateFilter("sortOrder", "asc")
    })

    const fileNames = result.current.filteredFiles.map((f) => f.inode_path.path)
    // Folders first: Images, then files alphabetically: document.pdf, spreadsheet.xlsx
    expect(fileNames).toEqual(["Images", "document.pdf", "spreadsheet.xlsx"])
  })

  it("sorts files by size", () => {
    const { result } = renderHook(() => useFileSearch(mockFiles))

    act(() => {
      result.current.updateFilter("sortBy", "size")
      result.current.updateFilter("sortOrder", "desc")
    })

    // Should still have folders first, then files by size descending
    const filteredFiles = result.current.filteredFiles
    expect(filteredFiles[0].inode_type).toBe("directory") // Folder first
    expect(filteredFiles[1].size).toBeGreaterThan(filteredFiles[2].size!) // Larger file first
  })

  it("sorts files by modified time", () => {
    const { result } = renderHook(() => useFileSearch(mockFiles))

    act(() => {
      result.current.updateFilter("sortBy", "modifiedTime")
      result.current.updateFilter("sortOrder", "desc")
    })

    const filteredFiles = result.current.filteredFiles
    expect(filteredFiles[0].inode_type).toBe("directory") // Folder first
    // Most recent file should be first among files
    expect(new Date(filteredFiles[1].modified_at).getTime()).toBeGreaterThan(
      new Date(filteredFiles[2].modified_at).getTime(),
    )
  })

  it("combines search query and file type filters", () => {
    const { result } = renderHook(() => useFileSearch(mockFiles))

    act(() => {
      result.current.updateFilter("query", "sheet")
      result.current.updateFilter("fileType", "documents")
    })

    expect(result.current.filteredFiles).toHaveLength(1)
    expect(result.current.filteredFiles[0].inode_path.path).toBe("spreadsheet.xlsx")
  })

  it("resets all filters", () => {
    const { result } = renderHook(() => useFileSearch(mockFiles))

    act(() => {
      result.current.updateFilter("query", "test")
      result.current.updateFilter("fileType", "folders")
      result.current.updateFilter("sortBy", "size")
    })

    expect(result.current.hasActiveFilters).toBe(true)

    act(() => {
      result.current.resetFilters()
    })

    expect(result.current.filters).toEqual({
      query: "",
      fileType: "all",
      sortBy: "name",
      sortOrder: "asc",
    })
    expect(result.current.hasActiveFilters).toBe(false)
  })

  it("handles empty file list", () => {
    const { result } = renderHook(() => useFileSearch([]))

    expect(result.current.filteredFiles).toHaveLength(0)
  })

  it("handles case-insensitive search", () => {
    const { result } = renderHook(() => useFileSearch(mockFiles))

    act(() => {
      result.current.updateFilter("query", "DOCUMENT")
    })

    expect(result.current.filteredFiles).toHaveLength(1)
    expect(result.current.filteredFiles[0].inode_path.path).toBe("document.pdf")
  })
})
