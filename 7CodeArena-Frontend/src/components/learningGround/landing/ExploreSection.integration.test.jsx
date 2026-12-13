import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import ExploreSection from "./ExploreSection";

/* keep Typewriter stable (optional but recommended) */
vi.mock("../Typewriter", () => ({
  default: ({ text }) => <span>{text}</span>,
}));

describe("ExploreSection - Integration", () => {
  const renderUI = () =>
    render(
      <MemoryRouter>
        <ExploreSection />
      </MemoryRouter>
    );

  it("renders full section properly", () => {
    renderUI();

    expect(screen.getByText("Explore")).toBeInTheDocument();
    expect(screen.getByText(/Ignite Your/i)).toBeInTheDocument();
    expect(
      screen.getByText(/tactical roadmap/i)
    ).toBeInTheDocument();
  });

  it("renders real NavLink with correct href", () => {
    renderUI();

    const link = screen.getByRole("link", {
      name: /let's explore/i,
    });

    expect(link).toBeInTheDocument();
    expect(link.getAttribute("href")).toBe("/explore7");
  });

  it("renders rocket section", () => {
    renderUI();

    expect(screen.getByText("🚀")).toBeInTheDocument();
  });
});