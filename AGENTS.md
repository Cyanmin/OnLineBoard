# AGENTS.md

## Scripts
- dev: `pnpm --filter apps/web dev` and `pnpm --filter apps/server dev`
- build: `pnpm build`
- test: `pnpm test`
- lint: `pnpm lint`
- typecheck: `pnpm typecheck`

## Stack
- Node 20.x / pnpm 9
- apps/web: Next.js
- apps/server: Node + Socket.IO (in-memory state; Redis is optional later)

## Ports
- web: 3000
- server: 4000 (CORS: http://localhost:3000)

## Policies
- Do **NOT** add any AWS keys/tokens here.
- Cloud runs: internet access is allowlist-only for npm/GitHub.
