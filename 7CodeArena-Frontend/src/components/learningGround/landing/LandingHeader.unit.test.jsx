import { describe, it, expect, vi, beforeEach } from "vitest";
import { screen, render } from "@testing-library/react";
import Header from "./LandingHeader";
import { MemoryRouter } from "react-router";

// ───────── MOCKS ─────────

// framer-motion (disable animations)
vi.mock("framer-motion", () => ({
  motion: {
    div: ({ children, ...props }) => <div {...props}>{children}</div>,
  },
}));

// Typewriter
vi.mock("../Typewriter", () => ({
  default: () => <span>7CodeArena</span>,
}));

describe("Header - Unit", () => {
  beforeEach(() => {
    render(
      <MemoryRouter>
        <Header />
      </MemoryRouter>
    );
  });

  it("renders logo text", () => {
    expect(screen.getByText("7CodeArena")).toBeInTheDocument();
  });

  it("renders navigation items", () => {
    expect(screen.getByText("Explore")).toBeInTheDocument();
    expect(screen.getByText("Battle/Arena")).toBeInTheDocument();
    expect(screen.getByText("Developer")).toBeInTheDocument();
    expect(screen.getByText("Mission")).toBeInTheDocument();
  });

  it("renders sign in link", () => {
    expect(screen.getByText("Sign in")).toBeInTheDocument();
  });

  it("renders premium button", () => {
    expect(screen.getByText("Premium")).toBeInTheDocument();
  });
});