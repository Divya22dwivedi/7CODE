import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import BattleSection from "./BattleSection";
import { MemoryRouter } from "react-router";

/* mock Typewriter */
vi.mock("../Typewriter", () => ({
  default: () => <span>Battle/Arena</span>,
}));

/* mock Game component (IMPORTANT for unit test) */
vi.mock("../../../pages/battleArena/LandingPage", () => ({
  default: () => <div data-testid="game-mock">Game</div>,
}));

describe("BattleSection - Unit", () => {
  it("renders main battle heading", () => {
    render(
      <MemoryRouter>
        <BattleSection />
      </MemoryRouter>
    );

    expect(screen.getByText(/Enter Into the/i)).toBeInTheDocument();
    expect(screen.getByText(/BattleA/i)).toBeInTheDocument();
  });

  it("renders navigation link", () => {
    render(
      <MemoryRouter>
        <BattleSection />
      </MemoryRouter>
    );

    const link = screen.getByRole("link", { name: /battle\/arena/i });
    expect(link).toBeInTheDocument();
    expect(link).toHaveAttribute(
      "href",
      "/accounts/login?redirectTo=/game"
    );
  });

  it("renders stats section", () => {
    render(
      <MemoryRouter>
        <BattleSection />
      </MemoryRouter>
    );

    expect(screen.getByText("2+")).toBeInTheDocument();
    expect(screen.getByText(/Languages/i)).toBeInTheDocument();
    expect(screen.getByText(/Live/i)).toBeInTheDocument();
    expect(screen.getByText(/PvP Battles/i)).toBeInTheDocument();
  });
});