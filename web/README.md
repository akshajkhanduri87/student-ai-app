# Web application

This is the initial Next.js App Router application. Product features and final
branding have not been started. Follow the repository-root
[design standards](../DESIGN.md) before making frontend changes.

## Prerequisites

Use Node.js 20.9 or newer and npm.

## Development

From this directory:

```sh
npm ci
npm run dev
```

Open http://localhost:3000. The starter route is `src/app/page.tsx`.

## Validation

```sh
npm run lint
npx tsc --noEmit
npm run build
```

See the repository-root [contributor setup](../CONTRIBUTING.md) for shared MCP
setup, third-party toolkit notes, and team workflow.
