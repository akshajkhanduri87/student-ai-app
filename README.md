# Student AI App

Private collaboration repository for an AI-powered student productivity and automation platform.

This repository currently contains development infrastructure and team documentation only. Product development has not started.

## Founding team

- Akshaj — product, business, and software development
- AC — web development and software development
- Soham — business, technical strategy, and software development

All three founders are full development collaborators. Each founder works from their own GitHub, VS Code, and Codex account and may clone the repository, create and push branches, open pull requests, and review teammates' contributions.

## Planned technology stack

- Next.js with the App Router
- React
- TypeScript in strict mode
- Tailwind CSS
- shadcn/ui
- PostgreSQL on Neon (future)
- Clerk authentication (future)
- AI API integrations (future)
- Vercel deployment (future)

These are planning decisions, not installed dependencies. Do not initialize the application until the team explicitly starts product development.

## Repository overview

- `README.md` — project and collaboration overview
- `CONTRIBUTING.md` — complete founder onboarding and Git workflow
- `AGENTS.md` — shared instructions for Codex
- `.github/pull_request_template.md` — pull request checklist
- `.vscode/` — shared editor settings and extension recommendations

## Collaboration quick start

1. Accept the private GitHub repository invitation.
2. Clone the repository and open the folder in VS Code.
3. Sign in to GitHub and Codex using your own accounts.
4. Pull `main`, then create a branch such as `feature/short-description`.
5. Commit and push only your intended changes.
6. Open a pull request and request review from another founder.
7. Merge only after review, then update your local `main`.

See [CONTRIBUTING.md](CONTRIBUTING.md) for exact commands and troubleshooting.

## Security

Never commit passwords, tokens, API keys, credentials, or `.env` files. Store local secrets in ignored environment files and provide only safe placeholders in `.env.example` when development begins.
