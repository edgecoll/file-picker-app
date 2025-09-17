import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import { FileList } from "@/components/file-browser/file-list";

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
    };

    it("handles extremely large file lists", () => {
      const largeFileList = Array.from({ length: 10000 }, (_, i) => ({
        knowledge_base_id: "kb-1",
        created_at: "2024-01-15T10:30:00Z",
        modified_at: "2024-01-15T10:30:00Z",
        indexed_at: "2024-01-15T10:30:00Z",
        inode_type: "file",
        resource_id: `file-${i}`,
        inode_path: { path: "document.pdf" },
        dataloader_metadata: {
          last_modified_at: "2024-01-15T10:30:00Z",
          last_modified_by: "user@example.com",
          created_at: "2024-01-15T10:30:00Z",
          created_by: "user@example.com",
          web_url: `https://drive.google.com/file/d/file-${i}/view`,
          path: "document.pdf",
        },
        user_metadata: {},
        inode_id: `inode-${i}`,
        content_hash: `hash-${i}`,
        content_mime: "application/pdf",
        size: 1024000,
        status: "indexed",
      }));

      const { container } = render(
        <FileList {...defaultProps} files={largeFileList} />
      );

      // Should render without crashing
      expect(container).toBeInTheDocument();
    });

    it("handles files with missing or null properties", () => {
      const filesWithMissingProps = [
        {
          knowledge_base_id: "kb-1",
          created_at: "2024-01-15T10:30:00Z",
          modified_at: null as any,
          indexed_at: "2024-01-15T10:30:00Z",
          inode_type: "file",
          resource_id: `file-1`,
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
          inode_id: `inode-1`,
          content_hash: "hash-1",
          content_mime: "application/pdf",
          size: 1230,
          status: "indexed",
        },
      ];

      const { container } = render(
        <FileList {...defaultProps} files={filesWithMissingProps} />
      );

      // Should render without crashing
      expect(container).toBeInTheDocument();
    });

    it("handles files with extremely long names", () => {
      const longFileName = "a".repeat(1000) + ".pdf";
      const filesWithLongNames = [
        {
          knowledge_base_id: "kb-1",
          created_at: "2024-01-15T10:30:00Z",
          modified_at: "2024-01-15T10:30:00Z",
          indexed_at: "2024-01-15T10:30:00Z",
          inode_type: "file",
          resource_id: `file-1`,
          inode_path: { path: longFileName },
          dataloader_metadata: {
            last_modified_at: "2024-01-15T10:30:00Z",
            last_modified_by: "user@example.com",
            created_at: "2024-01-15T10:30:00Z",
            created_by: "user@example.com",
            web_url: "",
            path: "document.pdf",
          },
          user_metadata: {},
          inode_id: `inode-1`,
          content_hash: "",
          content_mime: "application/pdf",
          size: null as any,
          status: "indexed",
        },
      ];

      const { container } = render(
        <FileList {...defaultProps} files={filesWithLongNames} />
      );

      // Should render without crashing and truncate long names
      expect(container).toBeInTheDocument();
      expect(screen.getByText(longFileName)).toBeInTheDocument();
    });

    it("handles special characters in file names", () => {
      const specialCharFiles = [
        {
          knowledge_base_id: "kb-1",
          created_at: "2024-01-15T10:30:00Z",
          modified_at: "2024-01-15T10:30:00Z",
          indexed_at: "2024-01-15T10:30:00Z",
          inode_type: "file",
          resource_id: `file-1`,
          inode_path: {
            path: "file with spaces & special chars!@#$%^&*()_+.pdf",
          },
          dataloader_metadata: {
            last_modified_at: "2024-01-15T10:30:00Z",
            last_modified_by: "user@example.com",
            created_at: "2024-01-15T10:30:00Z",
            created_by: "user@example.com",
            web_url: "",
            path: "document.pdf",
          },
          user_metadata: {},
          inode_id: `inode-1`,
          content_hash: "",
          content_mime: "application/pdf",
          size: null as any,
          status: "indexed",
        },
      ];

      const { container } = render(
        <FileList {...defaultProps} files={specialCharFiles} />
      );

      expect(container).toBeInTheDocument();
      expect(
        screen.getByText("file with spaces & special chars!@#$%^&*()_+.pdf")
      ).toBeInTheDocument();
    });
  });
});
