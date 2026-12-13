import { describe, it, expect } from "vitest";
import { render } from "@testing-library/react";
import CourseShimmer from "./CourseShimmer";

describe("CourseShimmer - Unit", () => {
  it("renders main page layout", () => {
    render(<CourseShimmer />);

    expect(document.querySelector("header")).toBeInTheDocument();
    expect(document.querySelector("main")).toBeInTheDocument();
    expect(document.querySelector("footer")).toBeInTheDocument();
  });

  it("renders title shimmer", () => {
    render(<CourseShimmer />);

    const title = document.querySelector(".h-10.w-72");
    expect(title).toBeInTheDocument();
  });

  it("renders featured course section shimmer cards", () => {
    render(<CourseShimmer />);

    // 5 featured cards
    const featuredCards = document.querySelectorAll(".w-\\[280px\\]");
    expect(featuredCards.length).toBeGreaterThanOrEqual(5);
  });

  it("renders category sections correctly", () => {
    render(<CourseShimmer />);

    // 3 categories * 4 cards each = 12+ cards
    const cards = document.querySelectorAll(".w-\\[280px\\]");
    expect(cards.length).toBeGreaterThanOrEqual(12);
  });

  it("renders footer shimmer content", () => {
    render(<CourseShimmer />);

    const footer = document.querySelector("footer");
    expect(footer).toBeInTheDocument();

    const footerShimmers = footer.querySelectorAll(".rounded-full, .rounded");
    expect(footerShimmers.length).toBeGreaterThan(5);
  });

  it("renders shimmer animation elements", () => {
    render(<CourseShimmer />);

    const shimmerElements = document.querySelectorAll(
      ".bg-gray-200"
    );

    expect(shimmerElements.length).toBeGreaterThan(10);
  });
});