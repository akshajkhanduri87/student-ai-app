# Contributing

Akshaj, AC, and Soham participate as equal development collaborators. Use your own GitHub, VS Code, and Codex accounts; never share credentials or access tokens.

## One-time setup for every founder

1. Install [Git](https://git-scm.com/downloads) and [Visual Studio Code](https://code.visualstudio.com/).
2. Accept the private repository invitation sent by the repository owner.
3. Sign in to GitHub in VS Code. Install the recommended **GitHub Pull Requests and Issues** extension when prompted.
4. Install or enable the official **Codex** extension, open the Codex sidebar, and sign in with your own account.
5. Set your own Git commit identity:

   ```sh
   git config --global user.name "Your Name"
   git config --global user.email "your-verified-github-email@example.com"
   ```

   Use an email attached to your GitHub account, or your GitHub-provided no-reply email.

## Clone and open the repository

After accepting the invitation, copy the repository URL from GitHub and run:

```sh
git clone https://github.com/OWNER/student-ai-app.git
cd student-ai-app
code .
```

If the `code` command is unavailable on macOS, open VS Code, run **Shell Command: Install 'code' command in PATH** from the Command Palette, or use **File > Open Folder**.

## Run the application and frontend checks

Install Node.js 20.9 or newer. From the repository root:

```sh
cd web
npm ci
npm run dev
```

Open http://localhost:3000. Run the checks from `web/`:

```sh
npm run lint
npx tsc --noEmit
npm run build
```

Frontend work must follow the repository-root [DESIGN.md](DESIGN.md). The
Impeccable and selected Vercel skills are project-local, so they are available
after opening this repository in a supported coding agent. Major UI work must
be visually inspected in a browser and receive an Impeccable critique before
it is finalized.

### MCP servers

VS Code reads the shared workspace config in `.vscode/mcp.json`. On first use,
create a 21st.dev API key at
[21st.dev API keys](https://21st.dev/settings/api-keys) and enter it only in
VS Code's secure password prompt. Never add keys to the configuration file,
repository, or chat. This prompt-based setup is for VS Code's editor-managed
MCP client; Copilot harness sessions do not forward servers that require
`${input:...}` values.

Chrome DevTools MCP requires Google Chrome and Node.js/npm. Its config uses
`--slim` to expose only navigation, JavaScript evaluation, and screenshots.
It also uses `--isolated`, which creates a temporary browser profile, and
disables usage statistics, CrUX lookups, and update checks. Review and trust
the server startup prompt in VS Code before using it. Do not use the isolated
browser for accounts or data that you need persisted.

React Bits and Motion Primitives components are added only when needed. For
React Bits, choose a component's TypeScript flavor in its official Code tab and
copy only that component's source; do not use its shadcn CLI installation
path. For Motion Primitives, copy only the selected component source from its
official docs. Both may list extra dependencies, so review and install only
those required by the chosen component. The project's existing Motion and
Tailwind dependencies cover their shared foundation.

React Bits is MIT with a Commons Clause restriction: it can be included in an
application, but its components cannot be sold, sublicensed, or redistributed
on their own. Motion Primitives identifies its repository as MIT licensed.
21st.dev component-code retrieval has a daily free quota; check account usage
before repeated retrievals. Do not use hosted generation without a deliberate
decision about its separate account access and credit use.

## Start every piece of work safely

Do not work directly on `main`.

```sh
git switch main
git pull --ff-only origin main
git switch -c feature/short-description
```

Use clear branch prefixes:

- `feature/` for new functionality
- `fix/` for bug fixes
- `docs/` for documentation
- `chore/` for maintenance

Keep a branch focused on one change. Before editing, check `git status` and inspect the existing files so you do not overwrite another founder's work.

## Commit and push

Review changes before committing:

```sh
git status
git diff
git add path/to/intended-file
git commit -m "Describe the change clearly"
git push -u origin feature/short-description
```

Prefer adding specific files instead of `git add .`. Never commit `.env` files, credentials, generated dependencies, or unrelated changes. Never force-push a shared branch.

## Open and review pull requests

1. Open the branch on GitHub or use the GitHub Pull Requests view in VS Code.
2. Create a pull request into `main` and complete the template.
3. Request review from at least one other founder.
4. The reviewer should read the changed files, run applicable checks, and leave an approval or specific requested changes.
5. The author addresses feedback and pushes follow-up commits to the same branch.
6. Merge only after approval and passing checks. Delete the remote feature branch after merging.

All three founders may author and review pull requests. The pull request author should not be the only approver of their own change.

## Keep your clone synchronized

After a pull request is merged:

```sh
git switch main
git pull --ff-only origin main
git branch -d feature/short-description
git fetch --prune origin
```

To update a feature branch with new work from `main`:

```sh
git fetch origin
git merge origin/main
```

Resolve any conflicts locally, test the combined result, commit the resolution, and push normally.

## Resolve a basic merge conflict

1. Run `git status` to list conflicted files.
2. Open each file and deliberately choose or combine the sections between `<<<<<<<`, `=======`, and `>>>>>>>` markers.
3. Remove every conflict marker and verify the resulting file.
4. Stage only the resolved files with `git add <file>`.
5. Complete the merge with `git commit`, then run applicable checks and push.

If you are unsure which behavior should survive, stop and ask the other author. Do not discard their work to make the conflict disappear.

## Using Codex independently

Each founder signs into the Codex extension with their own account. Open the cloned repository as the workspace so Codex can follow `AGENTS.md`. Ask Codex to inspect existing work and `git status` before making changes, and review its diff before committing.

The official Codex IDE workflow is to install or enable Codex, open the Codex sidebar, sign in, and work with the project context already open in the editor.

## Optional real-time collaboration

For pair programming, the team may install Microsoft's **Live Share** extension. The host starts a Live Share session and sends its session link directly to the intended teammate. Only invite trusted participants, review shared-terminal permissions, and end the session when finished. Live Share complements Git branches and pull requests; it does not replace them.
