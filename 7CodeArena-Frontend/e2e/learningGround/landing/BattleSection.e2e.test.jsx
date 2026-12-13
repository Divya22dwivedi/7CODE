import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";

import BattleSection from "../../../src/components/learningGround/landing/BattleSection";
import { GameProvider } from "../../../src/context/GameContext";

/* ───────────────────────────── */
/* MOCK Typewriter */
vi.mock("../Typewriter", () => ({
  default: () => <span>Battle/Arena</span>,
}));

/* MOCK LandingPage (IMPORTANT: avoid real GameProvider dependency) */
vi.mock(
  "../src/pages/battleArena/LandingPage",
  () => ({
    default: () => <div data-testid="game-mock">Game Screen</div>,
  })
);

/* ───────────────────────────── */

const renderUI = () =>
  render(
    <GameProvider>
      <MemoryRouter>
        <BattleSection />
      </MemoryRouter>
    </GameProvider>
  );

describe("BattleSection - E2E", () => {
  it("renders full battle UI", () => {
    renderUI();

    expect(screen.getByText(/BattleA/i)).toBeInTheDocument();
    expect(screen.getByText(/Enter Into the/i)).toBeInTheDocument();
    expect(screen.getByTestId("game-mock")).toBeInTheDocument();
  });

  it("renders CTA navigation link correctly", () => {
  renderUI();

  const link = screen.getByRole("link");

  expect(link).toHaveAttribute(
    "href",
    "/accounts/login?redirectTo=/game"
  );
});

  it("renders stats section correctly", () => {
    renderUI();

    expect(screen.getByText("2+")).toBeInTheDocument();
    expect(screen.getByText(/Live/i)).toBeInTheDocument();
  });

  it("renders layout structure correctly", () => {
    renderUI();

    expect(screen.getByText(/BattleA/i)).toBeInTheDocument();
    expect(screen.getByText(/Languages/i)).toBeInTheDocument();
    expect(screen.getByText(/PvP Battles/i)).toBeInTheDocument();
  });
});