import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, act } from "@testing-library/react";
import BackToTop from "./BackToTop";

window.scrollTo = vi.fn();

const setScrollY = (value) => {
  Object.defineProperty(window, "scrollY", {
    writable: true,
    configurable: true,
    value,
  });
};

describe("BackToTop - Integration", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("shows button when scrollY > 400", () => {
    render(<BackToTop />);

    act(() => {
      setScrollY(500);
      window.dispatchEvent(new Event("scroll"));
    });

    const wrapper = screen.getByRole("button", {
      name: /scroll to top/i,
    }).parentElement;

    expect(wrapper.className).toContain("opacity-100");
    expect(wrapper.className).not.toContain("opacity-0");
  });

  it("hides button when scrollY <= 400", () => {
    render(<BackToTop />);

    act(() => {
      setScrollY(100);
      window.dispatchEvent(new Event("scroll"));
    });

    const wrapper = screen.getByRole("button", {
      name: /scroll to top/i,
    }).parentElement;

    expect(wrapper.className).toContain("opacity-0");
  });

  it("calls window.scrollTo on click", () => {
    render(<BackToTop />);

    act(() => {
      setScrollY(500);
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