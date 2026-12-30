# AGENTS.md

## How to Work
- Keep changes minimal, clean, and strictly scoped to the task.
- Zero hallucinations: never invent facts, metrics, URLs, file paths, or command results. Mark unknown/missing data as `[DRAFT]` or ask.
- Read relevant files before editing; avoid unnecessary dependencies or over-engineering.
- Verify changes when possible (build/type-check/tests). If you cannot run a command, say so and state why.

## Reporting
- List exact files created or modified.
- State what was actually verified vs. not verified.