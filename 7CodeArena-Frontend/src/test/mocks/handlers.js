import { http, HttpResponse } from "msw";

export const handlers = [
  // Example: login API
  http.post("/api/auth/login", async () => {
    return HttpResponse.json({
      user: { id: 1, name: "Test User" },
      token: "fake-token",
    });
  }),

  // Example: fetch data
  http.get("/api/user", async () => {
    return HttpResponse.json({
      id: 1,
      name: "Test User",
    });
  }),
];
