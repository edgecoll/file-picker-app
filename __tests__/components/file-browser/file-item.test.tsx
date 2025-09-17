import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import userEvent from "@testing-library/user-event";
import { FileItem } from "@/components/file-browser/file-item";
import { mockFiles } from "@/__tests__/mockdata/files";

const mockFile = mockFiles[0];

const mockFolder = mockFiles[1];

describe("FileItem Component", () => {
  const defaultProps = {
    file: mockFile,
    isSelected: false,
    onSelect: jest.fn(),
    onDoubleClick: jest.fn(),
    onDelete: jest.fn(),
    viewMode: "grid" as const,
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("renders file item with correct information", () => {
    render(<FileItem {...defaultProps} />);

    expect(screen.getByText("document.pdf")).toBeInTheDocument();
    expect(screen.getByText("1000.0 KB")).toBeInTheDocument();
    expect(screen.getByText("over 1 year ago")).toBeInTheDocument();
  });

  it("renders folder item correctly", () => {
    render(<FileItem {...defaultProps} file={mockFolder} />);

    expect(screen.getByText("Images")).toBeInTheDocument();
  });

  it("calls onSelect when clicked", async () => {
    const user = userEvent.setup();
    const onSelect = jest.fn();

    render(<FileItem {...defaultProps} onSelect={onSelect} />);

    const fileItem = screen.getAllByTestId("file-item");
    await user.click(fileItem[0]);

    expect(onSelect).toHaveBeenCalledWith(mockFile);
  });

  it("calls onDoubleClick when double-clicked", async () => {
    const user = userEvent.setup();
    const onDoubleClick = jest.fn();

    render(<FileItem {...defaultProps} onDoubleClick={onDoubleClick} />);

    const fileItem = screen.getAllByTestId("file-item");
    await user.dblClick(fileItem[0]);

    expect(onDoubleClick).toHaveBeenCalledWith(mockFile);
  });

  it("shows selected state", () => {
    render(<FileItem {...defaultProps} isSelected={true} />);

    const fileItem = screen.getAllByTestId("file-item");
    expect(fileItem[0]).toHaveClass("ring-2", "ring-primary");
  });

  it("renders in list view mode", () => {
    render(<FileItem {...defaultProps} viewMode="list" />);

    const fileItem = screen.getAllByTestId("file-item");
    expect(fileItem[0]).toHaveClass("flex-row"); // List view uses flex-row
  });

  it("renders in grid view mode", () => {
    render(<FileItem {...defaultProps} viewMode="grid" />);

    const fileItem = screen.getAllByTestId("file-item-content");
    expect(fileItem[0]).toHaveClass("flex-col"); // Grid view uses flex-col
  });
});
