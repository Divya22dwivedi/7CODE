import { describe, it, expect, vi, beforeEach } from "vitest";
import { screen, fireEvent } from "@testing-library/react";
import Header from "../../../src/components/learningGround/landing/LandingHeader";
import { renderWithProviders } from "../../../src/test/testUtils"; 

/* ───────────────────────────── */
/* 🧪 MOCKS */

/* Disable framer-motion animations */
vi.mock("framer-motion", () => ({
  motion: {
    div: ({ children, ...props }) => <div {...props}>{children}</div>,
  },
}));

/* Stable Typewriter */
vi.mock("../src/components/learningGround/Typewriter", () => ({
  default: () => <span>7CodeArena</span>,
}));

/* Mock scroll behavior */
window.scrollTo = vi.fn();

/* Mock DOM section positions */
document.getElementById = vi.fn((id) => ({
  getBoundingClientRect: () => ({
    top: 100,
  }),
}));

/* ───────────────────────────── */

describe("Header (E2E - testid based)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  /* ───────────────────────────── */
  /* 🧪 1. FULL RENDER TEST */

  it("should render all header components correctly", () => {
    renderWithProviders(<Header />, {
      preloadedState: {
        auth: {
          user: null,
          loading: false,
        },
      },
    });

    // structure
    expect(screen.getByTestId("main-header")).toBeInTheDocument();
    expect(screen.getByTestId("logo-container")).toBeInTheDocument();
    expect(screen.getByTestId("main-nav")).toBeInTheDocument();

    // nav items
    expect(screen.getByTestId("nav-explore")).toBeInTheDocument();
    expect(screen.getByTestId("nav-battle")).toBeInTheDocument();
    expect(screen.getByTestId("nav-developer")).toBeInTheDocument();
    expect(screen.getByTestId("nav-mission")).toBeInTheDocument();

    // auth
    expect(screen.getByTestId("signin-link")).toBeInTheDocument();
  });

  /* ───────────────────────────── */
  /* 🧪 2. SCROLL NAVIGATION FLOW */

  it("should trigger smooth scroll when nav buttons are clicked", () => {
    renderWithProviders(<Header />, {
      preloadedState: {
        auth: {
          user: null,
          loading: false,
        },
      },
    });

    fireEvent.click(screen.getByTestId("nav-explore"));
    fireEvent.click(screen.getByTestId("nav-battle"));
    fireEvent.click(screen.getByTestId("nav-developer"));
    fireEvent.click(screen.getByTestId("nav-mission"));

    expect(document.getElementById).toHaveBeenCalledWith("explore");
    expect(document.getElementById).toHaveBeenCalledWith("battleArena");
    expect(document.getElementById).toHaveBeenCalledWith("developer");
    expect(document.getElementById).toHaveBeenCalledWith("mission");

    expect(window.scrollTo).toHaveBeenCalled();
  });

  /* ───────────────────────────── */
  /* 🧪 3. SIGN IN LINK */

  it("should render sign in link correctly", () => {
    renderWithProviders(<Header />, {
      preloadedState: {
        auth: {
          user: null,
          loading: false,
        },
      },
    });

    expect(screen.getByTestId("signin-link")).toBeInTheDocument();
  });

  /* ───────────────────────────── */
  /* 🧪 4. PREMIUM LINK EXISTS (no testid but stable check via href) */

  it("should render premium link", () => {
    renderWithProviders(<Header />, {
      preloadedState: {
        auth: {
          user: null,
          loading: false,
        },
      },
    });

    expect(screen.getByRole("link", { name: /premium/i })).toBeInTheDocument();
  });

  /* ───────────────────────────── */
  /* 🧪 5. STRUCTURE VALIDATION */

  it("should maintain correct header structure", () => {
    renderWithProviders(<Header />, {
      preloadedState: {
        auth: {
          user: null,
          loading: false,
        },
      },
    });

    expect(screen.getByTestId("main-header")).toBeInTheDocument();
    expect(screen.getByTestId("main-nav")).toBeInTheDocument();
  });
});