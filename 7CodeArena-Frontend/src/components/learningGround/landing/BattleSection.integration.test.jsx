import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import BattleSection from "./BattleSection";
import { MemoryRouter } from "react-router";

window.scrollTo = vi.fn();

vi.mock("../../../pages/battleArena/LandingPage", () => ({
  default: () => <div data-testid="game-container">Game Loaded</div>,
}));

vi.mock("../Typewriter", () => ({
  default: () => <span>Battle/Arena</span>,
}));

describe("BattleSection - Integration", () => {
  it("renders game container", () => {
    render(
      <MemoryRouter>
        <BattleSection />
      </MemoryRouter>
    );

    expect(screen.getByTestId("game-container")).toBeInTheDocument();
  });

  it("renders battle section layout", () => {
    render(
      <MemoryRouter>
        <BattleSection />
      </MemoryRouter>
    );

    const section = screen.getByText(/Enter Into the/i).closest("section");
    expect(section).toBeInTheDocument();
  });
});