import { describe, it, expect } from "vitest";
import { render } from "@testing-library/react";
import ProblemPageShimmer from "./ProblemPageShimmer";

describe("ProblemPageShimmer - Unit", () => {
  it("renders layout structure correctly", () => {
    const { container } = render(<ProblemPageShimmer />);

    expect(container.querySelector("header")).toBeTruthy();
    expect(container.querySelector("main")).toBeTruthy();
    expect(container.querySelector("footer")).toBeTruthy();
  });

  it("renders navigation shimmer section", () => {
    const { container } = render(<ProblemPageShimmer />);

    const nav = container.querySelector("nav");
    expect(nav).toBeTruthy();

    const logo = nav.querySelector(".rounded-full");
    expect(logo).toBeTruthy();

    const navItems = nav.querySelectorAll(".hidden.md\\:flex .h-4");
    expect(navItems.length).toBeGreaterThan(5);
  });

  it("renders main title shimmer section", () => {
    const { container } = render(<ProblemPageShimmer />);

    const main = container.querySelector("main");
    expect(main).toBeTruthy();

    const titleBlock = main.querySelector(".text-center");
    expect(titleBlock).toBeTruthy();

    const titleShimmers = titleBlock.querySelectorAll("div, span");
    expect(titleShimmers.length).toBeGreaterThan(0);
  });

  it("renders grid cards shimmer", () => {
    const { container } = render(<ProblemPageShimmer />);

    const cards = container.querySelectorAll(".bg-gray-900\\/30");
    expect(cards.length).toBe(7);
  });

  it("renders footer shimmer content", () => {
    const { container } = render(<ProblemPageShimmer />);

    const footer = container.querySelector("footer");
    expect(footer).toBeTruthy();

    const footerShimmers = footer.querySelectorAll('[class*="rounded"]');
    expect(footerShimmers.length).toBeGreaterThan(5);
  });
});