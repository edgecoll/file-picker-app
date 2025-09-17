import { render, screen, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import userEvent from "@testing-library/user-event";
import Login from "@/components/login";
import { useAuthState } from "@/hooks/use-auth-state";
import { useToast } from "@/hooks/use-toast";

// Mock the hooks
jest.mock("@/hooks/use-auth-state");
jest.mock("@/hooks/use-toast");

const mockUseAuthState = useAuthState as jest.MockedFunction<
  typeof useAuthState
>;
const mockUseToast = useToast as jest.MockedFunction<typeof useToast>;

describe("Login Component", () => {
  const mockLogin = jest.fn();
  const mockToast = jest.fn();

  beforeEach(() => {
    mockUseAuthState.mockReturnValue({
      login: mockLogin,
      logout: jest.fn(),
    });
    mockUseToast.mockReturnValue({
      toast: mockToast,
      dismiss: jest.fn(),
      toasts: [],
    });
    jest.clearAllMocks();
  });

  it("renders login form with all elements", () => {
    render(<Login />);

    expect(screen.getByText("Welcome back")).toBeInTheDocument();
    expect(
      screen.getByText("Sign in to access your Google Drive files")
    ).toBeInTheDocument();
    expect(screen.getByLabelText("Email address")).toBeInTheDocument();
    expect(screen.getByLabelText("Password")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Sign in" })).toBeInTheDocument();
  });

  it("disables submit button when form is invalid", () => {
    render(<Login />);

    const submitButton = screen.getByRole("button", { name: "Sign in" });
    expect(submitButton).toBeDisabled();
  });

  it("enables submit button when both fields are filled", async () => {
    const user = userEvent.setup();
    render(<Login />);

    const emailInput = screen.getByLabelText("Email address");
    const passwordInput = screen.getByLabelText("Password");
    const submitButton = screen.getByRole("button", { name: "Sign in" });

    await user.type(emailInput, "test@example.com");
    await user.type(passwordInput, "password123");

    expect(submitButton).toBeEnabled();
  });

  it("toggles password visibility", async () => {
    const user = userEvent.setup();
    render(<Login />);

    const passwordInput = screen.getByLabelText("Password");
    const toggleButton = screen.getByRole("button", { name: "" }); // Eye icon button

    expect(passwordInput).toHaveAttribute("type", "password");

    await user.click(toggleButton);
    expect(passwordInput).toHaveAttribute("type", "text");

    await user.click(toggleButton);
    expect(passwordInput).toHaveAttribute("type", "password");
  });

  it("calls login function with correct credentials", async () => {
    const user = userEvent.setup();
    mockLogin.mockResolvedValue({ success: true, error: null });

    render(<Login />);

    const emailInput = screen.getByLabelText("Email address");
    const passwordInput = screen.getByLabelText("Password");
    const submitButton = screen.getByRole("button", { name: "Sign in" });

    await user.type(emailInput, "test@example.com");
    await user.type(passwordInput, "password123");
    await user.click(submitButton);

    expect(mockLogin).toHaveBeenCalledWith({
      email: "test@example.com",
      password: "password123",
    });
  });

  it("shows success toast on successful login", async () => {
    const user = userEvent.setup();
    mockLogin.mockResolvedValue({ success: true, error: null });

    render(<Login />);

    const emailInput = screen.getByLabelText("Email address");
    const passwordInput = screen.getByLabelText("Password");
    const submitButton = screen.getByRole("button", { name: "Sign in" });

    await user.type(emailInput, "test@example.com");
    await user.type(passwordInput, "password123");
    await user.click(submitButton);

    await waitFor(() => {
      expect(mockToast).toHaveBeenCalledWith({
        title: "Login successful",
        description: "Welcome back! Redirecting to your files...",
      });
    });
  });

  it("shows error toast on failed login", async () => {
    const user = userEvent.setup();
    mockLogin.mockResolvedValue({
      success: false,
      error: "Invalid credentials",
    });

    render(<Login />);

    const emailInput = screen.getByLabelText("Email address");
    const passwordInput = screen.getByLabelText("Password");
    const submitButton = screen.getByRole("button", { name: "Sign in" });

    await user.type(emailInput, "test@example.com");
    await user.type(passwordInput, "wrongpassword");
    await user.click(submitButton);

    await waitFor(() => {
      expect(mockToast).toHaveBeenCalledWith({
        title: "Error logging in",
        description: "Invalid credentials",
        variant: "destructive",
      });
    });
  });

  it("shows loading state during login", async () => {
    const user = userEvent.setup();
    let resolveLogin: (value: any) => void;
    mockLogin.mockReturnValue(
      new Promise((resolve) => {
        resolveLogin = resolve;
      })
    );

    render(<Login />);

    const emailInput = screen.getByLabelText("Email address");
    const passwordInput = screen.getByLabelText("Password");
    const submitButton = screen.getByRole("button", { name: "Sign in" });

    await user.type(emailInput, "test@example.com");
    await user.type(passwordInput, "password123");
    await user.click(submitButton);

    expect(screen.getByText("Signing in...")).toBeInTheDocument();
    expect(submitButton).toBeDisabled();

    resolveLogin!({ success: true, error: null });
  });
});
