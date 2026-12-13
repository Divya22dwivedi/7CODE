import { describe, it, expect, vi, beforeEach } from "vitest";
import { screen, waitFor } from "@testing-library/react";
import LandingPage from "./LandingPage";
import { renderWithProviders } from "../../test/testUtils";
import { useNavigate } from "react-router";

/* ───────────────────────────── */
/* 🧭 MOCK REACT ROUTER */

vi.mock("react-router", async () => {
  const actual = await vi.importActual("react-router");
  return {
    ...actual,
    useNavigate: vi.fn(),
  };
});

describe("LandingPage (Integration)", () => {
  const mockNavigate = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    useNavigate.mockReturnValue(mockNavigate);
  });

  /* ───────────────────────────── */
  /* 🧪 1. RENDER FULL LANDING PAGE */

  it("renders full landing page when user is NOT logged in", () => {
    renderWithProviders(<LandingPage />, {
      preloadedState: {
        auth: {
          user: null,
          loading: false,
        },
      },
    });

    expect(screen.getByRole("banner")).toBeInTheDocument(); // Header
    expect(screen.getByRole("main")).toBeInTheDocument();   // Main content
    expect(screen.getByRole("contentinfo")).toBeInTheDocument(); // Footer
  });

  /* ───────────────────────────── */
  /* 🧪 2. REDIRECT WHEN LOGGED IN */

  it("redirects to /explore7 when user is logged in", async () => {
    renderWithProviders(<LandingPage />, {
      preloadedState: {
        auth: {
          user: { id: 1, name: "Test User" },
          loading: false,
        },
      },
    });

    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith("/explore7", {
        replace: true,
      });
    });
  });

  /* ───────────────────────────── */
  /* 🧪 3. RETURNS NULL WHEN USER EXISTS */

  it("returns null UI when user exists", () => {
    const { container } = renderWithProviders(<LandingPage />, {
      preloadedState: {
        auth: {
          user: { id: 1 },
          loading: false,
        },
      },
    });

    expect(container.firstChild).toBeNull();
  });

  /* ───────────────────────────── */
  /* 🧪 4. NO REDIRECT WHEN USER IS NULL */

  it("does NOT navigate when user is null", async () => {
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
  /* 🧪 5. STRUCTURE VALIDATION */

  it("has correct page structure (header, main, footer)", () => {
    renderWithProviders(<LandingPage />, {
      preloadedState: {
        auth: {
          user: null,
          loading: false,
        },
      },
    });

    expect(screen.getByRole("banner")).toBeInTheDocument();
    expect(screen.getByRole("main")).toBeInTheDocument();
    expect(screen.getByRole("contentinfo")).toBeInTheDocument();
  });
});