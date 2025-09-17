import { renderHook, act } from "@testing-library/react";
import { useFileSearch } from "@/hooks/use-file-search";
import { mockFiles } from "../mockdata/files";

describe("useFileSearch", () => {
  it("initializes with default filters", () => {
    const { result } = renderHook(() => useFileSearch(mockFiles));

    expect(result.current.filters).toEqual({
      query: "",
      fileType: "all",
      sortBy: "name",
      sortOrder: "asc",
    });
    expect(result.current.hasActiveFilters).toBe(false);
  });

  it("returns all files when no filters applied", () => {
    const { result } = renderHook(() => useFileSearch(mockFiles));

    // Should return folders first, then files
    expect(result.current.filteredFiles).toHaveLength(3);
    expect(result.current.filteredFiles[0].inode_type).toBe("directory");
    expect(result.current.filteredFiles[1].inode_type).toBe("file");
    expect(result.current.filteredFiles[2].inode_type).toBe("file");
  });

  it("filters files by search query", () => {
    const { result } = renderHook(() => useFileSearch(mockFiles));

    act(() => {
      result.current.updateFilter("query", "document");
    });

    expect(result.current.filteredFiles).toHaveLength(1);
    expect(result.current.filteredFiles[0].inode_path.path).toBe(
      "document.pdf"
    );
    expect(result.current.hasActiveFilters).toBe(true);
  });

  it("filters files by type", () => {
    const { result } = renderHook(() => useFileSearch(mockFiles));

    act(() => {
      result.current.updateFilter("fileType", "folders");
    });

    expect(result.current.filteredFiles).toHaveLength(1);
    expect(result.current.filteredFiles[0].inode_type).toBe("directory");
    expect(result.current.hasActiveFilters).toBe(true);
  });

  it("sorts files by name", () => {
    const { result } = renderHook(() => useFileSearch(mockFiles));

    act(() => {
      result.current.updateFilter("sortBy", "name");
      result.current.updateFilter("sortOrder", "asc");
    });

    const fileNames = result.current.filteredFiles.map(
      (f) => f.inode_path.path
    );
    // Folders first: Images, then files alphabetically: document.pdf, spreadsheet.xlsx
    expect(fileNames).toEqual(["Images", "document.pdf", "spreadsheet.xlsx"]);
  });

  it("sorts files by size", () => {
    const { result } = renderHook(() => useFileSearch(mockFiles));

    act(() => {
      result.current.updateFilter("sortBy", "size");
      result.current.updateFilter("sortOrder", "desc");
    });

    // Should still have folders first, then files by size descending
    const filteredFiles = result.current.filteredFiles;
    expect(filteredFiles[0].inode_type).toBe("directory"); // Folder first
    expect(filteredFiles[1].size).toBeGreaterThan(filteredFiles[2].size!); // Larger file first
  });

  it("sorts files by modified time", () => {
    const { result } = renderHook(() => useFileSearch(mockFiles));

    act(() => {
      result.current.updateFilter("sortBy", "modifiedTime");
      result.current.updateFilter("sortOrder", "desc");
    });

    const filteredFiles = result.current.filteredFiles;
    expect(filteredFiles[0].inode_type).toBe("directory"); // Folder first
    // Most recent file should be first among files
    expect(new Date(filteredFiles[1].modified_at).getTime()).toBeGreaterThan(
      new Date(filteredFiles[2].modified_at).getTime()
    );
  });

  it("combines search query and file type filters", () => {
    const { result } = renderHook(() => useFileSearch(mockFiles));

    act(() => {
      result.current.updateFilter("query", "sheet");
      result.current.updateFilter("fileType", "documents");
    });

    expect(result.current.filteredFiles).toHaveLength(1);
    expect(result.current.filteredFiles[0].inode_path.path).toBe(
      "spreadsheet.xlsx"
    );
  });

  it("resets all filters", () => {
    const { result } = renderHook(() => useFileSearch(mockFiles));

    act(() => {
      result.current.updateFilter("query", "test");
      result.current.updateFilter("fileType", "folders");
      result.current.updateFilter("sortBy", "size");
    });

    expect(result.current.hasActiveFilters).toBe(true);

    act(() => {
      result.current.resetFilters();
    });

    expect(result.current.filters).toEqual({
      query: "",
      fileType: "all",
      sortBy: "name",
      sortOrder: "asc",
    });
    expect(result.current.hasActiveFilters).toBe(false);
  });

  it("handles empty file list", () => {
    const { result } = renderHook(() => useFileSearch([]));

    expect(result.current.filteredFiles).toHaveLength(0);
  });

  it("handles case-insensitive search", () => {
    const { result } = renderHook(() => useFileSearch(mockFiles));

    act(() => {
      result.current.updateFilter("query", "DOCUMENT");
    });

    expect(result.current.filteredFiles).toHaveLength(1);
    expect(result.current.filteredFiles[0].inode_path.path).toBe(
      "document.pdf"
    );
  });
});
