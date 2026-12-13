import { describe, it, expect, vi, beforeEach } from "vitest";
import { screen, render } from "@testing-library/react";
import HeroSection from "./HeroSection";
import { MemoryRouter } from "react-router";

// ───── MOCKS ─────
vi.mock("../Typewriter", () => ({
  default: () => <span>7-Universe</span>,
}));

describe("HeroSection - Unit", () => {
  beforeEach(() => {
    render(
      <MemoryRouter>
        <HeroSection />
      </MemoryRouter>
    );
  });

  it("renders main heading text", () => {
    expect(screen.getByText(/Step into the/i)).toBeInTheDocument();
    expect(screen.getByText("7-Universe")).toBeInTheDocument();
  });

  it("renders description text", () => {
    expect(
      screen.getByText(/7CodeArena/i)
    ).toBeInTheDocument();
  });

  it("renders description text", () => {
    expect(
      screen.getByText(/is the one-stop/i)
    ).toBeInTheDocument();
  });

  it("renders CTA button", () => {
    expect(screen.getByText(/Create Account/i)).toBeInTheDocument();
  });

  it("renders signup NavLink", () => {
    const link = screen.getAllByRole("link");
    expect(link.length).toBeGreaterThan(0);
  });
});