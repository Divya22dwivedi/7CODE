import { describe, it, expect, vi, beforeEach } from "vitest";
import { screen, waitFor } from "@testing-library/react";
import LandingPage from "../../src/pages/learningGround/LandingPage";
import { renderWithProviders } from "../../src/test/testUtils";
import { useNavigate } from "react-router";

/* ───────────────────────────── */
/* 🌐 REALISTIC ROUTER MOCK (only navigation) */

vi.mock("react-router", async () => {
  const actual = await vi.importActual("react-router");
  return {
    ...actual,
    useNavigate: vi.fn(),
  };
});

describe("LandingPage (E2E Flow)", () => {
  const mockNavigate = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    useNavigate.mockReturnValue(mockNavigate);
  });

  /* ───────────────────────────── */
  /* 🧪 1. FULL USER NOT LOGGED IN FLOW */

  it("should render full landing experience for guest user", () => {
    renderWithProviders(<LandingPage />, {
      preloadedState: {
        auth: {
          user: null,
          loading: false,
        },
      },
    });

    // Hero + sections should exist (real UI flow check)
    expect(screen.getByRole("banner")).toBeInTheDocument();
    expect(screen.getByRole("main")).toBeInTheDocument();
    expect(screen.getByRole("contentinfo")).toBeInTheDocument();

    // Landing-specific content (replace with real text in your UI)
expect(screen.getByRole("main")).toBeInTheDocument();
  });

  /* ───────────────────────────── */
  /* 🧪 2. FULL REDIRECT FLOW (LOGGED IN USER) */

  it("should redirect logged-in user to explore page immediately", async () => {
    renderWithProviders(<LandingPage />, {
      preloadedState: {
        auth: {
          user: { id: "user_1", name: "Saket" },
          loading: false,
        },
      },
    });

    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledTimes(1);
      expect(mockNavigate).toHaveBeenCalledWith("/explore7", {
        replace: true,
      });
    });
  });

  /* ───────────────────────────── */
  /* 🧪 3. NO FLASH OF LANDING UI FOR LOGGED USERS */

  it("should not show landing UI when user is already logged in", () => {
    const { container } = renderWithProviders(<LandingPage />, {
      preloadedState: {
        auth: {
          user: { id: "user_1" },
          loading: false,
        },
      },
    });

    // because component returns null
    expect(container.firstChild).toBeNull();
  });

  /* ───────────────────────────── */
  /* 🧪 4. STABILITY CHECK (NO UNWANTED NAVIGATION) */

  it("should not navigate when user is not logged in", async () => {
    renderWithProviders(<LandingPage />, {
      preloadedState: {
        auth: {
          user: null,
          loading: false,
        },
      },
    });

    await waitFor(() => {
      expect(mockNavigate).not.toHaveBeenCalled();
    });
  });

  /* ───────────────────────────── */
  /* 🧪 5. BASIC PAGE STRUCTURE INTEGRITY */

  it("should maintain correct page layout structure", () => {
    renderWithProviders(<LandingPage />, {
      preloadedState: {
        auth: {
          user: null,
          loading: false,
        },
      },
    });

    // E2E-style structural validation
    const header = screen.getByRole("banner");
    const main = screen.getByRole("main");
    const footer = screen.getByRole("contentinfo");

    expect(header).toBeInTheDocument();
    expect(main).toBeInTheDocument();
    expect(footer).toBeInTheDocument();
  });
});