import { render, screen, fireEvent } from "@/utils/test-utils"
import { FileList } from "@/components/file-browser/file-list"
import { jest } from "@jest/globals"

const mockFiles = [
  {
    id: "file-1",
    name: "document.pdf",
    mimeType: "application/pdf",
    size: 1024000,
    modifiedTime: "2024-01-15T10:30:00Z",
    webViewLink: "https://drive.google.com/file/d/file-1/view",
    iconLink: "https://drive-thirdparty.googleusercontent.com/16/type/application/pdf",
    parents: ["parent-folder-id"],
  },
  {
    id: "folder-1",
    name: "Images",
    mimeType: "application/vnd.google-apps.folder",
    size: 0,
    modifiedTime: "2024-01-14T15:20:00Z",
    webViewLink: "https://drive.google.com/drive/folders/folder-1",
    iconLink: "https://drive-thirdparty.googleusercontent.com/16/type/application/vnd.google-apps.folder",
    parents: ["parent-folder-id"],
  },
]

describe("FileList Component", () => {
  const defaultProps = {
    files: mockFiles,
    selectedFiles: [],
    onFileSelect: jest.fn(),
    onFileDoubleClick: jest.fn(),
    onFileDelete: jest.fn(),
    viewMode: "grid" as const,
    isLoading: false,
  }

  beforeEach(() => {
    jest.clearAllMocks()
  })

  it("renders list of files", () => {
    render(<FileList {...defaultProps} />)

    expect(screen.getByText("document.pdf")).toBeInTheDocument()
    expect(screen.getByText("Images")).toBeInTheDocument()
  })

  it("shows loading skeleton when loading", () => {
    render(<FileList {...defaultProps} isLoading={true} />)

    // Should show skeleton items instead of actual files
    expect(screen.queryByText("document.pdf")).not.toBeInTheDocument()
    expect(screen.getByTestId("loading-skeleton")).toBeInTheDocument()
  })

  it("shows empty state when no files", () => {
    render(<FileList {...defaultProps} files={[]} />)

    expect(screen.getByText("No files found")).toBeInTheDocument()
    expect(screen.getByText("This folder is empty or no files match your search criteria.")).toBeInTheDocument()
  })

  it("renders in grid view mode", () => {
    render(<FileList {...defaultProps} viewMode="grid" />)

    const container = screen.getByTestId("file-list-container")
    expect(container).toHaveClass("grid")
  })

  it("renders in list view mode", () => {
    render(<FileList {...defaultProps} viewMode="list" />)

    const container = screen.getByTestId("file-list-container")
    expect(container).toHaveClass("flex", "flex-col")
  })

  it("shows selected files correctly", () => {
    render(<FileList {...defaultProps} selectedFiles={["file-1"]} />)

    const fileItems = screen.getAllByRole("button")
    const selectedItem = fileItems.find((item) => item.textContent?.includes("document.pdf"))
    expect(selectedItem).toHaveClass("ring-2", "ring-primary")
  })

  it("handles file selection", async () => {
    const onFileSelect = jest.fn()
    render(<FileList {...defaultProps} onFileSelect={onFileSelect} />)

    const fileItem = screen.getByText("document.pdf").closest("button")
    fireEvent.click(fileItem!)

    expect(onFileSelect).toHaveBeenCalledWith("file-1")
  })

  it("handles file double-click", async () => {
    const onFileDoubleClick = jest.fn()
    render(<FileList {...defaultProps} onFileDoubleClick={onFileDoubleClick} />)

    const fileItem = screen.getByText("document.pdf").closest("button")
    fireEvent.doubleClick(fileItem!)

    expect(onFileDoubleClick).toHaveBeenCalledWith(mockFiles[0])
  })

  it("sorts files with folders first", () => {
    render(<FileList {...defaultProps} />)

    const items = screen.getAllByRole("button")
    const firstItemText = items[0].textContent
    const secondItemText = items[1].textContent

    // Folder should come first
    expect(firstItemText).toContain("Images")
    expect(secondItemText).toContain("document.pdf")
  })
})
