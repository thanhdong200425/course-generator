# course-generator

Monorepo for the graduation project. Each folder is the default branch of an existing repository, with that repository's commit history preserved (authors, dates, and messages). Files were placed under these folders; the project code itself was not changed.

## website/

TypeScript frontend (React, Vite).

Source: [HG300404/Graduation-Project-Website](https://github.com/HG300404/Graduation-Project-Website) (`main`)

## website-v2/

New teacher web app (React, Vite, Tailwind v4, shadcn/ui), built in this repo. It replaces the teacher pages of `website/` step by step. Until then, `website/` still serves students and admins. See `website-v2/CLAUDE.md` and `website-v2/DESIGN.md`.

## backend/

TypeScript backend (NestJS).

Source: [thanhdong200425/Graduation-Project-Backend](https://github.com/thanhdong200425/Graduation-Project-Backend) (`master`)

## backend-python/

Python backend.

Source: [thanhdong200425/Gradutaion-Project-Backend-Python](https://github.com/thanhdong200425/Gradutaion-Project-Backend-Python) (`main`). The source repository name is spelled Gradutaion.

## Run locally

Needs: Docker, Node + Yarn 1, [uv](https://docs.astral.sh/uv/) (uv installs Python 3.13 by itself), Tesseract (`brew install tesseract`).

First time:

```bash
cp backend/.env.example backend/.env        # then fill GEMINI_API_KEY, JWT_SECRET, ...
cp website/.env.example website/.env
cp website-v2/.env.example website-v2/.env
yarn setup     # install all deps, start databases, run prisma migrate dev
```

Every day, from the repo root:

```bash
yarn dev       # start DBs + migrate dev, then Python (8000) + backend (3344) + website (5173) + website-v2 (5174)
```

- Teachers: open http://localhost:5174 (new app). Students and admins: http://localhost:5173 (old app).
- Press `Ctrl+C` once to stop all services.
- Logs share one terminal, with a prefix per service: `[py]`, `[api]`, `[web]`, `[web2]`.
- The backend must allow both origins. In the backend env file: `CORS_ORIGIN=http://localhost:5173,http://localhost:5174`.
- When all services answer, `[urls]` prints the addresses of Web, Backend, Python, Qdrant, Postgres and MongoDB (`scripts/print-urls.mjs`).
- `yarn dev` runs `prisma migrate dev`. If you changed `schema.prisma`, it asks for a migration name in the terminal.
- The databases keep running after `Ctrl+C`. Stop them with `yarn db:down`.

| Script | What it does |
|---|---|
| `yarn setup` | Install deps for root, `backend`, `website`, `website-v2`, `backend-python` (`uv sync`), start DBs, migrate |
| `yarn dev` | `db:up` + `db:migrate`, then all services together (`concurrently`) |
| `yarn dev:py` / `dev:api` / `dev:web` / `dev:web2` | Start one service only |
| `yarn db:up` / `db:down` | Start / stop Postgres, Qdrant, MongoDB (Docker project `course-generator`) |
| `yarn db:migrate` | `prisma generate` + `prisma migrate dev` |

- AI: Gemini only (chat + embeddings), through `GEMINI_API_KEY`. No local LLM.
- The Python service uses Tesseract for scanned PDFs. The Vietnamese model is in `backend-python/tessdata/`.
