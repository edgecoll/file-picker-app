"use client"

import { render, screen } from "@/utils/test-utils"
import userEvent from "@testing-library/user-event"
import { FileItem } from "@/components/file-browser/file-item"
import jest from "jest" // Import jest to fix the undeclared variable error

const mockFile = {
  id: "file-1",
  name: "test-document.pdf",
  mimeType: "application/pdf",
  size: 1024000,
  modifiedTime: "2024-01-15T10:30:00Z",
  webViewLink: "https://drive.google.com/file/d/file-1/view",
  iconLink: "https://drive-thirdparty.googleusercontent.com/16/type/application/pdf",
  parents: ["parent-folder-id"],
}

const mockFolder = {
  id: "folder-1",
  name: "Documents",
  mimeType: "application/vnd.google-apps.folder",
  size: 0,
  modifiedTime: "2024-01-15T10:30:00Z",
  webViewLink: "https://drive.google.com/drive/folders/folder-1",
  iconLink: "https://drive-thirdparty.googleusercontent.com/16/type/application/vnd.google-apps.folder",
  parents: ["parent-folder-id"],
}

describe("FileItem Component", () => {
  const defaultProps = {
    file: mockFile,
    isSelected: false,
    onSelect: jest.fn(),
    onDoubleClick: jest.fn(),
    onDelete: jest.fn(),
    viewMode: "grid" as const,
  }

  beforeEach(() => {
    jest.clearAllMocks()
  })

  it("renders file item with correct information", () => {
    render(<FileItem {...defaultProps} />)

    expect(screen.getByText("test-document.pdf")).toBeInTheDocument()
    expect(screen.getByText("1.0 MB")).toBeInTheDocument()
    expect(screen.getByText("Jan 15, 2024")).toBeInTheDocument()
  })

  it("renders folder item correctly", () => {
    render(<FileItem {...defaultProps} file={mockFolder} />)

    expect(screen.getByText("Documents")).toBeInTheDocument()
    expect(screen.getByText("Folder")).toBeInTheDocument()
  })

  it("calls onSelect when clicked", async () => {
    const user = userEvent.setup()
    const onSelect = jest.fn()

    render(<FileItem {...defaultProps} onSelect={onSelect} />)

    const fileItem = screen.getByRole("button")
    await user.click(fileItem)

    expect(onSelect).toHaveBeenCalledWith(mockFile.id)
  })

  it("calls onDoubleClick when double-clicked", async () => {
    const user = userEvent.setup()
    const onDoubleClick = jest.fn()

    render(<FileItem {...defaultProps} onDoubleClick={onDoubleClick} />)

    const fileItem = screen.getByRole("button")
    await user.dblClick(fileItem)

    expect(onDoubleClick).toHaveBeenCalledWith(mockFile)
  })

  it("shows selected state", () => {
    render(<FileItem {...defaultProps} isSelected={true} />)

    const fileItem = screen.getByRole("button")
    expect(fileItem).toHaveClass("ring-2", "ring-primary")
  })

  it("shows delete button on hover and calls onDelete", async () => {
    const user = userEvent.setup()
    const onDelete = jest.fn()

    render(<FileItem {...defaultProps} onDelete={onDelete} />)

    const fileItem = screen.getByRole("button")
    await user.hover(fileItem)

    const deleteButton = screen.getByRole("button", { name: /delete/i })
    await user.click(deleteButton)

    expect(onDelete).toHaveBeenCalledWith(mockFile.id)
  })

  it("renders in list view mode", () => {
    render(<FileItem {...defaultProps} viewMode="list" />)

    const fileItem = screen.getByRole("button")
    expect(fileItem).toHaveClass("flex-row") // List view uses flex-row
  })

  it("renders in grid view mode", () => {
    render(<FileItem {...defaultProps} viewMode="grid" />)

    const fileItem = screen.getByRole("button")
    expect(fileItem).toHaveClass("flex-col") // Grid view uses flex-col
  })

  it("handles keyboard navigation", async () => {
    const user = userEvent.setup()
    const onSelect = jest.fn()
    const onDoubleClick = jest.fn()

    render(<FileItem {...defaultProps} onSelect={onSelect} onDoubleClick={onDoubleClick} />)

    const fileItem = screen.getByRole("button")

    // Test Enter key
    fileItem.focus()
    await user.keyboard("{Enter}")
    expect(onSelect).toHaveBeenCalledWith(mockFile.id)

    // Test Space key
    await user.keyboard(" ")
    expect(onSelect).toHaveBeenCalledTimes(2)
  })
})
