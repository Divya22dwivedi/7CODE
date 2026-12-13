import { describe, it, expect } from "vitest";
import { render } from "@testing-library/react";
import ForgotPasswordShimmer from "./ForgotPasswordShimmer";

describe("ForgotPasswordShimmer - Unit", () => {
  it("renders header shimmer", () => {
    const { container } = render(<ForgotPasswordShimmer />);
    expect(container.querySelector("header")).toBeTruthy();
  });

  it("renders main forgot password card", () => {
    const { container } = render(<ForgotPasswordShimmer />);

    expect(container.querySelector("main")).toBeTruthy();
    expect(container.querySelector(".card")).toBeTruthy();
  });

  it("renders shimmer input and button placeholders", () => {
    const { container } = render(<ForgotPasswordShimmer />);

    const blocks = Array.from(container.querySelectorAll("div")).filter(
      (el) =>
        el.className.includes("bg-gray-300") ||
        el.className.includes("bg-gray-300/")
    );

    expect(blocks.length).toBeGreaterThan(3);
  });

  it("renders footer shimmer", () => {
    const { container } = render(<ForgotPasswordShimmer />);

    expect(container.querySelector("footer")).toBeTruthy();
  });

  it("renders multiple shimmer elements overall", () => {
    const { container } = render(<ForgotPasswordShimmer />);

    const shimmerBlocks = Array.from(container.querySelectorAll("div")).filter(
      (el) =>
        el.className.includes("bg-gray-300") ||
        el.className.includes("bg-gray-200")
    );

    expect(shimmerBlocks.length).toBeGreaterThan(10);
  });
});