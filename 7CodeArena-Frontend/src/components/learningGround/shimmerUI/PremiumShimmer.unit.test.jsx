import { describe, it, expect } from "vitest";
import { render } from "@testing-library/react";
import PremiumShimmer from "./PremiumShimmer";

describe("PremiumShimmer - Unit", () => {
  it("renders main layout structure", () => {
    const { container } = render(<PremiumShimmer />);

    // root wrapper
    expect(container.firstChild).toBeTruthy();

    // header exists
    expect(container.querySelector("header")).toBeInTheDocument();

    // main body section exists
    expect(container.querySelector(".min-h-screen")).toBeInTheDocument();

    // footer exists
    expect(container.querySelector("footer")).toBeInTheDocument();
  });

  it("renders hero shimmer section", () => {
    const { container } = render(<PremiumShimmer />);

    const heroSection = container.querySelector("section");
    expect(heroSection).toBeInTheDocument();

    const heroShimmers = heroSection.querySelectorAll('[class*="bg-gray"]');

    expect(heroShimmers.length).toBeGreaterThan(1);
  });

  it("renders pricing cards", () => {
    const { container } = render(<PremiumShimmer />);

    const pricingCards = container.querySelectorAll(".rounded-2xl.border");

    // 2 pricing skeleton cards expected
    expect(pricingCards.length).toBe(2);
  });

  it("renders feature shimmer items", () => {
    const { container } = render(<PremiumShimmer />);

    const featureItems = container.querySelectorAll(".flex.gap-4");

    expect(featureItems.length).toBeGreaterThanOrEqual(6);
  });

  it("renders FAQ shimmer section", () => {
    const { container } = render(<PremiumShimmer />);

    const faqSection = container.querySelectorAll(".border-b");

    expect(faqSection.length).toBeGreaterThan(3);
  });

  it("renders footer shimmer content", () => {
    const { container } = render(<PremiumShimmer />);

    const footer = container.querySelector("footer");
    expect(footer).toBeInTheDocument();

    const footerShimmers = footer.querySelectorAll('[class*="bg-gray"]');

    expect(footerShimmers.length).toBeGreaterThan(5);
  });
});