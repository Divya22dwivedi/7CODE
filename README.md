# 7CODE (7CodeArena)

Full-stack codebase containing both backend and frontend applications:

- `7CodeArena-Backend/` — Express + MongoDB + Redis backend API (including 7Certify certification tracks, question management, PDF question parsing, test attempts, and certificate generation/verification).
- `7CodeArena-Frontend/` — React + Vite frontend application (including 7Certify portal, test runner, certificate viewer/verifier, and Certify Admin Panel).

## Local Setup Notes

1. Create a `.env` file inside `7CodeArena-Backend/` before running the backend server (`.env` files are excluded from version control).
2. Install dependencies and start each app from its directory (`7CodeArena-Backend` and `7CodeArena-Frontend`).
