# CLAUDE.md — website-v2

New teacher web app (React 19 + Vite + Tailwind v4 + shadcn/ui). It replaces the teacher pages of `../website/`.
`../website/` stays as the backup and still serves students and admins until Phase 5.
Plan: `~/.claude/plans/rosy-conjuring-rain-of-e5061a6e-e9e0-4f1c-b84e-f2587fe551a0.md`.

## Commands

```bash
yarn            # install
yarn dev        # Vite dev server (root `yarn dev` runs it on port 5174)
yarn build      # tsc -b && vite build
yarn lint       # ESLint
yarn i18n:check # vi and en must have the same keys
```

No test runner. Check with build, lint, i18n:check, and the app in the browser (light and dark).

## Design

- Read `DESIGN.md` before you change UI. Tokens are in `src/index.css`.
- No raw hex colors in components. Use tokens (`bg-primary`, `text-muted-foreground`, …).

## Component priority

1. **shadcn first**: `src/components/ui/*`. Add a missing one with `npx shadcn@latest add <name>`.
   - After each add, check the imports: the CLI may write `import { cn } from "cn"`. Change it to `@/lib/utils`.
   - The CLI also writes `lucide-react` icon imports. Change them to `@/components/icons` (lint fails otherwise).
   - The ui files are edited for style B (pill buttons, edges, spring press). Keep those edits when you update a file.
   - Checked state: our radix version sets `data-state="checked"`, not `data-checked`. Use `data-[state=checked]:` (switch, radio-group, checkbox were fixed on 2026-12-17).
2. **Shared app components**: `src/components/common/*` (`StatusBadge`, `FormField`, `PasswordInput`, `BrandMark`, `Celebrate`).
3. **New component**: put it in `components/common/` (shared) or `pages/<Page>/components/` (one page only).

## Structure

- A page is `src/pages/<Page>/index.tsx`. It holds only page code. Its parts go in `pages/<Page>/components/`.
- Pages are lazy routes in `src/App.tsx`. Teacher pages sit inside `<RequireTeacher><AppShell/></RequireTeacher>`.
- All teacher pages are rebuilt (Phase 4 done on 2026-12-17). `pages/ComingSoon` stays for future placeholders.
- Layout: `components/layout/` (`AppShell`, `AppSidebar`, `Topbar`, `UserMenu`, `ThemeMenu`, `LanguageMenu`). Nav items: `components/layout/nav-items.ts`.
- Theme: `components/theme/` (own provider, localStorage key `tm-theme`, class on `<html>`).
- Reduce motion: `MotionPreferenceProvider` (localStorage `tm-reduce-motion`, class `reduce-motion` on `<html>`). Read it with `useMotionPreference()`, never motion's `useReducedMotion()`.
- Icons: Hugeicons Stroke Rounded (free), stroke 1.5, imported only from `@/components/icons` (it keeps the old lucide names). New icon: add one line there. Options page: `docs/redesign/icon-options.html`.
- Library pages (exams, slide decks): shared parts in `components/library/` (grid/list toggle saved in localStorage `tm-library-view`, search, tile, empty state).
- Saved-result guards: `lib/saved-exams.ts` (`tm-saved-exam:<jobId>`) and `lib/slide-draft.ts` (`tm-saved-slide-deck:<jobId>`). A job that was saved in this browser opens the saved item instead of Review.
- Motion presets: `src/lib/motion.ts`. Chosen motion patterns per page: `DESIGN.md` → Motion.

## Code copied from the old app

- `api/`, `services/`, `types/`, `i18n/`, `configs/`, `helpers/`, `constants/`, `utils/` come from `../website/src`.
- Both apps call the same backend. When an API changes, update **both** `services/` folders.
- Changes from the copy:
  - `utils/auth.utils.ts`: `TEACHER_HOME_PATH` and `studentAppLoginUrl()` replace `getHomePathForRole()`.
  - `configs/index.ts`: `studentAppUrl` (`VITE_STUDENT_APP_URL`).
  - `services/admin-*.service.ts` are not copied (admin pages are not in this app).
  - The exam share link uses `configs.studentAppUrl` (ShareExamDialog), not `window.location.origin` or the backend `publicLink` (the backend hard-codes `localhost:5173` there).

## Auth

- Same storage keys as the old app: `auth_token`, `graduation_current_user` (localStorage is per origin, so sessions are not shared).
- Students who sign in here go to the old app (`studentAppLoginUrl()`).
- Google sign-in returns to the backend `FRONTEND_URL` (one value). To test Google on v2, set it to `http://localhost:5174`.
- The backend must allow this origin: `CORS_ORIGIN=http://localhost:5173,http://localhost:5174`.

## i18n

- Every visible string goes through `t()`. Add the key to **both** `src/i18n/locales/en.json` and `vi.json`, then run `yarn i18n:check`.
