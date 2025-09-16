import { render, screen, waitFor } from "@/utils/test-utils"
import userEvent from "@testing-library/user-event"
import Login from "@/components/login"
import { useAuthState } from "@/hooks/use-auth-state"
import { useToast } from "@/hooks/use-toast"
import jest from "jest"

// Mock the hooks
jest.mock("@/hooks/use-auth-state")
jest.mock("@/hooks/use-toast")

const mockUseAuthState = useAuthState as jest.MockedFunction<typeof useAuthState>
const mockUseToast = useToast as jest.MockedFunction<typeof useToast>

describe("Network Error Handling", () => {
  const mockLogin = jest.fn()
  const mockToast = jest.fn()

  beforeEach(() => {
    mockUseAuthState.mockReturnValue({
      login: mockLogin,
      logout: jest.fn(),
      user: null,
      isLoading: false,
    })
    mockUseToast.mockReturnValue({
      toast: mockToast,
    })
    jest.clearAllMocks()
  })

  it("handles network timeout errors", async () => {
    const user = userEvent.setup()
    mockLogin.mockRejectedValue(new Error("Network timeout"))

    render(<Login />)

    const emailInput = screen.getByLabelText("Email address")
    const passwordInput = screen.getByLabelText("Password")
    const submitButton = screen.getByRole("button", { name: "Sign in" })

    await user.type(emailInput, "test@example.com")
    await user.type(passwordInput, "password123")
    await user.click(submitButton)

    await waitFor(() => {
      expect(mockToast).toHaveBeenCalledWith({
        title: "Error logging in",
        description: expect.stringContaining("network"),
        variant: "destructive",
      })
    })
  })

  it("handles server 500 errors", async () => {
    const user = userEvent.setup()
    mockLogin.mockResolvedValue({
      success: false,
      error: "Internal server error",
    })

    render(<Login />)

    const emailInput = screen.getByLabelText("Email address")
    const passwordInput = screen.getByLabelText("Password")
    const submitButton = screen.getByRole("button", { name: "Sign in" })

    await user.type(emailInput, "test@example.com")
    await user.type(passwordInput, "password123")
    await user.click(submitButton)

    await waitFor(() => {
      expect(mockToast).toHaveBeenCalledWith({
        title: "Error logging in",
        description: "Internal server error",
        variant: "destructive",
      })
    })
  })

  it("handles malformed response errors", async () => {
    const user = userEvent.setup()
    mockLogin.mockRejectedValue(new SyntaxError("Unexpected token"))

    render(<Login />)

    const emailInput = screen.getByLabelText("Email address")
    const passwordInput = screen.getByLabelText("Password")
    const submitButton = screen.getByRole("button", { name: "Sign in" })

    await user.type(emailInput, "test@example.com")
    await user.type(passwordInput, "password123")

    // Should handle the error gracefully
    await expect(user.click(submitButton)).resolves.not.toThrow()
  })
})
