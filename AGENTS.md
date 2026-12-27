# AGENTS.md

Vite + React 19 + TypeScript scaffold for HRIS frontend (`frontend_react`).
Sibling backend: `../backend_hris` (Laravel 13, Sail PHP 8.5, PostgreSQL 18, `APP_URL=http://localhost:8000`). Auth API (`/api/auth/login`, `/api/auth/me`, `/api/auth/logout`) using Laravel Sanctum + RBAC is already implemented.

## Commands

- `npm run dev` — Vite dev server
- `npm run build` — `tsc -b && vite build` (typecheck happens only here, not in lint)
- `npm run lint` — ESLint, no type-aware rules
- `npm run preview` — serve built `dist/`

Single test: no test runner installed; do not invent one.

## Folder Structure & Conventions

Follow this exact structure without renaming or reorganizing folders:

- `src/api/client.ts` — shared Axios instance (Bearer token & 401 handling)
- `src/features/<feature>/` — feature-based modules (`components/`, `<feature>.api.ts`, `<feature>.query.ts`, `<feature>.mutation.ts`, `<feature>.types.ts`)
- `src/layouts/` — layout shells (`DashboardLayout.tsx`, `ESSLayout.tsx`)
- `src/pages/<feature>/` — page views (e.g., `src/pages/auth/LoginView.tsx`)
- `src/routes/` — route definitions & protected route guards
- Always use `.tsx` for files containing JSX (`layouts`, `pages`, `components`).

## Toolchain Constraints

- `tsconfig.app.json`: `verbatimModuleSyntax` (use `import type`), `erasableSyntaxOnly` (no enums, no parameter properties), `noUnusedLocals`/`noUnusedParameters`, `allowImportingTsExtensions` (imports like `./App.tsx` are valid).
- React Compiler runs via `@rolldown/plugin-babel` + `babel-plugin-react-compiler` in `vite.config.ts`. Do not add `useMemo`/`useCallback` reflexively; write plain components.
- `vite.config.ts` uses Vite 8 / Rolldown with `@vitejs/devtools` (serve only).
- Installed deps to use rather than replace: `react-router` v8 (not `react-router-dom`), `@tanstack/react-query`, `@tanstack/react-table`, `zustand` (client/global UI state; server state stays in TanStack Query), Tailwind CSS v4 + shadcn/ui (radix-nova, `src/components/ui/`).

## Styling (Tailwind v4 + shadcn)

- `src/index.css` imports `tailwindcss`, `tw-animate-css`, `shadcn/tailwind.css`, holds DESIGN.md tokens, and maps them to shadcn semantic variables (`--background`, `--primary`, `--card`, `--border`, `--ring`, `--sidebar*`, status colors). Use Tailwind utilities (`bg-primary`, `text-muted-foreground`, `border-border`, `rounded-card`, `rounded-modal`, etc.), never raw hex in components.
- `components.json` (style `radix-nova`) already exists; do not re-run `shadcn init`. Add a shadcn component only when the task needs it: `npx shadcn add <name>`. `cn` comes from the `cn` package.
- Path alias `@/*` -> `src/*` is configured in `tsconfig.json`, `tsconfig.app.json`, and `vite.config.ts`.
- Light theme only (DESIGN.md); no `.dark` toggle unless explicitly requested.

## Repo Skills & Design Source

- `.agents/skills/antislop`, `.agents/skills/frontend-design` (tracked in `skills-lock.json`) — load before UI work.
- Inspect active frames via **Figcraft MCP** and `design.md` (when present) before building or changing UI.
- Match backend field names and types strictly to **Dedoc Scramble** (`api-docs.json` or `http://localhost:8000/docs/api`). Do not invent fields.
- `.gitignore` ignores `dist`, `node_modules`, `.env`-style `*.local`. Repo is not a git checkout.

## Strict Execution & Storage / SSD Rules

- **No looping / no trial-and-error thrashing:** Stop after **2 consecutive failed attempts** on the same error or build issue. Explain the exact error and root cause, then ask before trying another approach.
- **Minimize disk writes:** Prefer targeted, surgical edits to existing files over rewriting whole files or generating new ones.
- **No unnecessary commands:** Do not run `npm install`, delete/recreate `node_modules`, clear caches, or repeatedly run `npm run build` in a loop. Run `npm run build` / `npm run lint` only once after completing a planned set of edits.
- **No unrequested files:** Do not create extra docs, temp files, backup files, mock data files, or scratch scripts.

## Anti-Over-Creative Rules

- Implement **only** the requested vertical slice or task. Do not add unrequested features, abstractions, helper layers, or speculative future code.
- Reuse existing files, components, and installed dependencies before creating anything new.
- Keep styling, colors, spacing, and layout strictly aligned with Figcraft / `design.md`. Do not add extra visual flourishes, animations, or arbitrary palettes.
- Ask concisely before making any structural change, adding a dependency, or assuming an undocumented backend contract.
