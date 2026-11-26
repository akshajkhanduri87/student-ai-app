# Shared Codex Instructions

## Scope

- This repository is for an AI-powered student productivity and automation platform.
- The initial web application uses Next.js App Router, React, strict TypeScript, Tailwind CSS, and ESLint.
- Do not add product features, configure external services, or deploy until explicitly requested.
- Do not install shadcn/ui unless the founders explicitly change that decision.

## Working rules

- Inspect the repository, `git status`, and relevant existing code before editing.
- Keep changes scoped to the request; do not edit unrelated files.
- Preserve all founders' work. Never overwrite, discard, force-push, or delete another contributor's changes.
- Work on a focused `feature/*`, `fix/*`, `docs/*`, or `chore/*` branch; keep `main` stable.
- Prefer small, reviewable commits and pull requests. Run applicable formatting, type, test, and build checks once those tools exist.
- Use strict, accessible, maintainable TypeScript and React patterns when product development begins.

## Security

- Never commit secrets, tokens, credentials, personal data, or `.env` files.
- Do not expose credentials in prompts, logs, fixtures, or screenshots.
- Confirm before publishing, deploying, changing repository access, or performing destructive actions.

## Frontend design

Read the repository-root [DESIGN.md](DESIGN.md) before frontend work. Follow
its reference, accessibility, visual-inspection, and Impeccable critique
requirements. The product's final brand identity has not been decided.
