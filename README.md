# BMAD Method UI

Visual dashboard for the [BMAD methodology](https://github.com/bmad-method). Reads your local BMAD installation files and renders an interactive workflow map with a Kanban board for implementation tracking.

## Quick Start (npx)

Run from any project directory that has a `_bmad/` installation:

```bash
npx bmad-method-ui
```

This builds the standalone server (first run only), starts it on an available port (3000–3010), and opens your browser.

## Install Globally

```bash
npm install -g bmad-method-ui
```

Then run from any BMAD project:

```bash
cd /path/to/your/bmad-project
bmad-method-ui
```

## Local Development

### Prerequisites

- Node.js 22+
- A directory with a BMAD installation (`_bmad/` folder)

### Setup

```bash
# Clone the repo
git clone <repo-url>
cd BMADMethod-UI

# Install dependencies
npm install

# Start the dev server
npm run dev
```

Open http://localhost:3000. The dev server reads from the current working directory, so run it from inside a BMAD project or symlink `_bmad/` and `_bmad-output/` into the repo root.

### Build & Test Locally (as if installed via npm)

```bash
# Run tests
npm test

# Build the standalone server
npm run build

# Test the CLI locally (from a BMAD project directory)
node bin/cli.js

# Or link globally for testing
npm link
cd /path/to/your/bmad-project
bmad-method-ui
```

### Test the Kanban Board

The Kanban board appears on the **Implementation** tab when these files exist:

- `_bmad-output/planning-artifacts/epics.md` — stories are parsed from `### Story N.M: Title` headings
- `_bmad-output/implementation-artifacts/sprint-status.yaml` — (optional) maps story keys to statuses
- `_bmad-output/implementation-artifacts/*.md` — (optional) story files with `## Tasks / Subtasks` checkboxes

Use the **Board / Workflows** toggle to switch between the Kanban view and the document timeline view.

#### Kanban Features

- Drag stories between columns: **Backlog → Implement → Review → Done**
- Dropping a card copies the BMAD CLI command to your clipboard (e.g., `/bmad-bmm-dev-story --story 1.2`)
- Click the **tasks** button on a card to expand/collapse the task checklist from the story file
- Keyboard accessible: Space to pick up, Arrow keys to move, Enter to drop

## Project Structure

```
bin/cli.js              — CLI entry point (port detection, browser launch)
src/app/page.tsx        — Main dashboard page
src/app/api/data/       — API route (parses BMAD files, returns JSON)
src/lib/parser.ts       — File system parsers (workflows, epics, sprint status, tasks)
src/lib/pathUtils.ts    — Cross-platform path normalization
src/types/bmad.ts       — Shared TypeScript types
src/components/         — React components
tests/                  — Vitest test suite
```

## How It Works

1. The CLI (`bin/cli.js`) starts a Next.js standalone server and passes your working directory via `BMAD_CWD`
2. The API route (`/api/data`) reads `_bmad/` config, workflows, planning artifacts, epics, and sprint status
3. The dashboard renders phases as tabs, workflows as timeline cards, and implementation stories as a Kanban board
4. All data is read-only — no files are modified (Phase 1)

## Requirements

- Node.js >= 22.0.0
- A BMAD installation in the working directory (`_bmad/` folder)
