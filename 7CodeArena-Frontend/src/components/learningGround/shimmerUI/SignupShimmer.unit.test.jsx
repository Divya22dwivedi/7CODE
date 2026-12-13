import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import SignupShimmer from "./SignupShimmer";

describe("SignupShimmer", () => {

  it("renders header and navigation", () => {
    render(<SignupShimmer />);

    expect(document.querySelector("header")).toBeInTheDocument();
    expect(document.querySelector("nav")).toBeInTheDocument();
  });

  it("renders main signup container", () => {
    render(<SignupShimmer />);

    // main card container
    const card = document.querySelector(".w-full.max-w-sm");
    expect(card).toBeInTheDocument();
  });

  it("renders logo shimmer", () => {
    render(<SignupShimmer />);

    // logo circle shimmer
    const logos = document.querySelectorAll(".rounded-full");
    expect(logos.length).toBeGreaterThan(2);
  });

  it("renders input shimmer placeholders", () => {
    render(<SignupShimmer />);

    // 4 input placeholders
    const inputs = document.querySelectorAll(".h-10");
    expect(inputs.length).toBeGreaterThanOrEqual(4);
  });

  it("renders button shimmer", () => {
    render(<SignupShimmer />);

    const button = document.querySelector(".h-10.w-full.rounded-lg");
    expect(button).toBeInTheDocument();
  });

  it("renders social icons", () => {
    render(<SignupShimmer />);

    const icons = document.querySelectorAll(".h-10.w-10.rounded-full");
    expect(icons.length).toBeGreaterThanOrEqual(6);
  });

  it("renders footer", () => {
    render(<SignupShimmer />);

    expect(document.querySelector("footer")).toBeInTheDocument();
  });

  it("renders shimmer animation blocks", () => {
    render(<SignupShimmer />);

    const shimmerBlocks = document.querySelectorAll("div");
    expect(shimmerBlocks.length).toBeGreaterThan(10);
  });

});