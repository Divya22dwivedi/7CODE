import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import BackToTop from "./BackToTop";

/* ───── MOCK SCROLL ───── */
window.scrollTo = vi.fn();
window.scrollY = 0;

describe("BackToTop - Unit", () => {
  it("renders button container", () => {
    render(<BackToTop />);
    
    // button exists in DOM (even if hidden)
    const button = screen.getByRole("button", {
      name: /scroll to top/i,
    });

    expect(button).toBeInTheDocument();
  });
});