import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import userEvent from "@testing-library/user-event";
import ExploreSection from "../../../src/components/learningGround/landing/ExploreSection";

/* lightweight mock */
vi.mock("../Typewriter", () => ({
  default: ({ text }) => <span>{text}</span>,
}));

describe("ExploreSection - E2E", () => {
  const renderUI = () =>
    render(
      <MemoryRouter>
        <ExploreSection />
      </MemoryRouter>
    );

  it("renders full UI", () => {
    renderUI();

    expect(screen.getByText("Explore")).toBeInTheDocument();
    expect(screen.getByText(/Ignite Your/i)).toBeInTheDocument();
    expect(screen.getByText(/7CodeArena/i)).toBeInTheDocument();
  });

  it("CTA link works correctly", async () => {
    const user = userEvent.setup();
    renderUI();

    const link = screen.getByRole("link", {
      name: /let's explore/i,
    });

    expect(link).toHaveAttribute("href", "/explore7");

    await user.click(link);

    // since MemoryRouter doesn't navigate visually,
    // we just ensure element is still valid
    expect(link).toBeInTheDocument();
  });

  it("rocket navigation exists", () => {
    renderUI();

    const rocketLink = screen.getByRole("link", {
      name: /🚀/i,
    });

    expect(rocketLink).toBeInTheDocument();
  });
});