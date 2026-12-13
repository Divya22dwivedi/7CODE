import { describe, it, expect } from "vitest";
import { render } from "@testing-library/react";
import StudentsShimmer from "./StudentsShimmer";

describe("StudentsShimmer", () => {

  it("renders header and navigation", () => {
    render(<StudentsShimmer />);

    expect(document.querySelector("header")).toBeInTheDocument();
    expect(document.querySelector("nav")).toBeInTheDocument();
  });

  it("renders hero section", () => {
    render(<StudentsShimmer />);

    // hero container (centered block)
    const hero = document.querySelector(".max-w-5xl");
    expect(hero).toBeInTheDocument();
  });

  it("renders hero shimmer elements", () => {
    render(<StudentsShimmer />);

    // title + subtitle + buttons exist
    const heroShimmers = document.querySelectorAll(".h-10, .h-4, .h-12");
    expect(heroShimmers.length).toBeGreaterThan(3);
  });

  it("renders feature cards", () => {
    render(<StudentsShimmer />);

    // CardShimmer components = 3 cards
    const cards = document.querySelectorAll(".bg-gray-900.border");
    expect(cards.length).toBeGreaterThanOrEqual(3);
  });

  it("renders how-it-works section", () => {
    render(<StudentsShimmer />);

    const section = document.querySelectorAll(".bg-gray-900");
    expect(section.length).toBeGreaterThan(1);
  });

  it("renders FAQ items", () => {
    render(<StudentsShimmer />);

    const faqBlocks = document.querySelectorAll(".border-b");
    expect(faqBlocks.length).toBeGreaterThanOrEqual(4);
  });

  it("renders footer", () => {
    render(<StudentsShimmer />);

    expect(document.querySelector("footer")).toBeInTheDocument();
  });

  it("renders footer shimmer blocks", () => {
    render(<StudentsShimmer />);

    const footerShimmers = document.querySelectorAll(".rounded-full, .w-20, .w-7");
    expect(footerShimmers.length).toBeGreaterThan(5);
  });

});