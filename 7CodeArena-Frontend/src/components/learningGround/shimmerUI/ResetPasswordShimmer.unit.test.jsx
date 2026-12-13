import { describe, it, expect } from "vitest";
import { render } from "@testing-library/react";
import ResetPasswordShimmer from "./ResetPasswordShimmer";

describe("ResetPasswordShimmer - Unit", () => {
  it("renders page structure correctly", () => {
    const { container } = render(<ResetPasswordShimmer />);

    expect(container.querySelector("header")).toBeTruthy();
    expect(container.querySelector("main")).toBeTruthy();
    expect(container.querySelector("footer")).toBeTruthy();
  });

  it("renders header navigation shimmer", () => {
    const { container } = render(<ResetPasswordShimmer />);

    const nav = container.querySelector("nav");
    expect(nav).toBeTruthy();

    const logo = nav.querySelector(".rounded-full");
    expect(logo).toBeTruthy();

    const navItems = nav.querySelectorAll(".hidden.md\\:flex .h-4");
    expect(navItems.length).toBeGreaterThan(5);
  });

  it("renders reset password form shimmer", () => {
    const { container } = render(<ResetPasswordShimmer />);

    const mainCard = container.querySelector(".card");
    expect(mainCard).toBeTruthy();

    // input + button shimmer blocks (gray placeholders)
    const inputs = mainCard.querySelectorAll(".bg-gray-300\\/40, .bg-gray-300\\/30");
    expect(inputs.length).toBeGreaterThan(5);
  });

  it("renders password strength section", () => {
    const { container } = render(<ResetPasswordShimmer />);

    const strengthBars = container.querySelectorAll(".h-1.w-full");
    expect(strengthBars.length).toBe(4);

    const strengthLabel = container.querySelector(".h-3.w-28");
    expect(strengthLabel).toBeTruthy();
  });

  it("renders footer shimmer content", () => {
    const { container } = render(<ResetPasswordShimmer />);

    const footer = container.querySelector("footer");
    expect(footer).toBeTruthy();

    const footerItems = footer.querySelectorAll('[class*="rounded"]');
    expect(footerItems.length).toBeGreaterThan(8);
  });
});