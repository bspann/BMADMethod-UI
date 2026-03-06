# Testing BMADMethod-UI with a Demo Project

## Prerequisites

- **Node.js 22+** and **npm 9+**

## Step 1: Install BMAD-Method in a Test Project

```bash
mkdir my-demo-project
cd my-demo-project
npx bmad-method
```

Follow the prompts to complete setup. This creates the `_bmad/` directory with workflows, agents, config, and planning artifact output folders.

## Step 2: Run BMADMethod-UI

From inside your demo project directory (where `_bmad/` lives):

```bash
npx bmad-method-ui
```

This will:

1. Start the Next.js standalone server
2. Auto-detect an available port (3000-3010)
3. Open your browser to the dashboard

## What You Should See

- **Hero section** with "Explore the Methodology" button
- **Phase tabs** (Analysis, Planning, Solutioning, Implementation)
- **Workflow cards** for each workflow in `_bmad/bmm/workflows/`
- **Progress indicators** on workflows with matching active documents
- **Theme toggle** (top-right) to switch light/dark mode
- **Document sections** — completed workflows display their output as expandable, nested sections with rendered markdown

## Using the Dashboard

### Copy Commands to Clipboard

Each workflow card shows the CLI command to run it (e.g. `/bmad-bmm-create-prd`). **Click the command box** to copy it to your clipboard, then paste it into Claude Code or your terminal. A brief "Copied!" confirmation appears after clicking.

### Browse Document Output

Completed workflows show an **Output** section with collapsible headings. Click any heading to expand it and view the rendered markdown content. Parent sections that contain sub-sections show a count badge (e.g. "Key Features (5)") and nest their children with an indented border.

## If No BMAD Installation Is Found

Running `npx bmad-method-ui` in a directory without `_bmad/` shows a "No Installation Found" screen.

## Development Mode (for contributors)

```bash
cd BMADMethod-UI
npm install
npm run dev
```
