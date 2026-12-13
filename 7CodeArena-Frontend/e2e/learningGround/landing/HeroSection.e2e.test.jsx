import { describe, it, expect, vi, beforeEach } from "vitest";
import { screen } from "@testing-library/react";
import HeroSection from "../../../src/components/learningGround/landing/HeroSection";
import { renderWithProviders } from "../../../src/test/testUtils";

/* ───── MOCKS ───── */

vi.mock("../src/components/learningGround/Typewriter", () => ({
  default: () => <span>7-Universe</span>,
}));

vi.mock("../../../hooks/useBubbleCanvas", () => ({
  useBubbleCanvas: vi.fn(),
}));

describe("HeroSection (E2E)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should render full hero section UI", () => {
    renderWithProviders(<HeroSection />);

    expect(screen.getByText(/Step into the/i)).toBeInTheDocument();
    expect(screen.getByText("7-Universe")).toBeInTheDocument();
    expect(screen.getByText(/Create Account/i)).toBeInTheDocument();
  });

  it("should render canvas background layer", () => {
    renderWithProviders(<HeroSection />);

    const canvas = document.querySelector("canvas");
    expect(canvas).toBeTruthy();
  });

  it("should contain signup navigation link", () => {
    renderWithProviders(<HeroSection />);

    expect(screen.getAllByRole("link").length).toBeGreaterThan(0);
  });
});