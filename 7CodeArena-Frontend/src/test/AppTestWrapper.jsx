import { Provider } from "react-redux";
import { MemoryRouter } from "react-router";
import { GameProvider } from "../context/GameContext";
import { configureStore } from "@reduxjs/toolkit";
import authReducer from "../authSlice";

function createTestStore(preloadedState = {}) {
  return configureStore({
    reducer: {
      auth: authReducer,
    },
    preloadedState,
  });
}

export function AppTestWrapper({
  children,
  preloadedState = {},
  route = "/",
  store = createTestStore(preloadedState),
}) {
  return (
    <Provider store={store}>
      <MemoryRouter initialEntries={[route]}>
        <GameProvider>{children}</GameProvider>
      </MemoryRouter>
    </Provider>
  );
}