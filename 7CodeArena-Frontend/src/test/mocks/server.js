import { setupServer } from "msw/node";
import { handlers } from "./handlers";

// 👉 This sets up a request interception layer
export const server = setupServer(...handlers);
