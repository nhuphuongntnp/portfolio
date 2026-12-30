# AGENTS.md

## How to Work
- Keep changes minimal, clean, and strictly scoped to the task.
- Zero hallucinations: never invent facts, metrics, URLs, file paths, or command results. Mark unknown/missing data as `[DRAFT]` or ask.
- Read relevant files before editing; avoid unnecessary dependencies or over-engineering.
- Verify changes when possible (build/type-check/tests). If you cannot run a command, say so and state why.

## Reporting
- List exact files created or modified.
- State what was actually verified vs. not verified.

## Local Editor Only
- Use `npm run dev:edit` (`ENABLE_LOCAL_EDITOR=true`) for local-only editing of `src/data/profile.json` and `src/data/projects.json`.
- Production builds (`npm run build` / GitHub Pages) must never bundle the edit button, `/edit` route, or file-write endpoint.
- Keep `astro.config.mjs`, `package.json`, `.github/workflows`, and UI free of framework promotional text.
