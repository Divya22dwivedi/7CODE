import { describe, it, expect } from "vitest";
import { render } from "@testing-library/react";
import GlobalShimmer from "./GlobalShimmer";

describe("GlobalShimmer - Unit Test", () => {
  it("renders header shimmer correctly", () => {
    const { container } = render(<GlobalShimmer />);

    expect(container.querySelector("header")).toBeTruthy();
    expect(container.querySelector("nav")).toBeTruthy();
  });

  it("renders main 404 shimmer section", () => {
    const { container } = render(<GlobalShimmer />);

    const section = container.querySelector("section");
    expect(section).toBeTruthy();
  });

  it("renders footer shimmer", () => {
    const { container } = render(<GlobalShimmer />);

    expect(container.querySelector("footer")).toBeTruthy();
  });

  it("renders page container", () => {
    const { container } = render(<GlobalShimmer />);

    expect(container.querySelector(".min-h-screen")).toBeTruthy();
  });

  it("renders shimmer blocks", () => {
    const { container } = render(<GlobalShimmer />);

    const shimmerBlocks = Array.from(container.querySelectorAll("div")).filter(
      (el) =>
        el.className.includes("bg-gray-200") ||
        el.className.includes("bg-gray-100") ||
        el.className.includes("bg-gray-300")
    );

    expect(shimmerBlocks.length).toBeGreaterThan(5);
  });
});