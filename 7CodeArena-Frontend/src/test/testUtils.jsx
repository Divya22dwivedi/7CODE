import { render } from "@testing-library/react";
import { screen, fireEvent } from "@testing-library/react";
import { AppTestWrapper } from "./AppTestWrapper";

/* ───────────────────────────── */
/* 🧪 CLEAN RENDER */
export function renderWithProviders(ui, options = {}) {
  return render(ui, {
    wrapper: ({ children }) => (
      <AppTestWrapper {...options}>{children}</AppTestWrapper>
    ),
  });
}

export { screen, fireEvent };