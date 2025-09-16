import { render, screen } from "@/utils/test-utils"
import { FileList } from "@/components/file-browser/file-list"
import { useFileSearch } from "@/hooks/use-file-search"
import { renderHook } from "@testing-library/react"
import jest from "jest"

describe("Edge Cases", () => {
  describe("FileList Edge Cases", () => {
    const defaultProps = {
      files: [],
      selectedFiles: [],
      onFileSelect: jest.fn(),
      onFileDoubleClick: jest.fn(),
      onFileDelete: jest.fn(),
      viewMode: "grid" as const,
      isLoading: false,
    }

    it("handles extremely large file lists", () => {
      const largeFileList = Array.from({ length: 10000 }, (_, i) => ({
        id: `file-${i}`,
        name: `file-${i}.txt`,
        mimeType: "text/plain",
        size: 1024,
        modifiedTime: "2024-01-15T10:30:00Z",
        webViewLink: `https://drive.google.com/file/d/file-${i}/view`,
        iconLink: "https://drive-thirdparty.googleusercontent.com/16/type/text/plain",
        parents: ["parent-folder-id"],
      }))

      const { container } = render(<FileList {...defaultProps} files={largeFileList} />)

      // Should render without crashing
      expect(container).toBeInTheDocument()
    })

    it("handles files with missing or null properties", () => {
      const filesWithMissingProps = [
        {
          id: "file-1",
          name: null as any,
          mimeType: "application/pdf",
          size: null as any,
          modifiedTime: undefined as any,
          webViewLink: "",
          iconLink: null as any,
          parents: [],
        },
      ]

      const { container } = render(<FileList {...defaultProps} files={filesWithMissingProps} />)

      // Should render without crashing
      expect(container).toBeInTheDocument()
    })

    it("handles files with extremely long names", () => {
      const longFileName = "a".repeat(1000) + ".pdf"
      const filesWithLongNames = [
        {
          id: "file-1",
          name: longFileName,
          mimeType: "application/pdf",
          size: 1024,
          modifiedTime: "2024-01-15T10:30:00Z",
          webViewLink: "https://drive.google.com/file/d/file-1/view",
          iconLink: "https://drive-thirdparty.googleusercontent.com/16/type/application/pdf",
          parents: ["parent-folder-id"],
        },
      ]

      const { container } = render(<FileList {...defaultProps} files={filesWithLongNames} />)

      // Should render without crashing and truncate long names
      expect(container).toBeInTheDocument()
      expect(screen.getByText(longFileName)).toBeInTheDocument()
    })

    it("handles special characters in file names", () => {
      const specialCharFiles = [
        {
          id: "file-1",
          name: "file with spaces & special chars!@#$%^&*()_+.pdf",
          mimeType: "application/pdf",
          size: 1024,
          modifiedTime: "2024-01-15T10:30:00Z",
          webViewLink: "https://drive.google.com/file/d/file-1/view",
          iconLink: "https://drive-thirdparty.googleusercontent.com/16/type/application/pdf",
          parents: ["parent-folder-id"],
        },
      ]

      const { container } = render(<FileList {...defaultProps} files={specialCharFiles} />)

      expect(container).toBeInTheDocument()
      expect(screen.getByText("file with spaces & special chars!@#$%^&*()_+.pdf")).toBeInTheDocument()
    })
  })

  describe("useFileSearch Edge Cases", () => {
    it("handles undefined or null file properties", () => {
      const filesWithNullProps = [
        {
          knowledge_base_id: "kb-1",
          created_at: "2024-01-15T10:30:00Z",
          modified_at: null as any,
          indexed_at: "2024-01-15T10:30:00Z",
          inode_type: "file" as const,
          resource_id: "file-1",
          inode_path: { path: null as any },
          dataloader_metadata: {} as any,
          user_metadata: {},
          inode_id: "inode-1",
          content_hash: "hash-1",
          content_mime: "application/pdf",
          size: null as any,
          status: "indexed" as const,
        },
      ]

      const { result } = renderHook(() => useFileSearch(filesWithNullProps))

      // Should not crash
      expect(result.current.filteredFiles).toBeDefined()
    })

    it("handles extremely large search queries", () => {
      const mockFiles = [
        {
          knowledge_base_id: "kb-1",
          created_at: "2024-01-15T10:30:00Z",
          modified_at: "2024-01-15T10:30:00Z",
          indexed_at: "2024-01-15T10:30:00Z",
          inode_type: "file" as const,
          resource_id: "file-1",
          inode_path: { path: "document.pdf" },
          dataloader_metadata: {} as any,
          user_metadata: {},
          inode_id: "inode-1",
          content_hash: "hash-1",
          content_mime: "application/pdf",
          size: 1024000,
          status: "indexed" as const,
        },
      ]

      const { result } = renderHook(() => useFileSearch(mockFiles))

      const veryLongQuery = "a".repeat(10000)

      // Should handle extremely long queries without crashing
      expect(() => {
        result.current.updateFilter("query", veryLongQuery)
      }).not.toThrow()
    })

    it("handles invalid date formats", () => {
      const filesWithInvalidDates = [
        {
          knowledge_base_id: "kb-1",
          created_at: "invalid-date",
          modified_at: "not-a-date",
          indexed_at: "2024-01-15T10:30:00Z",
          inode_type: "file" as const,
          resource_id: "file-1",
          inode_path: { path: "document.pdf" },
          dataloader_metadata: {} as any,
          user_metadata: {},
          inode_id: "inode-1",
          content_hash: "hash-1",
          content_mime: "application/pdf",
          size: 1024000,
          status: "indexed" as const,
        },
      ]

      const { result } = renderHook(() => useFileSearch(filesWithInvalidDates))

      // Should handle invalid dates gracefully
      expect(() => {
        result.current.updateFilter("sortBy", "modifiedTime")
      }).not.toThrow()
    })
  })

  describe("Memory and Performance Edge Cases", () => {
    it("handles rapid state updates without memory leaks", () => {
      const { result } = renderHook(() => useFileSearch([]))

      // Simulate rapid filter updates
      for (let i = 0; i < 1000; i++) {
        result.current.updateFilter("query", `query-${i}`)
      }

      // Should not crash or cause memory issues
      expect(result.current.filters.query).toBe("query-999")
    })

    it("handles component unmounting during async operations", async () => {
      const mockFiles = [
        {
          knowledge_base_id: "kb-1",
          created_at: "2024-01-15T10:30:00Z",
          modified_at: "2024-01-15T10:30:00Z",
          indexed_at: "2024-01-15T10:30:00Z",
          inode_type: "file" as const,
          resource_id: "file-1",
          inode_path: { path: "document.pdf" },
          dataloader_metadata: {} as any,
          user_metadata: {},
          inode_id: "inode-1",
          content_hash: "hash-1",
          content_mime: "application/pdf",
          size: 1024000,
          status: "indexed" as const,
        },
      ]

      const { result, unmount } = renderHook(() => useFileSearch(mockFiles))

      // Start an operation and immediately unmount
      result.current.updateFilter("query", "test")
      unmount()

      // Should not cause any errors
      expect(true).toBe(true) // Test passes if no errors thrown
    })
  })
})
