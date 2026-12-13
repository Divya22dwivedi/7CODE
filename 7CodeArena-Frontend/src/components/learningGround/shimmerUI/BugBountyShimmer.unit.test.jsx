import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import BugBountyShimmer from "./BugBountyShimmer";

describe("BugBountyShimmer - Unit", () => {
  it("renders main layout correctly", () => {
  const { container } = render(<BugBountyShimmer />);

  expect(container.querySelector("header")).toBeInTheDocument();
  expect(container.querySelector("footer")).toBeInTheDocument();

  // root wrapper check
  expect(container.firstChild).not.toBeNull();
});

  it("renders header shimmer elements", () => {
    const { container } = render(<BugBountyShimmer />);

    const header = container.querySelector("header");
expect(header).toBeInTheDocument();

const circles = header?.querySelectorAll(".rounded-full") || [];
expect(circles.length).toBeGreaterThan(0);

    const navShimmers = header.querySelectorAll(".bg-gray-200");
    expect(navShimmers.length).toBeGreaterThan(5);
  });

  it("renders hero section shimmer content", () => {
    const { container } = render(<BugBountyShimmer />);

    const shimmerBlocks = container.querySelectorAll(".bg-gray-200");
    expect(shimmerBlocks.length).toBeGreaterThan(10);
  });

  it("renders grid shimmer sections", () => {
    const { container } = render(<BugBountyShimmer />);

    const cards = container.querySelectorAll(".bg-gray-900");
    expect(cards.length).toBeGreaterThanOrEqual(6);
  });

  it("renders footer shimmer correctly", () => {
    const { container } = render(<BugBountyShimmer />);

    const footer = container.querySelector("footer");
    expect(footer).toBeInTheDocument();

    const footerShimmers = footer.querySelectorAll(".bg-gray-200");
    expect(footerShimmers.length).toBeGreaterThan(5);
  });
});