import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import HelpCenterShimmer from "./HelpCenterShimmer";

describe("HelpCenterShimmer - Unit Test", () => {
  it("renders header section", () => {
    render(<HelpCenterShimmer />);

    const nav = document.querySelector("nav");
    expect(nav).toBeInTheDocument();
  });

  it("renders main help center layout", () => {
    render(<HelpCenterShimmer />);

    // Search box shimmer exists (no real input, so check by structure)
    const section = document.querySelector("section");
    expect(section).toBeInTheDocument();
  });

  it("renders categories section", () => {
    render(<HelpCenterShimmer />);

    // categories are shimmer circles/buttons
    const shimmerBlocks = document.querySelectorAll(".rounded-full");
    expect(shimmerBlocks.length).toBeGreaterThan(5);
  });

  it("renders footer", () => {
    render(<HelpCenterShimmer />);

    const footer = document.querySelector("footer");
    expect(footer).toBeInTheDocument();
  });

  it("renders shimmer components (basic sanity check)", () => {
    render(<HelpCenterShimmer />);

    const shimmerElements = document.querySelectorAll(".bg-gray-200");
    expect(shimmerElements.length).toBeGreaterThan(10);
  });
});