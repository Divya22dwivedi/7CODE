import { describe, it, expect } from "vitest";
import { render } from "@testing-library/react";
import DsaHomepageSimmer from "./DsaHomepageSimmer";

describe("DsaHomepageSimmer - Unit", () => {
  it("renders header shimmer correctly", () => {
    const { container } = render(<DsaHomepageSimmer />);

    const header = container.querySelector("header");
    expect(header).toBeInTheDocument();
  });

  it("renders main layout", () => {
  const { container } = render(<DsaHomepageSimmer />);

  const main = container.querySelector("main");
  expect(main).toBeInTheDocument();

  const shimmerBlocks = container.querySelectorAll(".bg-gray-200");
  expect(shimmerBlocks.length).toBeGreaterThan(0);
});

  it("renders sidebar sections in xl layout", () => {
    const { container } = render(<DsaHomepageSimmer />);

    const sidebarElements = container.querySelectorAll(".xl\\:flex");
    expect(sidebarElements.length).toBeGreaterThan(0);
  });

  it("renders footer shimmer", () => {
    const { container } = render(<DsaHomepageSimmer />);

    const footer = container.querySelector("footer");
    expect(footer).toBeInTheDocument();
  });
});