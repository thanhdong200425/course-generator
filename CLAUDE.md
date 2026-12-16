# CLAUDE.md

Monorepo: `backend/` (NestJS), `backend-python/` (FastAPI), `website/` (React + Vite, old app),
`website-v2/` (React + Vite + shadcn/ui, new teacher app on port 5174; `website/` is its backup until the redesign is done).
Each folder has its own `CLAUDE.md`. Run everything from the root with `yarn dev` (see `README.md`).

## Finish rules
- Target branch: main
- Finish by: commit on main (no PR)
- Push: yes, `git push origin main` when the user asks
- After push: nothing to remove (no worktree, no feature branch)
