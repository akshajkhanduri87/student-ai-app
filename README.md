# Student AI App

Private collaboration repository for an AI-powered student productivity and automation platform.

The initial Next.js application is in `web/`. Product features and the final
brand identity have not been started.

## Founding team

- Akshaj — product, business, and software development
- AC — web development and software development
- Soham — business, technical strategy, and software development

All three founders are full development collaborators. Each founder works from their own GitHub, VS Code, and Codex account and may clone the repository, create and push branches, open pull requests, and review teammates' contributions.

## Technology stack

- Next.js App Router, React, and TypeScript
- Tailwind CSS and ESLint
- Motion and Lucide React
- Impeccable and selected Vercel frontend skills
- Project MCP configuration for Codex and VS Code
- PostgreSQL on Neon (future)
- Clerk authentication (future)
- AI API integrations (future)
- Vercel deployment (future)

Do not install shadcn/ui. React Bits and Motion Primitives components are used
one at a time; no full component collection is installed.

## Repository overview

- `web/` - Next.js application
- `README.md` — project and collaboration overview
- `CONTRIBUTING.md` — complete founder onboarding and Git workflow
- `AGENTS.md` — shared instructions for Codex
- `DESIGN.md` - frontend design and review standards
- `.github/pull_request_template.md` — pull request checklist
- `.vscode/` — shared editor settings and extension recommendations

## Run the application

Install [Node.js](https://nodejs.org/) 20.9 or newer, then run:

```sh
cd web
npm ci
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Useful checks from `web/`:

```sh
npm run lint
npx tsc --noEmit
npm run build
```

See [CONTRIBUTING.md](CONTRIBUTING.md) for teammate setup and MCP notes, and
[DESIGN.md](DESIGN.md) for frontend review standards.

### MCP setup

Codex reads [`.codex/config.toml`](.codex/config.toml) in a trusted checkout.
Its pinned Chrome DevTools server runs with a temporary isolated profile and
exposes tools for local inspection, responsiveness, interactions, screenshots,
and performance tracing. The 21st.dev server reads each founder's API key
from `TWENTY_FIRST_API_KEY` in their Codex process environment.

VS Code's editor-managed MCP client has a separate configuration in
[`.vscode/mcp.json`](.vscode/mcp.json), which uses its secure key prompt.
See [CONTRIBUTING.md](CONTRIBUTING.md#codex-mcp-setup) for setup and verification.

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
