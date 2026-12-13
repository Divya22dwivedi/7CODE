import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import DeveloperSection from "../../../src/components/learningGround/landing/DeveloperSection";
import { MemoryRouter } from "react-router";

describe("DeveloperSection - E2E", () => {
  it("renders full developer section UI", () => {
    render(
      <MemoryRouter>
        <DeveloperSection />
      </MemoryRouter>
    );

    expect(screen.getByTestId("developer-section")).toBeInTheDocument();
    expect(screen.getByTestId("bubble-layer")).toBeInTheDocument();
    expect(screen.getByTestId("cta-section")).toBeInTheDocument();
  });

  it("renders CTA navigation link", () => {
    render(
      <MemoryRouter>
        <DeveloperSection />
      </MemoryRouter>
    );

    const link = screen.getByRole("link", {
      name: /let's practice/i,
    });

    expect(link).toHaveAttribute("href", "/7problem");
  });

  it("renders live battle badge", () => {
    render(
      <MemoryRouter>
        <DeveloperSection />
      </MemoryRouter>
    );

    expect(screen.getByText(/Live Battle Problems/i)).toBeInTheDocument();
  });
});