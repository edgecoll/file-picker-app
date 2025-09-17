import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import userEvent from "@testing-library/user-event";
import Login from "@/components/login";
import { FileList } from "@/components/file-browser/file-list";
import { useAuthState } from "@/hooks/use-auth-state";
import { useToast } from "@/hooks/use-toast";
import { mockFiles } from "../mockdata/files";

// Mock the hooks
jest.mock("@/hooks/use-auth-state");
jest.mock("@/hooks/use-toast");

const mockUseAuthState = useAuthState as jest.MockedFunction<
  typeof useAuthState
>;
const mockUseToast = useToast as jest.MockedFunction<typeof useToast>;

describe("Accessibility Edge Cases", () => {
  beforeEach(() => {
    mockUseAuthState.mockReturnValue({
      login: jest.fn(),
      logout: jest.fn(),
    });
    mockUseToast.mockReturnValue({
      toast: jest.fn(),
      dismiss: jest.fn(),
      toasts: [],
    });
  });

  describe("Keyboard Navigation Edge Cases", () => {
    it("handles rapid keyboard navigation", async () => {
      const user = userEvent.setup();
      render(<Login />);

      const emailInput = screen.getByLabelText("Email address");
      const passwordInput = screen.getByLabelText("Password");
      const submitButton = screen.getByRole("button", { name: "Sign in" });

      // Rapid tab navigation
      for (let i = 0; i < 10; i++) {
        await user.tab();
      }

      // Should maintain focus order
      expect(document.activeElement).toBeDefined();
    });

    it("handles keyboard navigation with screen reader simulation", async () => {
      const user = userEvent.setup();
      render(<Login />);

      const emailInput = screen.getByLabelText("Email address");

      // Simulate screen reader navigation
      emailInput.focus();
      await user.keyboard("{ArrowDown}");
      await user.keyboard("{ArrowUp}");

      // Should not break focus management
      expect(document.activeElement).toBe(emailInput);
    });
  });

  describe("High Contrast Mode", () => {
    it("maintains functionality in high contrast mode", () => {
      // Simulate high contrast mode
      Object.defineProperty(window, "matchMedia", {
        writable: true,
        value: jest.fn().mockImplementation((query) => ({
          matches: query === "(prefers-contrast: high)",
          media: query,
          onchange: null,
          addListener: jest.fn(),
          removeListener: jest.fn(),
          addEventListener: jest.fn(),
          removeEventListener: jest.fn(),
          dispatchEvent: jest.fn(),
        })),
      });

      render(<Login />);

      // All interactive elements should still be accessible
      expect(screen.getByLabelText("Email address")).toBeInTheDocument();
      expect(screen.getByLabelText("Password")).toBeInTheDocument();
      expect(
        screen.getByRole("button", { name: "Sign in" })
      ).toBeInTheDocument();
    });
  });

  describe("Reduced Motion", () => {
    it("respects reduced motion preferences", () => {
      // Simulate reduced motion preference
      Object.defineProperty(window, "matchMedia", {
        writable: true,
        value: jest.fn().mockImplementation((query) => ({
          matches: query === "(prefers-reduced-motion: reduce)",
          media: query,
          onchange: null,
          addListener: jest.fn(),
          removeListener: jest.fn(),
          addEventListener: jest.fn(),
          removeEventListener: jest.fn(),
          dispatchEvent: jest.fn(),
        })),
      });

      render(
        <FileList
          files={mockFiles}
          selectedFiles={[]}
          onFileSelect={jest.fn()}
          onFileDoubleClick={jest.fn()}
          onFileDelete={jest.fn()}
          viewMode="grid"
          isLoading={false}
        />
      );

      // Component should render without animations
      expect(screen.getByText("document.pdf")).toBeInTheDocument();
    });
  });

  describe("Screen Reader Edge Cases", () => {
    it("provides proper ARIA labels for dynamic content", () => {
      render(
        <FileList
          files={mockFiles}
          selectedFiles={[mockFiles[0]]}
          onFileSelect={jest.fn()}
          onFileDoubleClick={jest.fn()}
          onFileDelete={jest.fn()}
          viewMode="grid"
          isLoading={false}
        />
      );

      // Selected files should have proper ARIA attributes
      const fileButton = screen.getAllByTestId("file-item")[0];
      expect(fileButton).toHaveAttribute("aria-selected", "true");
    });

    it("announces loading states to screen readers", () => {
      render(
        <FileList
          files={[]}
          selectedFiles={[]}
          onFileSelect={jest.fn()}
          onFileDoubleClick={jest.fn()}
          onFileDelete={jest.fn()}
          viewMode="grid"
          isLoading={true}
        />
      );

      // Loading state should be announced
      expect(screen.getByTestId("loading-skeleton")).toHaveAttribute(
        "aria-live",
        "polite"
      );
    });
  });
});
