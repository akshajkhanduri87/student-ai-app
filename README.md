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
- Workspace MCP configuration for 21st.dev and Chrome DevTools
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

The workspace includes `.vscode/mcp.json`. VS Code prompts securely for a
21st.dev API key when that server first starts. Create a key at
[21st.dev API keys](https://21st.dev/settings/api-keys); do not put it in a
file or commit it. This prompt-based configuration is for VS Code's
editor-managed MCP client; Copilot harness sessions do not forward servers
that require `${input:...}` values. Chrome DevTools MCP exposes the basic
navigation, JavaScript-evaluation, and screenshot tools. It launches Chrome
with a temporary isolated profile and disables usage statistics, CrUX lookups,
and update checks. Install Google Chrome if it is not already available.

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
