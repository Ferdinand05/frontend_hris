# DESIGN.md — HRIS Frontend (Admin + ESS)

## 1. Brand & Design Identity
- **Product:** Single-Company HRIS (Admin Console + Employee Self-Service)
- **Visual Direction:** Clean, calm, operational, high-readability (light theme by default).
- **Density:**
  - **Admin (`/admin`):** Desktop-first, compact data density for tables, filters, and forms.
  - **ESS (`/ess`):** Mobile-first responsive, comfortable touch targets (min `44px` height) for clock-in, leave requests, and payslips.
- **Hard Constraint:** No unsolicited gradients, glassmorphism, decorative illustrations, or extra animations.

## 2. Color Tokens (in `src/index.css` `:root`, mapped to shadcn semantic variables)

shadcn tokens alias these values: `--background` = `--color-bg-app`, `--foreground` = `--color-text-primary`, `--card`/`--popover` = `--color-bg-surface`, `--primary` = `--color-brand-primary` (`--primary-foreground` = white), `--secondary`/`--muted` = `--color-bg-muted`, `--muted-foreground` = `--color-text-muted`, `--accent` = `--color-brand-primary-soft`, `--destructive` = `--color-danger`, `--border`, `--input` = `--color-border-strong`, `--ring` = `--color-brand-primary`, `--sidebar*`. Status colors are exposed as Tailwind utilities (`text-success`, `bg-success-soft`, `text-danger`, ...). Prefer utilities (`bg-primary`, `bg-card`, `text-foreground`, `text-muted-foreground`, `border-border`) over hex or arbitrary values.

### Brand & Accent
- `--color-brand-primary` -> `--primary`: `#1B4332` (Forest Green — primary buttons, active sidebar item, main brand identity)
- `--color-brand-primary-hover`: `#143326`
- `--color-brand-primary-soft` -> `--accent`: `#E9F0EC` (Subtle active background tint, selected rows)
- `--color-brand-accent`: `#D97706` (Amber — highlights, active indicators, key callouts)
- `--color-brand-accent-hover`: `#B45309`
- `--color-brand-accent-soft`: `#FEF3C7` (Amber badge/notice background)

### Warm Neutrals (Canvas, Surfaces & Text)
- `--color-bg-app` -> `--background`: `#F7F6F3` (Warm off-white canvas, reduces glare vs pure gray)
- `--color-bg-surface` -> `--card`: `#FFFFFF` (Cards, tables, modals, sidebar)
- `--color-bg-muted` -> `--secondary` / `--muted`: `#EFECE6` (Table headers, disabled inputs, subtle hover rows)
- `--border`: `#DFDBD2` (Warm hairline border)
- `--color-border-strong` -> `--input`: `#C7C1B5` (Input focus/secondary divider)
- `--color-text-primary` -> `--foreground`: `#1F2421` (Deep warm charcoal-green for body & headings)
- `--color-text-secondary`: `#52524C` (Secondary labels, table metadata)
- `--color-text-muted` -> `--muted-foreground`: `#78756C` (Placeholders, helper text, muted icons)

### Semantic Status Colors
- **Success (Present / Approved / Paid):** `--color-success` text `#166534`, `--color-success-soft` bg `#DCFCE7`
- **Warning (Late / Pending):** `--color-warning` text `#92400E`, `--color-warning-soft` bg `#FEF3C7`
- **Danger (Absent / Rejected / Error):** `--color-danger` text `#991B1B`, `--color-danger-soft` bg `#FEE2E2`
- **Info (Leave / Processing):** `--color-info` text `#1E40AF`, `--color-info-soft` bg `#DBEAFE`

## 2b. Tailwind v4 + shadcn/ui Stack
- Styling uses **Tailwind CSS v4** (`@tailwindcss/vite`) and **shadcn/ui** (style `radix-nova`, Radix primitives) in `src/components/ui/`. `cn()` helper comes from the `cn` package. Config: `components.json`.
- `src/index.css`: `@import "tailwindcss"; @import "tw-animate-css"; @import "shadcn/tailwind.css";`, `@custom-variant dark`, `:root` tokens above, `@theme inline` mapping to utilities, `@layer base` applying `border-border` and `bg-background text-foreground font-sans`.
- Radius utilities: `rounded-md` (6px inputs/buttons via `--radius`), `rounded-card` (8px cards/tables), `rounded-modal` (12px), `rounded-full` (badges/pills).
- Only add shadcn components when a task needs them: `npx shadcn add <name>`; do not bulk-import the catalog. Restyle generated components to DESIGN.md tokens (e.g. button height 38px Admin / 44px ESS, not default `h-8`).
- Do not use the shadcn default neutral theme, gradients, or `.dark` mode unless explicitly requested. State management: `zustand` for client/global UI state, TanStack Query for server state.

## 3. Typography
- **Font Family:** `Inter, system-ui, -apple-system, sans-serif` (or specify exact font from Figcraft)
- **Numbers / Tabular Data:** Use `font-variant-numeric: tabular-nums;` for salaries, attendance times, and table numbers.
- **Scale:**
  - Page Title (`h1`): `24px` (`1.5rem`), weight `600`, line-height `1.3`
  - Section Title (`h2`): `18px` (`1.125rem`), weight `600`, line-height `1.35`
  - Card Title (`h3`): `15px` (`0.9375rem`), weight `600`, line-height `1.4`
  - Body / Table Cell: `14px` (`0.875rem`), weight `400`, line-height `1.5`
  - Label / Helper / Badge: `12px` (`0.75rem`), weight `500`, line-height `1.4`

## 4. Spacing, Radius & Elevation
- **Spacing Unit:** `4px` base scale (`4, 8, 12, 16, 20, 24, 32, 48px`)
- **Border Radius:**
  - Inputs & Buttons: `6px`
  - Cards & Tables: `8px`
  - Badges / Pills: `9999px`
  - Modals: `12px`
- **Elevation:** Prefer `1px solid var(--color-border)` over heavy shadows.
  - Subtle card shadow: `0 1px 2px rgba(15, 23, 42, 0.05)`
  - Modal / Dropdown shadow: `0 10px 25px rgba(15, 23, 42, 0.12)`

## 5. Layout Dimensions
- **Admin (`DashboardLayout.tsx`):**
  - Sidebar width: `240px` (fixed on desktop)
  - Topbar height: `56px`
  - Main content padding: `24px`, max-width `1440px`
- **ESS (`ESSLayout.tsx`):**
  - Mobile-first container: `max-width: 480px` centered on desktop (or full-width fluid up to `768px`)
  - Bottom nav height: `64px` (with safe-area padding)
  - Page padding: `16px`

## 6. Component Rules
- **Buttons:** Clear variants (`primary`, `secondary`, `danger`, `ghost`), height `38px` (Admin) / `44px` (ESS), disabled state opacity `0.6`.
- **Inputs & Forms:** Always show explicit `<label>`, validation error message directly under the field (`422` backend errors), and focus ring using `--color-brand-primary`.
- **Tables (TanStack Table):** Compact padding (`10px 12px`), sticky header, crisp bottom border per row, right-align numbers/currency.
- **Empty / Loading / Error States:** Every data view must render a clean loading skeleton/text, an actionable empty state, and a concise error banner.

## 7. Do Not
- Do not hardcode random hex colors in components; always reference CSS variables from `src/index.css`.
- Do not mix Admin dense tables into ESS mobile screens (use stacked summary cards on ESS).
- Do not invent new UI elements not present in the Figcraft frame.

## 8. Skill Alignment (`frontend-design` & `antislop`)

Before creating or editing any UI component, page, or stylesheet, load and follow:
- `.agents/skills/frontend-design`
- `.agents/skills/antislop`

### Anti-Slop Checklist (Operational HRIS)
- **No generic SaaS clichés:** Avoid purple/blue hero gradients, glowing borders, glassmorphism, floating orbs, or decorative illustrations.
- **Purposeful hierarchy:** Rely on spacing, typography weight, `1px solid var(--color-border)`, and semantic status badges—not heavy shadows or colorful card borders.
- **Crisp typography & alignment:** Enforce `font-variant-numeric: tabular-nums` on all salaries, durations, timestamps, and numeric table columns. Keep labels, inputs, and buttons consistently aligned.
- **Motion discipline:** No unnecessary hover bounces, page transitions, or animated skeletons unless explicitly requested.
- **Real data shape only:** Render realistic HRIS states matching the backend contract (`api-docs.json`), including proper `loading`, `empty`, `error`, and `422` validation states—never placeholder marketing copy or dummy widgets.
- **Respect mode separation:** Keep Admin (`/admin`) compact and scannable for desktop tables/forms; keep ESS (`/ess`) calm, uncluttered, and thumb-friendly (`min-height: 44px` touch targets) for mobile use.
