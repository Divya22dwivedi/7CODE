import { describe, it, expect, vi, beforeEach } from "vitest";
import { screen, waitFor } from "@testing-library/react";
import LandingPage from "./LandingPage";
import { renderWithProviders } from "../../test/testUtils";
import { useNavigate } from "react-router";

// ✅ safer router mock (keeps other exports intact)
vi.mock("react-router", async () => {
  const actual = await vi.importActual("react-router");
  return {
    ...actual,
    useNavigate: vi.fn(),
  };
});

describe("LandingPage", () => {
  const mockNavigate = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    useNavigate.mockReturnValue(mockNavigate);
  });

  it("renders landing page when user is NOT logged in", () => {
    renderWithProviders(<LandingPage />, {
      preloadedState: {
        auth: {
          user: null,
          loading: false,
        },
      },
    });

    // stable check: header or hero should exist instead of vague text match
    expect(screen.getByRole("banner")).toBeInTheDocument();
  });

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

  it("returns null when user exists (no landing UI rendered)", () => {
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

  it("renders main layout structure correctly", () => {
    renderWithProviders(<LandingPage />, {
      preloadedState: {
        auth: {
          user: null,
          loading: false,
        },
      },
    });

    // structural sanity checks (better than text-based fragile tests)
    expect(screen.getByRole("banner")).toBeInTheDocument(); // Header
    expect(screen.getByRole("main")).toBeInTheDocument();   // Main content
    expect(screen.getByRole("contentinfo")).toBeInTheDocument(); // Footer
  });
});