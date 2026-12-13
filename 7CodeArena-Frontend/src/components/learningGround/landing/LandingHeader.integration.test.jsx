import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, fireEvent, screen } from "@testing-library/react";
import Header from "./LandingHeader";
import { MemoryRouter } from "react-router";

// mock scroll
window.scrollTo = vi.fn();

describe("Header - Integration", () => {
  beforeEach(() => {
    document.body.innerHTML = `
      <div id="explore"></div>
      <div id="battleArena"></div>
      <div id="developer"></div>
      <div id="mission"></div>
    `;

    render(
      <MemoryRouter>
        <Header />
      </MemoryRouter>
    );
  });

  it("scrolls to Explore section", () => {
    fireEvent.click(screen.getByText("Explore"));
    expect(window.scrollTo).toHaveBeenCalled();
  });

  it("scrolls to Battle section", () => {
    fireEvent.click(screen.getByText("Battle/Arena"));
    expect(window.scrollTo).toHaveBeenCalled();
  });

  it("scrolls to Developer section", () => {
    fireEvent.click(screen.getByText("Developer"));
    expect(window.scrollTo).toHaveBeenCalled();
  });

  it("scrolls to Mission section", () => {
    fireEvent.click(screen.getByText("Mission"));
    expect(window.scrollTo).toHaveBeenCalled();
  });
});