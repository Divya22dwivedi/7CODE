import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, act } from "@testing-library/react";
import BackToTop from "../../../src/components/learningGround/landing/BackToTop";

window.scrollTo = vi.fn();

const setScrollY = (value) => {
  Object.defineProperty(window, "scrollY", {
    writable: true,
    configurable: true,
    value,
  });
};

describe("BackToTop (E2E)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    setScrollY(0);
  });

  it("should render component", () => {
    render(<BackToTop />);

    expect(
      screen.getByRole("button", { name: /scroll to top/i })
    ).toBeInTheDocument();
  });

  it("should show button after scroll event", () => {
    render(<BackToTop />);

    act(() => {
      setScrollY(500);
      window.dispatchEvent(new Event("scroll"));
    });

    const wrapper = screen
      .getByRole("button", { name: /scroll to top/i })
      .parentElement;

    expect(wrapper.className).toContain("opacity-100");
    expect(wrapper.className).not.toContain("opacity-0");
  });

  it("should hide button when scrolled back up", () => {
    render(<BackToTop />);

    act(() => {
      setScrollY(100);
      window.dispatchEvent(new Event("scroll"));
    });

    const wrapper = screen
      .getByRole("button", { name: /scroll to top/i })
      .parentElement;

    expect(wrapper.className).toContain("opacity-0");
  });

  it("should scroll to top when clicked", () => {
    render(<BackToTop />);

    act(() => {
      setScrollY(600);
      window.dispatchEvent(new Event("scroll"));
    });

    fireEvent.click(
      screen.getByRole("button", { name: /scroll to top/i })
    );

    expect(window.scrollTo).toHaveBeenCalledWith({
      top: 0,
      behavior: "smooth",
    });
  });
});