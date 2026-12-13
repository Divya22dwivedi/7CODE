import { describe, it, expect, vi, beforeEach } from "vitest";
import { screen, fireEvent } from "@testing-library/react";
import HeroSection from "./HeroSection";
import { MemoryRouter } from "react-router";
import { render } from "@testing-library/react";

// ───── MOCKS ─────
vi.mock("../Typewriter", () => ({
  default: () => <span>7-Universe</span>,
}));

vi.mock("../../../hooks/useBubbleCanvas", () => ({
  useBubbleCanvas: vi.fn(),
}));

describe("HeroSection - Integration", () => {
  beforeEach(() => {
    render(
      <MemoryRouter>
        <HeroSection />
      </MemoryRouter>
    );
  });

  it("renders signup links correctly", () => {
    const links = screen.getAllByRole("link");
    expect(links.length).toBeGreaterThan(0);
  });

  it("has CTA button clickable", () => {
    fireEvent.click(screen.getByText(/Create Account/i));
  });

  it("renders canvas element", () => {
    const canvas = document.querySelector("canvas");
    expect(canvas).toBeInTheDocument();
  });
});