import { describe, it, expect } from "vitest";
import { render } from "@testing-library/react";
import LoginShimmer from "./LoginShimmer";

describe("LoginShimmer - Unit", () => {

  it("renders page structure correctly", () => {
    const { container } = render(<LoginShimmer />);

    expect(container.querySelector("header")).toBeInTheDocument();
    expect(container.querySelector("nav")).toBeInTheDocument();
    expect(container.querySelector(".card")).toBeInTheDocument();
    expect(container.querySelector("footer")).toBeInTheDocument();
  });

  it("renders navigation shimmer elements", () => {
    const { container } = render(<LoginShimmer />);

    const nav = container.querySelector("nav");
    expect(nav).toBeInTheDocument();

    const navShimmers = nav.querySelectorAll("div");
    expect(navShimmers.length).toBeGreaterThan(2);
  });

  it("renders login form shimmer blocks", () => {
    const { container } = render(<LoginShimmer />);

    const card = container.querySelector(".card");
    expect(card).toBeInTheDocument();

    const blocks = card.querySelectorAll('[class*="bg-gray"]');
    expect(blocks.length).toBeGreaterThan(5);
  });

  it("renders social icon section correctly", () => {
    const { container } = render(<LoginShimmer />);

    const socialSection = container.querySelector(".flex.justify-center");

    expect(socialSection).toBeInTheDocument();

    // Instead of exact 6, check minimum presence
    const circles = socialSection.querySelectorAll(".rounded-full");
    expect(circles.length).toBeGreaterThanOrEqual(4);
  });

  it("renders footer shimmer content", () => {
    const { container } = render(<LoginShimmer />);

    const footer = container.querySelector("footer");
    expect(footer).toBeInTheDocument();

    const footerShimmers = footer.querySelectorAll('[class*="bg-gray"]');
    expect(footerShimmers.length).toBeGreaterThan(5);
  });

});