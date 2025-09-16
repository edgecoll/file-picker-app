import { render, screen } from "@/utils/test-utils"
import NotFound from "@/app/not-found"
import jest from "jest"

// Mock next/navigation
jest.mock("next/navigation", () => ({
  useRouter: () => ({
    push: jest.fn(),
    back: jest.fn(),
  }),
}))

describe("404 Not Found Page", () => {
  it("renders 404 page with correct content", () => {
    render(<NotFound />)

    expect(screen.getByText("404")).toBeInTheDocument()
    expect(screen.getByText("Page Not Found")).toBeInTheDocument()
    expect(screen.getByText(/The page you're looking for doesn't exist/)).toBeInTheDocument()
  })

  it("renders navigation buttons", () => {
    render(<NotFound />)

    expect(screen.getByRole("button", { name: /go home/i })).toBeInTheDocument()
    expect(screen.getByRole("button", { name: /go back/i })).toBeInTheDocument()
  })

  it("renders search functionality", () => {
    render(<NotFound />)

    expect(screen.getByPlaceholderText(/search for files/i)).toBeInTheDocument()
    expect(screen.getByRole("button", { name: /search/i })).toBeInTheDocument()
  })

  it("has proper accessibility attributes", () => {
    render(<NotFound />)

    const heading = screen.getByRole("heading", { level: 1 })
    expect(heading).toBeInTheDocument()

    const searchInput = screen.getByRole("textbox")
    expect(searchInput).toHaveAttribute("placeholder")
  })
})
