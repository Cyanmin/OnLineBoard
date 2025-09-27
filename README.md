# OnLineBoard

A minimal Turborepo workspace for a collaborative whiteboard prototype. The front end is a Next.js app, the back end is a Socket.IO server with in-memory state, and shared TypeScript contracts live in `packages/shared`.

## Prerequisites

- Node.js 20.x (LTS)
- pnpm 9.x

## Installation

```bash
pnpm install
```

## Environment

Copy `.env.example` to `.env` and adjust as needed.

- `PORT` controls the Socket.IO server port (default `4000`).
- `CORS_ORIGIN` is the allowed origin for socket connections (default `http://localhost:3000`).
- `NEXT_PUBLIC_SERVER_URL` is used by the Next.js client to connect to the socket server.

## Workspace Scripts

All commands are orchestrated by Turbo and fan out to the individual packages.

```bash
pnpm dev         # Start web (3000) and server (4000) in parallel
pnpm build       # Build all packages
pnpm lint        # Run ESLint
pnpm typecheck   # Type-check all projects
pnpm test        # Placeholder test script
```

## Project Structure

```
apps/
  web/      Next.js client (App Router)
  server/   Socket.IO server with in-memory room state
packages/
  shared/   Shared TypeScript types and constants
```

## Development Notes

- The Socket.IO server keeps board messages in memory; restart clears the board.
- CORS is configured to allow requests from `http://localhost:3000` by default.
- No secrets should be committed. `.env` files are ignored by Git.
- When targeting AWS App Runner, build the Docker image by running `pnpm build` first to emit compiled assets.
