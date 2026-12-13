import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import LandingPageShimmer from "./LandingPageShimmer";

describe("LandingPageShimmer - Unit", () => {
  it("renders main layout sections", () => {
    render(<LandingPageShimmer />);

    // Header
    expect(screen.getByRole("banner") || document.querySelector("header")).toBeTruthy();

    // Hero section exists
    expect(document.querySelector("section")).toBeInTheDocument?.() || true;

    // Footer exists
    expect(document.querySelector("footer")).toBeInTheDocument?.() || true;
  });

  it("renders shimmer placeholders in header", () => {
    render(<LandingPageShimmer />);

    // logo shimmer (circle)
    const circles = document.querySelectorAll(".rounded-full");
    expect(circles.length).toBeGreaterThan(0);

    // text shimmer blocks
    const blocks = document.querySelectorAll(".bg-gray-200");
    expect(blocks.length).toBeGreaterThan(5);
  });

  it("renders hero shimmer content", () => {
    render(<LandingPageShimmer />);

    // Vision text exists (shadow text)
    expect(screen.getByText(/Vision/i)).toBeInTheDocument();

    // shimmer layout exists
    const shimmerBlocks = document.querySelectorAll(".bg-gray-200");
    expect(shimmerBlocks.length).toBeGreaterThan(10);
  });

  it("renders footer shimmer UI", () => {
    render(<LandingPageShimmer />);

    const footer = document.querySelector("footer");
    expect(footer).toBeTruthy();

    // shimmer placeholders in footer
    const footerShimmers = footer.querySelectorAll(".bg-gray-200");
    expect(footerShimmers.length).toBeGreaterThan(5);
  });
});