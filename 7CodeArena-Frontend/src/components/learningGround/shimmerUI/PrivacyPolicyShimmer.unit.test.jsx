import { describe, it, expect } from "vitest";
import { render } from "@testing-library/react";
import PrivacyPolicyShimmer from "./PrivacyPolicyShimmer";

describe("PrivacyPolicyShimmer - Unit", () => {
  it("renders main layout structure", () => {
    const { container } = render(<PrivacyPolicyShimmer />);

    expect(container.querySelector("header")).toBeTruthy();
    expect(container.querySelector("footer")).toBeTruthy();
    expect(container.firstChild).not.toBeNull();
  });

  it("renders navigation shimmer area", () => {
    const { container } = render(<PrivacyPolicyShimmer />);

    const nav = container.querySelector("nav");
    expect(nav).toBeTruthy();

    const logo = nav.querySelector(".rounded-full");
    expect(logo).toBeTruthy();

    const navItems = nav.querySelectorAll(".hidden.md\\:flex .h-4");
    expect(navItems.length).toBeGreaterThan(5);
  });

  it("renders hero shimmer section", () => {
    const { container } = render(<PrivacyPolicyShimmer />);

    const hero = container.querySelector(".text-center");
    expect(hero).toBeTruthy();

    const heroBlocks = hero.querySelectorAll("div");
    expect(heroBlocks.length).toBeGreaterThan(0);
  });

  it("renders grid shimmer sections", () => {
    const { container } = render(<PrivacyPolicyShimmer />);

    const sections = container.querySelectorAll(".bg-gray-900");
    expect(sections.length).toBeGreaterThanOrEqual(10);
  });

  it("renders footer shimmer content", () => {
    const { container } = render(<PrivacyPolicyShimmer />);

    const footer = container.querySelector("footer");
    expect(footer).toBeTruthy();

    const footerShimmers = footer.querySelectorAll('[class*="rounded"]');
    expect(footerShimmers.length).toBeGreaterThan(5);
  });
});