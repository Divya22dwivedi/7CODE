import { screen, fireEvent, waitFor } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import Signup from "../Signup";
import { renderWithProviders } from "../../../test/testUtils";

/* ---------------- MOCK TURNSTILE ---------------- */

vi.mock("@marsidev/react-turnstile", () => ({
  Turnstile: ({ onSuccess }) => (
    <button
      data-testid="turnstile-mock"
      onClick={() => onSuccess("mock-token")}
    >
      Verify
    </button>
  ),
}));

describe("Signup Page", () => {
  it("renders all input fields", () => {
    renderWithProviders(<Signup />);

    expect(screen.getByPlaceholderText(/username/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/password/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/confirm password/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/e-mail address/i)).toBeInTheDocument();
  });

  it("sign up button is disabled initially", () => {
    renderWithProviders(<Signup />);

    const button = screen.getByRole("button", { name: /sign up/i });
    expect(button).toBeDisabled();
  });

  it("enables sign up button after Turnstile success", async () => {
    renderWithProviders(<Signup />);

    fireEvent.click(screen.getByTestId("turnstile-mock"));

    await waitFor(() => {
      expect(
        screen.getByRole("button", { name: /sign up/i })
      ).not.toBeDisabled();
    });
  });

  it("shows password strength bar when typing password", async () => {
    renderWithProviders(<Signup />);

    fireEvent.change(screen.getByPlaceholderText("Password"), {
      target: { value: "Strong@123" },
    });

    await waitFor(() => {
      expect(screen.getByText(/strong password/i)).toBeInTheDocument();
    });
  });

  it("submits form with valid inputs", async () => {
    renderWithProviders(<Signup />);

    fireEvent.change(screen.getByPlaceholderText("Username"), {
      target: { value: "valid_user" },
    });

    fireEvent.change(screen.getByPlaceholderText("Password"), {
      target: { value: "Strong@123" },
    });

    fireEvent.change(screen.getByPlaceholderText("Confirm Password"), {
      target: { value: "Strong@123" },
    });

    fireEvent.change(screen.getByPlaceholderText("E-mail address"), {
      target: { value: "test@example.com" },
    });

    fireEvent.click(screen.getByTestId("turnstile-mock"));
    fireEvent.click(screen.getByRole("button", { name: /sign up/i }));

    await waitFor(() => {
      expect(
        screen.getByRole("button", { name: /signing up/i })
      ).toBeInTheDocument();
    });
  });
});