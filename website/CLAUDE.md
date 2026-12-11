# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
yarn          # Install dependencies
yarn dev      # Start Vite dev server
yarn build    # tsc -b && vite build
yarn lint     # ESLint (flat config)
yarn preview  # Preview production build
```

No test runner is configured.

## Architecture

React 19 + TypeScript SPA — AI-powered exam generation platform for educators. Built with Vite, Tailwind CSS v4, and HeroUI component library.

### Core User Flow (Exam Wizard)

Three-phase wizard that is the primary feature:

1. `/create-exam` — Configure subject, chapter, question count, difficulty distribution
2. `/generating` — AI generates questions via backend (`POST /generate-questions`), polls job status
3. `/review` → `/results` — Review/edit questions, save exam, export to PDF/DOCX

### State Management

- **React Query (TanStack Query v5):** All server state. Hooks live in `src/services/exam.service.ts` and `src/services/auth.service.ts`. Defaults: `retry: 1`, `refetchOnWindowFocus: false`.
- **React Context:** Only `SettingsContext` for sidebar/settings panel visibility.
- **LocalStorage:** JWT token (`auth_token`) and current user (`graduation_current_user`) via `src/utils/storage.utils.ts`.

No Redux, Zustand, or Jotai.

### API Layer

- **Axios instance** at `src/api/axios.instance.ts` — request interceptor injects Bearer token; response interceptor unwraps `response.data`, handles 401 (clears storage → redirect `/login`).
- **Endpoints** centralized in `src/api/endpoints.ts`.
- **Base URL** from `VITE_API_URL` env var (default: `http://localhost:3344`, the NestJS backend; it has no `/api` prefix).

### Path Alias

`@/*` resolves to `src/*` (configured in both `vite.config.ts` and `tsconfig.app.json`).

### Key TypeScript Types

- Domain models: `src/types/models/` — `User`, `Exam`, `Question`, `ExamListItem`
- Request/response shapes: `src/types/dtos/` — `AuthResponseDTO`, `GenerateQuestionsRequestBody`, `SaveCompleteExamPayload`
- Exam status values: `'draft' | 'generating' | 'ready' | 'failed'`

### Styling

Tailwind CSS v4 via `@tailwindcss/vite`. Custom CSS variables defined in `src/index.css`:

- `--color-primary: #0056D2`, `--color-success: #28A745`, `--color-error: #DC3545`
- Font: "Be Vietnam Pro" (Vietnamese localization)

HeroUI React v3 for UI components. Framer Motion for animations. `clsx` + `tailwind-merge` for className composition.

### Component priority

1. **HeroUI first** — Use `@heroui/react` primitives (`Button`, `Input`, `Card`, `Modal`, `Chip`, `Select`, etc.) before building custom markup.
2. **Existing shared components** — Check `src/components/` and `src/components/common/` before creating new UI (`InputField`, `SelectField`, `DifficultyChip`, `StatusChip`, etc.).
3. **New shared components** — If HeroUI + existing pieces are not enough, add a small reusable component under `src/components/common/` (or a feature folder) and use it from pages instead of duplicating markup.

### Environment Variables

```
VITE_API_URL           # Backend base URL (default: http://localhost:3344)
VITE_APP_NAME          # App display name
VITE_GOOGLE_AUTH_URL   # Google OAuth redirect URL
```

### Notable Patterns

- **Page structure:** Each page is a folder under `src/pages/` with an `index.tsx`.
- **Data mappers:** `src/utils/generatedQuestionsMapper.ts` converts API response → `Exam` domain object.
- **Export utilities:** `src/utils/exportUtils.ts` handles PDF (jspdf + html2canvas) and DOCX (docx library) generation.
- **Form validation:** `react-hook-form` + `zod` schemas.
- **Drag & drop:** `@dnd-kit/sortable` used in question review UI.
- `src/routes/index.tsx` is a legacy file — routing is defined in `src/App.tsx`.

### Components distribution

- Please ensure a screen just contains screen code only, separate components into /components folder
