import { describe, it, expect } from "vitest";
import { render } from "@testing-library/react";
import TermsShimmer from "./TermsShimmer";

describe("TermsShimmer", () => {

  it("renders header and navigation", () => {
    render(<TermsShimmer />);

    expect(document.querySelector("header")).toBeInTheDocument();
    expect(document.querySelector("nav")).toBeInTheDocument();
  });

  it("renders hero section", () => {
    render(<TermsShimmer />);

    const hero = document.querySelector(".max-w-5xl");
    expect(hero).toBeInTheDocument();
  });

  it("renders multiple shimmer sections grid", () => {
    render(<TermsShimmer />);

    // 12 ShimmerSection blocks
    const sections = document.querySelectorAll(".bg-gray-900.border");
    expect(sections.length).toBeGreaterThanOrEqual(10);
  });

  it("renders hero shimmer boxes", () => {
    render(<TermsShimmer />);

    const heroShimmers = document.querySelectorAll(".h-10, .h-4");
    expect(heroShimmers.length).toBeGreaterThan(2);
  });

  it("renders footer", () => {
    render(<TermsShimmer />);

    expect(document.querySelector("footer")).toBeInTheDocument();
  });

  it("renders footer shimmer elements", () => {
    render(<TermsShimmer />);

    const footerItems = document.querySelectorAll(".rounded-full, .w-20, .w-7");
    expect(footerItems.length).toBeGreaterThan(5);
  });

});