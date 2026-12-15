# course-generator

Monorepo for the graduation project. Each folder is the default branch of an existing repository, with that repository's commit history preserved (authors, dates, and messages). Files were placed under these folders; the project code itself was not changed.

## website/

TypeScript frontend (React, Vite).

Source: [HG300404/Graduation-Project-Website](https://github.com/HG300404/Graduation-Project-Website) (`main`)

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
yarn setup     # install all deps, start databases, run prisma migrate dev
```

Every day, from the repo root:

```bash
yarn dev       # start DBs + migrate dev, then Python (8000) + backend (3344) + website (5173)
```

- Open http://localhost:5173. Press `Ctrl+C` once to stop all 3 services.
- Logs share one terminal, with a prefix per service: `[py]`, `[api]`, `[web]`.
- When all services answer, `[urls]` prints the addresses of Web, Backend, Python, Qdrant, Postgres and MongoDB (`scripts/print-urls.mjs`).
- `yarn dev` runs `prisma migrate dev`. If you changed `schema.prisma`, it asks for a migration name in the terminal.
- The databases keep running after `Ctrl+C`. Stop them with `yarn db:down`.

| Script | What it does |
|---|---|
| `yarn setup` | Install deps for root, `backend`, `website`, `backend-python` (`uv sync`), start DBs, migrate |
| `yarn dev` | `db:up` + `db:migrate`, then the 3 services together (`concurrently`) |
| `yarn dev:py` / `dev:api` / `dev:web` | Start one service only |
| `yarn db:up` / `db:down` | Start / stop Postgres, Qdrant, MongoDB (Docker project `course-generator`) |
| `yarn db:migrate` | `prisma generate` + `prisma migrate dev` |

- AI: Gemini only (chat + embeddings), through `GEMINI_API_KEY`. No local LLM.
- The Python service uses Tesseract for scanned PDFs. The Vietnamese model is in `backend-python/tessdata/`.
