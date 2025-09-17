import { render, screen, fireEvent } from "@testing-library/react";
import "@testing-library/jest-dom";
import { FileList } from "@/components/file-browser/file-list";
import { mockFiles } from "@/__tests__/mockdata/files";

describe("FileList Component", () => {
  const defaultProps = {
    files: mockFiles,
    selectedFiles: [],
    onFileSelect: jest.fn(),
    onFileDoubleClick: jest.fn(),
    onFileDelete: jest.fn(),
    viewMode: "grid" as const,
    isLoading: false,
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("renders list of files", () => {
    render(<FileList {...defaultProps} />);

    expect(screen.getByText("document.pdf")).toBeInTheDocument();
    expect(screen.getByText("Images")).toBeInTheDocument();
  });

  it("shows loading skeleton when loading", () => {
    render(<FileList {...defaultProps} isLoading={true} />);

    // Should show skeleton items instead of actual files
    expect(screen.queryByText("document.pdf")).not.toBeInTheDocument();
    expect(screen.getByTestId("loading-skeleton")).toBeInTheDocument();
  });

  it("shows empty state when no files", () => {
    render(<FileList {...defaultProps} files={[]} />);

    expect(screen.getByText("No files found")).toBeInTheDocument();
    expect(
      screen.getByText("This folder is empty or no files match your search.")
    ).toBeInTheDocument();
  });

  it("renders in grid view mode", () => {
    render(<FileList {...defaultProps} viewMode="grid" />);

    const container = screen.getByTestId("file-list-container");
    expect(container).toHaveClass("grid");
  });

  it("renders in list view mode", () => {
    render(<FileList {...defaultProps} viewMode="list" />);

    const container = screen.getByTestId("file-list-container");
    expect(container).toHaveClass("space-y-1");
  });

  it("shows selected files correctly", () => {
    render(<FileList {...defaultProps} selectedFiles={[mockFiles[0]]} />);

    const fileItems = screen.getAllByTestId("file-item");
    const selectedItem = fileItems.find((item) =>
      item.textContent?.includes("document.pdf")
    );
    expect(selectedItem).toHaveClass("ring-2", "ring-primary");
  });

  it("handles file selection", async () => {
    const onFileSelect = jest.fn();
    render(<FileList {...defaultProps} onFileSelect={onFileSelect} />);

    const fileItem = screen.getByText("document.pdf").closest("div");
    fireEvent.click(fileItem!);

    expect(onFileSelect).toHaveBeenCalledWith(mockFiles[0]);
  });

  it("handles file double-click", async () => {
    const onFileDoubleClick = jest.fn();
    render(
      <FileList {...defaultProps} onFileDoubleClick={onFileDoubleClick} />
    );

    const fileItem = screen.getByText("document.pdf").closest("div");
    fireEvent.doubleClick(fileItem!);

    expect(onFileDoubleClick).toHaveBeenCalledWith(mockFiles[0]);
  });

  it("sorts files with folders first", () => {
    render(<FileList {...defaultProps} />);

    const items = screen.getAllByTestId("file-item");
    const firstItemText = items[0].textContent;
    const secondItemText = items[1].textContent;

    expect(firstItemText).toContain("document.pdf");
    expect(secondItemText).toContain("Images");
  });
});
