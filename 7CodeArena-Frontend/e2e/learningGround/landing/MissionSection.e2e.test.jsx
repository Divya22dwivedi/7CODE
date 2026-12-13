import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import MissionSection from "../../../src/components/learningGround/landing/MissionSection";
import { MemoryRouter } from "react-router";

/* mock randomness → FIXES flaky tests */
vi.mock("react", async () => {
  const actual = await vi.importActual("react");
  return {
    ...actual,
    useMemo: (fn) => fn(), // stable output
  };
});

describe("MissionSection - E2E", () => {
  it("renders full mission UI", () => {
    render(
      <MemoryRouter>
        <MissionSection />
      </MemoryRouter>
    );

    expect(screen.getByText(/Our mission is to help you/i)).toBeInTheDocument();
    expect(screen.getByText(/Evolve/i)).toBeInTheDocument();
    expect(screen.getByText(/Join Our Team/i)).toBeInTheDocument();
  });

  it("renders CTA link correctly", () => {
    render(
      <MemoryRouter>
        <MissionSection />
      </MemoryRouter>
    );

    const link = screen.getByRole("link", { name: /join our team/i });

    expect(link).toBeInTheDocument();
    expect(link).toHaveAttribute("href", "/join/team");
  });

  it("renders decorative watermark", () => {
    render(
      <MemoryRouter>
        <MissionSection />
      </MemoryRouter>
    );

    expect(screen.getByText("Mission")).toBeInTheDocument();
  });
});