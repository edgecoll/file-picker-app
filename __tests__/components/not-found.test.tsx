import { render, screen, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import NotFound from "@/app/not-found";

// Mock next/navigation
jest.mock("next/navigation", () => ({
  useRouter: () => ({
    push: jest.fn(),
    back: jest.fn(),
  }),
}));

describe("404 Not Found Page", () => {
  it("renders 404 page with correct content", () => {
    render(<NotFound />);

    expect(
      screen.getByText(/Oops! We couldn't find that page./)
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        /The page you're looking for might have been moved or deleted./
      )
    ).toBeInTheDocument();
  });

  it("renders navigation buttons", () => {
    render(<NotFound />);

    expect(
      screen.getByRole("link", { name: /Go to home/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /Browse Files/i })
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Support/i })).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /Contact Us/i })
    ).toBeInTheDocument();
  });
});
