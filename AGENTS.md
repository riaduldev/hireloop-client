# AGENTS.md - hireloop-client

This is a Next.js 16 app (app router) with better-auth, Tailwind CSS v4, and shadcn/ui.

## Quick commands

| Command | Description |
|---------|-------------|
| `npm run dev` | Start dev server at http://localhost:3000 |
| `npm run build` | Build for production |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint |
| `npm run format` | Format with Prettier (`**/*.{ts,tsx}`) |
| `npm run typecheck` | Run TypeScript check (`tsc --noEmit`) |
| `npm run build` | Build for production |

## Project structure

- `app/` — Next.js app router pages and API routes
- `components/` — React components (ui/, navbar, theme-provider, etc.)
- `lib/` — Utilities: `auth-client.ts`, `auth.ts`, `utils.ts`, `api/company.ts`, `api/jobs.ts`, `api/users.ts`
- `types/` — TypeScript type definitions including `company.ts`
- `.env` — Required vars: `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `MONGO_DB_URI`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `NEXT_PUBLIC_BETTER_AUTH_URL`, `NEXT_PUBLIC_API_BASE_URL`, `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`, `NEXT_PUBLIC_IMGBB_API_KEY`

## Key conventions

- **Auth**: `authClient` from `lib/auth-client` provides `signIn`, `signUp`, `useSession`, `signOut`. better-auth with MongoDB adapter + Google OAuth. Protected routes check `session?.user`.
- **Tailwind CSS v4**: `@import "tailwindcss"` in `app/globals.css`. No legacy `tailwind.config.js` — config lives in `package.json` devDependencies.
- **Theme**: `ThemeProvider` in `components/theme-provider` enables system theme with ⌘D / Ctrl+D hotkey to toggle.
- **cn()**: Merges Tailwind classes from the `cn` package. Always use for variant/size classes.
- **Fonts**: Geist/Manrope/Space_Mono loaded via `next/font/google` in `app/layout.tsx`.
- **Company profile**: `types/company.ts` defines `CompanyProfile` interface and `PublicCompanySummary` type. `lib/api/company.ts` provides `getCompanyProfile()` and `upsertCompanyProfile()` server actions.
- **Company auto-fill**: When opening "Post a Job" page, recruiter's company profile is fetched and `companyName`/`location` are pre-filled from profile data, with "Pre-filled from your Company Profile" badge linking to `/dashboard/recruiter/company`.
- **About the Company card**: In job details page (`app/browse-jobs/[id]/page.tsx`), company profile is fetched via `getCompanyProfile(job.recruiterId ?? job.userId)` and rendered as a card with name, industry, size, headquarters, about description, website + social links, benefits pills, and "View Company Profile" link.
- **Public company page**: At `/companies/[recruiterId]`, renders header card, about/benefits section, and open positions list with title/badge/location/remote/salary/date + "Apply / View Job" action.
- **Settings page**: `app/dashboard/recruiter/settings/page.tsx` displays email (read-only), editable name (PATCH via `/users/:id`), language select (English/Bengali, persisted to localStorage).

## Workflow

1. `npm run typecheck` → `npm run lint` → `npm run build` (fix errors in this order)
2. Add shadcn component: `npx shadcn@latest add <component>`
3. Run `npm run format` after edits
4. Verify auth flows with valid `.env`
5. Verify `npm run typecheck` and `npm run lint` pass with 0 errors before committing

## Responsive design

- The app uses **Tailwind CSS v4** with responsive breakpoints (`sm`, `lg`, `xl`).
- Most layout containers use `max-w-full` instead of fixed pixel widths, allowing
  Tailwind's responsive grid (`grid-cols-1 sm:grid-cols-2 lg:grid-cols-3`) to work
  naturally. Avoid fixed `max-w-[1200px]` / `max-w-[1320px]` unless paired with a
  specific narrow content width.
- The `min-h-screen` utility is preferred over `min-h-[calc(100vh-80px)]` for full-
  page heights, because viewport units can cause layout shifts on mobile when the
  address bar hides/shows.
- The `sm:px-6 lg:px-10 xl:px-12` padding pattern is used consistently for section
  inner spacing.
- The `Sidebar` component from `components/ui/sidebar` handles mobile/offcanvas
  automatically via the `useIsMobile` hook — no custom mobile sidebar logic is needed.

## Gotchas

- `better-auth` requires MongoDB — local dev needs `MONGO_DB_URI` in `.env`
- `NEXT_PUBLIC_BETTER_AUTH_URL` must match `BETTER_AUTH_URL` in `.env`
- Google OAuth requires `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` in `.env`
- Tailwind CSS v4 uses `@import` style — do not use legacy `tailwind.config.js` patterns
- Company profile auto-fill only works when recruiter has an existing profile; gracefully falls back to empty fields
- Job post limit: free recruiters can post max 10 jobs; upgrade to premium required after 10

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->