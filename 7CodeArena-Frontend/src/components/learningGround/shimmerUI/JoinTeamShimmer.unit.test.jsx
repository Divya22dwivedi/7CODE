import { describe, it, expect } from "vitest";
import { render } from "@testing-library/react";
import JoinTeamShimmer from "./JoinTeamShimmer";

describe("JoinTeamShimmer - Unit Test", () => {
  it("renders header navigation", () => {
    const { container } = render(<JoinTeamShimmer />);

    expect(container.querySelector("nav")).toBeTruthy();
  });

  it("renders main content section", () => {
    const { container } = render(<JoinTeamShimmer />);

    const mainSection = container.querySelector("div.flex.flex-col.items-center");
    expect(mainSection).toBeTruthy();
  });

  it("renders icon placeholder block", () => {
    const { container } = render(<JoinTeamShimmer />);

    const roundedBlocks = container.querySelectorAll(".rounded-full");
    expect(roundedBlocks.length).toBeGreaterThan(2);
  });

  it("renders footer", () => {
    const { container } = render(<JoinTeamShimmer />);

    expect(container.querySelector("footer")).toBeTruthy();
  });

  it("renders shimmer placeholders (robust check)", () => {
    const { container } = render(<JoinTeamShimmer />);

    const shimmerBlocks = Array.from(container.querySelectorAll("div")).filter(
      (el) =>
        el.className.includes("bg-gray-300") ||
        el.className.includes("rounded") ||
        el.className.includes("h-") ||
        el.className.includes("w-")
    );

    expect(shimmerBlocks.length).toBeGreaterThan(10);
  });
});