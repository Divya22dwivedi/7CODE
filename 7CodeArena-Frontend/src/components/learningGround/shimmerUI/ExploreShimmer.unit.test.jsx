import { describe, it, expect } from "vitest";
import { render } from "@testing-library/react";
import ExploreShimmer from "./ExploreShimmer";

describe("ExploreShimmer - Unit", () => {
  it("renders header shimmer", () => {
    const { container } = render(<ExploreShimmer />);

    expect(container.querySelector("header")).toBeTruthy();
  });

  it("renders main content area", () => {
    const { container } = render(<ExploreShimmer />);

    expect(container.querySelector("main")).toBeTruthy();
  });

  it("renders stats grid shimmer blocks", () => {
    const { container } = render(<ExploreShimmer />);

    const statCards = Array.from(container.querySelectorAll("div")).filter(
      (el) => el.classList.contains("bg-gray-900")
    );

    expect(statCards.length).toBeGreaterThanOrEqual(6);
  });

  it("renders podium sections", () => {
    const { container } = render(<ExploreShimmer />);

    const podiumBlocks = Array.from(container.querySelectorAll("div")).filter(
      (el) => el.classList.contains("p-5") &&
             el.classList.contains("rounded-2xl")
    );

    expect(podiumBlocks.length).toBeGreaterThan(0);
  });

  it("renders footer shimmer", () => {
    const { container } = render(<ExploreShimmer />);

    expect(container.querySelector("footer")).toBeTruthy();
  });

  it("renders shimmer components", () => {
    const { container } = render(<ExploreShimmer />);

    const shimmerBlocks = Array.from(container.querySelectorAll("div")).filter(
      (el) => el.className.includes("bg-gray-200")
    );

    expect(shimmerBlocks.length).toBeGreaterThan(20);
  });
});