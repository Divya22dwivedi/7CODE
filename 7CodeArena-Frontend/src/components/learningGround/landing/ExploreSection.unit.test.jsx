import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import ExploreSection from "./ExploreSection";

/* MOCK React Router NavLink */
vi.mock("react-router", async () => {
  const actual = await vi.importActual("react-router");
  return {
    ...actual,
    NavLink: ({ to, children }) => (
      <a href={to} data-testid="navlink">
        {children} {children}
      </a>
    ),
  };
});

/* MOCK Typewriter */
vi.mock("../Typewriter", () => ({
  default: ({ text }) => <span>{text}</span>,
}));

describe("ExploreSection - Unit", () => {
  it("renders heading and text correctly", () => {
    render(<ExploreSection />);

screen.getByText((_, node) => node.textContent === "Explore")
    expect(screen.getByText(/Ignite Your/i)).toBeInTheDocument();
    expect(
      screen.getByText(/Explore is your tactical roadmap/i)
    ).toBeInTheDocument();
  });

  it("renders CTA button", () => {
    render(<ExploreSection />);

const link = screen.getByRole("link", { name: /let's explore →/i });
    expect(link).toHaveAttribute("href", "/explore7");
    expect(screen.getByText(/Let's Explore/i)).toBeInTheDocument();
  });
});