# Contributing to FinFreedom

Thanks for your interest in improving FinFreedom! This project is a monorepo built
with npm workspaces, Next.js 15, Prisma, and an MCP server. Contributions of all
sizes are welcome — bug fixes, new features, docs, and tests.

## Getting started

```bash
git clone https://github.com/nugrahalabib/FinFreedom.git
cd FinFreedom
npm install
npm run db:generate
npm run db:push
npm run dev            # http://localhost:3000
```

Register a real account at `/register` — the app starts with **no demo data**.
For a throwaway local login, run `SEED_DEMO=true npm run db:seed`.

## Project layout

| Path | What lives here |
|------|-----------------|
| `apps/web` | Next.js 15 app: pages, API routes (`/api/v1/*`), domain services |
| `packages/database` | Prisma schema, client, seed |
| `packages/mcp-server` | MCP server (stdio + HTTP), tools/resources/prompts |
| `docs` | TDD, OpenAPI spec, MCP manifest, wireframes |
| `scripts` | API integration audit |

## Conventions

- **TypeScript everywhere**, strict mode. No `any` in application code — narrow `unknown`.
- **Immutable updates** — return new objects, avoid in-place mutation.
- **Small, focused files** (aim < 400 lines) organized by feature.
- **Validate at boundaries** with Zod before touching the database.
- **Be honest in the UI** — features that are not implemented are labelled as such
  (see `ROADMAP_FEATURES` in `apps/web/src/lib/constants.ts`). Do not fake data.

## Commit messages

Follow [Conventional Commits](https://www.conventionalcommits.org/):

```
feat: add envelope rollover to budget engine
fix: correct transfer balance direction on reconcile
docs: expand MCP setup guide for Cursor
```

Types: `feat`, `fix`, `refactor`, `docs`, `test`, `chore`, `perf`, `ci`.

## Before you open a PR

1. Run the API audit against a local server: `npm run test:api`
2. Run the linter: `npm run lint`
3. Keep the PR scoped to one logical change and describe the "why".

## Reporting bugs

Open an issue with steps to reproduce, expected vs actual behaviour, and your
environment (OS, Node version). Security issues: please email the maintainer
directly instead of filing a public issue.
