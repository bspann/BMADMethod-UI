---
stepsCompleted: ['step-01-validate-prerequisites', 'step-02-design-epics', 'step-03-create-stories', 'step-04-final-validation']
inputDocuments:
  - '_bmad-output/planning-artifacts/prd.md'
  - '_bmad-output/planning-artifacts/architecture.md'
  - '_bmad-output/planning-artifacts/ux-design-specification.md'
---

# BMADMethod-UI - Epic Breakdown

## Overview

This document provides the complete epic and story breakdown for BMADMethod-UI, decomposing the requirements from the PRD, UX Design, and Architecture into implementable stories.

## Requirements Inventory

### Functional Requirements

FR1: The system detects whether a valid BMAD installation exists in `process.cwd()`
FR2: The system parses `_bmad/bmm/config.yaml` to extract project name and configured paths
FR3: The system discovers all workflow definition files from `_bmad/bmm/workflows/**`
FR4: The system detects and reports specific files that fail to parse
FR5: The system renders valid content from a partial BMAD installation
FR6: Users view all 4 BMAD phases as selectable tabs, with the selected phase's workflows displayed in the main content area
FR7: Users select a phase tab to see its contained workflows displayed as cards below
FR8: Users view each workflow's command, purpose, assigned agent, and output document
FR9: Users navigate between phases without page reload
FR10: Users identify the Quick Flow parallel track as a distinct workflow path
FR11: The system reads `stepsCompleted` frontmatter from active planning documents
FR12: Users view the current step and total steps for any active workflow
FR13: Users see which steps are completed, in-progress, and remaining in an active workflow
FR14: The system displays progress for multiple active planning documents simultaneously
FR15: Users launch the UI by running `npx bmad-method-ui` from their project directory
FR16: Users install the tool globally via `npm install -g bmad-method-ui`
FR17: The system auto-detects an available local port starting from 3000
FR18: The system auto-opens the user's default browser when the server is ready
FR19: The tool runs via `npx`, `yarn dlx`, `pnpm dlx`, and `bunx`
FR20: Users without a BMAD installation see a guidance screen with install instructions and a link to the BMAD GitHub repository
FR21: Users with malformed BMAD files see an error screen listing affected files with instructions to re-run the BMAD installer
FR22: Users access the UI for valid content even when some BMAD files fail to parse
FR23: Users view a landing/hero section communicating BMAD's value proposition
FR24: Users navigate from the hero section to the workflow map via a CTA
FR25: Users view the project name sourced from their BMAD config
FR26: Users access all core functionality on desktop browsers
FR27: Users access all core functionality on mobile browsers
FR28: Users view generated document content inside workflow cards as collapsible sections with summaries
FR29: The system parses markdown document body into sections (heading + content blocks) for display
FR30: Users expand a document section to see its full content, or view a short summary in collapsed state

### NonFunctional Requirements

NFR1: Local server ready to serve requests within 3 seconds of `npx bmad-method-ui` invocation
NFR2: Initial page load and workflow map render completes within 2 seconds on localhost
NFR3: BMAD file discovery and parsing completes within 1 second for a typical installation
NFR4: UI interactions (phase switching, card expansion) respond within 100ms
NFR5: UI meets WCAG 2.1 Level AA for all core workflows
NFR6: All interactive elements are keyboard navigable
NFR7: Phase colors supplemented with text labels — color is not the sole information carrier
NFR8: Color contrast ratios meet AA standards across the dark theme
NFR9: Runs on Node.js 22+
NFR10: Functions correctly on macOS, Windows 10+, and Linux (Ubuntu 20.04+)
NFR11: UI renders correctly in Chrome, Firefox, Safari, and Edge (current stable versions)
NFR12: Works with `npx`, `yarn dlx`, `pnpm dlx`, and `bunx` package runners
NFR13: Handles both Windows (`\`) and POSIX (`/`) file path separators

### Additional Requirements

**From Architecture:**
- Starter template: `create-next-app@latest` with TypeScript, Tailwind, ESLint, App Router, src-dir, @/* import alias — this defines Epic 1 Story 1
- Additional dependencies: framer-motion, open, gray-matter, js-yaml, @types/js-yaml
- `next.config.ts` must set `output: 'standalone'` before any feature work
- `bin/cli.js` as npm package entry point with port detection + browser launch
- Single Route Handler `GET /api/data` returning `{ data: BmadData | null, errors: ParseError[] }`
- Module-level cache for parsed BMAD data — single read at startup
- All shared types in `src/types/bmad.ts` — never redefine locally
- `normalizePath()` from `src/lib/pathUtils.ts` — never raw `path.join()`
- `ParseResult<T>` return type from all file readers — never throw
- `src/lib/` for all Node.js/fs code — never import fs in components
- CSS colors via `var(--color-*)` — never hardcoded hex in TSX
- `prepublishOnly` script runs `next build` before `npm publish`
- `files` field in package.json: `["bin", ".next/standalone", "README.md"]`
- Cross-reference `stepsCompleted` frontmatter with workflow step count to compute progress

**From UX Design:**
- Dark theme by default (#0a0a0a base, #111111 surface) — no light mode toggle
- PhaseTabs: 4 horizontal phase tabs as primary navigation; selecting tab displays that phase's workflows
- HeroSection: full-width headline (text-4xl) + subtitle + CTA scroll to #methodology-map
- DocumentSections: collapsible sections within workflow cards displaying generated document content
- WorkflowCard states: inactive (grey), active (accent color + caret ▶), completed (green + ✓)
- CommandBadge: monospace code chip on each card — always visible, no tooltip
- OptionalBadge: "Optional" label for optional workflows
- StepProgressBar: step X of Y with animated fill bar
- Framer Motion animations: tab content stagger (30ms delay per card), document section expand (200ms ease-out), progress bar fill (400ms)
- Skeleton loading placeholders (animate-pulse) — no spinner overlay
- Geist Sans font via Next.js built-in font system
- Responsive: desktop-first, mobile-first Tailwind classes, 44px minimum touch targets
- Skip-to-content link as first focusable element
- `role="tablist"`, `role="tab"`, `role="tabpanel"`, `aria-selected`, `aria-expanded`, `role="progressbar"`, `aria-live` patterns
- `prefers-reduced-motion` respected for all animations
- Phase accent colors: Blue (#3b82f6 Analysis), Green (#22c55e Planning), Orange (#f97316 Solutioning), Purple (#a855f7 Implementation)
- ErrorNotice: dismissible, amber warning tone (#f59e0b), renders alongside valid content
- NoInstallScreen: full-page with positive framing ("Get started with BMAD")

### FR Coverage Map

FR1:  Epic 1 — Detect BMAD installation in cwd
FR2:  Epic 1 — Parse config.yaml for project name/paths
FR3:  Epic 1 — Discover workflow files from workflows/**
FR4:  Epic 1 — Detect and report files that fail to parse
FR5:  Epic 1 — Render valid content from partial installation
FR6:  Epic 3 — View all 4 phases as selectable tabs
FR7:  Epic 3 — Select phase tab to see workflows as cards
FR8:  Epic 2 — View workflow command, purpose, agent, output doc
FR9:  Epic 3 — Navigate between phases without page reload (tab selection)
FR10: Epic 2 — Identify Quick Flow as distinct workflow path
FR11: Epic 3 — Read stepsCompleted frontmatter
FR12: Epic 3 — View current step and total steps
FR13: Epic 3 — See completed, in-progress, and remaining steps
FR14: Epic 3 — Display progress for multiple active docs
FR15: Epic 1 — Launch via npx bmad-method-ui
FR16: Epic 1 — Install globally via npm install -g
FR17: Epic 1 — Auto-detect available port from 3000
FR18: Epic 1 — Auto-open default browser
FR19: Epic 1 — Run via npx, yarn dlx, pnpm dlx, bunx
FR20: Epic 4 — No-install guidance screen
FR21: Epic 4 — Malformed files error screen
FR22: Epic 4 — UI works when some files fail to parse
FR23: Epic 4 — Landing/hero section
FR24: Epic 4 — CTA from hero to workflow map
FR25: Epic 2 — Display project name from config
FR26: Epic 2 — Desktop browser functionality
FR27: Epic 4 — Mobile browser functionality
FR28: Epic 5 — Document content display in workflow cards as collapsible sections
FR29: Epic 5 — Parse markdown document body into sections
FR30: Epic 5 — Expand document sections for full content or view summaries

## Epic List

### Epic 1: Project Foundation & BMAD Data Pipeline
Users can run `npx bmad-method-ui` from their project directory and the tool starts a local server, opens the browser, and loads all BMAD project data — the foundational "it works" moment. Includes project initialization, shared types, path utilities, file parsing, the `/api/data` Route Handler, and the CLI entry point.
**FRs covered:** FR1, FR2, FR3, FR4, FR5, FR15, FR16, FR17, FR18, FR19

### Epic 2: Methodology Visualization — Core Components
Users can see workflow data rendered as cards with commands, agent info, and status. Includes the design system (CSS tokens, dark theme, Geist Sans), page shell with data fetching, WorkflowCard, CommandBadge, and OptionalBadge.
**FRs covered:** FR8, FR10, FR25, FR26

### Epic 3: Phase Navigation & Progress Tracking
Users navigate 4 BMAD phases via tab-based navigation, with StepProgressBar on active workflow cards showing step X of Y. PhaseTabs replace the former accordion pattern and ProgressStrip. Transforms the UI from a static display into a living project dashboard.
**FRs covered:** FR6, FR7, FR9, FR11, FR12, FR13, FR14

### Epic 4: Landing Experience & Error States
Users get a polished first impression (HeroSection with CTA), helpful error guidance (NoInstallScreen, ErrorNotice), and responsive mobile support. The complete product polish epic.
**FRs covered:** FR20, FR21, FR22, FR23, FR24, FR27

### Epic 5: Document Content Display
Users view generated document content inside workflow cards as collapsible sections with summaries. Includes document section parser, API enhancement, DocumentSections component, and WorkflowCard integration.
**FRs covered:** FR28, FR29, FR30

## Epic 1: Project Foundation & BMAD Data Pipeline

Users can run `npx bmad-method-ui` from their project directory and the tool starts a local server, opens the browser, and loads all BMAD project data — the foundational "it works" moment.

### Story 1.1: Initialize Next.js Project with Architecture Configuration

As a developer,
I want the project scaffolded with all committed technology choices and configuration,
So that all subsequent stories build on a correctly configured foundation.

**Acceptance Criteria:**

**Given** a fresh project directory
**When** the project is initialized with `create-next-app@latest` using TypeScript, Tailwind, ESLint, App Router, src-dir, and @/* import alias
**Then** the project compiles with `next build` without errors
**And** `next.config.ts` has `output: 'standalone'` configured
**And** dependencies `framer-motion`, `open`, `gray-matter`, `js-yaml` are installed
**And** `@types/js-yaml` is installed as a dev dependency
**And** `package.json` has `bin: { "bmad-method-ui": "bin/cli.js" }` configured
**And** `package.json` has `files: ["bin", ".next/standalone", "README.md"]` configured
**And** `package.json` has `prepublishOnly: "npm run build"` script

### Story 1.2: Shared Types and Path Utilities

As a developer,
I want shared TypeScript types and cross-platform path utilities established,
So that all subsequent file-reading and data-passing code has a consistent, typed foundation.

**Acceptance Criteria:**

**Given** the initialized project from Story 1.1
**When** `src/types/bmad.ts` is created
**Then** it exports `BmadData`, `PhaseData`, `WorkflowData`, `ActiveDocument`, `ParseError`, and `ParseResult<T>` types matching the Architecture data contract exactly
**And** `src/lib/pathUtils.ts` exports `normalizePath()` that joins path segments and normalizes to forward slashes
**And** `normalizePath()` correctly handles both Windows (`\`) and POSIX (`/`) path separators
**And** no other file in the project defines duplicate types — all imports come from `@/types/bmad`

### Story 1.3: BMAD File Parser

As a developer,
I want a file parser that reads and parses a local BMAD installation,
So that all BMAD data is available as typed objects for the API to serve.

**Acceptance Criteria:**

**Given** a directory containing a valid BMAD installation (`_bmad/` directory exists)
**When** `parseBmadInstallation(cwd)` is called from `src/lib/parser.ts`
**Then** it detects whether `_bmad/` exists and sets `installationFound` accordingly (FR1)
**And** it parses `_bmad/bmm/config.yaml` to extract `projectName` and configured paths (FR2)
**And** it discovers all workflow definition files from `_bmad/bmm/workflows/**` (FR3)
**And** it reads `stepsCompleted` frontmatter from planning documents in `_bmad-output/planning-artifacts/`
**And** each file read returns `ParseResult<T>` — errors are accumulated, never thrown (FR4)
**And** partial installations return valid data alongside errors in the `ParseError[]` array (FR5)
**And** all file paths use `normalizePath()` from `@/lib/pathUtils` — no raw `path.join()`
**And** no `fs` imports exist outside of `src/lib/`

### Story 1.4: API Route Handler with Data Cache

As a user,
I want the server to provide all BMAD data through a single API endpoint,
So that the frontend can fetch everything it needs in one request.

**Acceptance Criteria:**

**Given** the BMAD file parser from Story 1.3
**When** a GET request is made to `/api/data`
**Then** it returns HTTP 200 with `{ data: BmadData | null, errors: ParseError[] }` (Architecture API contract)
**And** `data` is `null` when `installationFound` is `false`
**And** `errors` is always present (empty array `[]` when no errors)
**And** BMAD data is parsed once and cached at module level — subsequent requests serve from cache
**And** the response uses `camelCase` field naming throughout (never `snake_case`)

### Story 1.5: CLI Entry Point with Port Detection and Browser Launch

As a user,
I want to run `npx bmad-method-ui` and have the tool auto-start a server and open my browser,
So that I can access the UI with zero configuration.

**Acceptance Criteria:**

**Given** the standalone Next.js build exists
**When** `bin/cli.js` is executed (via `npx bmad-method-ui`)
**Then** it detects an available port starting from 3000, incrementing through 3010 if occupied (FR17)
**And** it sets `PORT` and `HOSTNAME` environment variables and spawns the standalone `server.js`
**And** it auto-opens the user's default browser to `http://localhost:{port}` once the server is ready (FR18)
**And** the script has `#!/usr/bin/env node` shebang for cross-platform compatibility
**And** the tool works via `npx`, `yarn dlx`, `pnpm dlx`, and `bunx` (FR19)
**And** the server is ready to serve requests within 3 seconds (NFR1)

## Epic 2: Methodology Visualization — Core Components

Users can see workflow data rendered as cards with commands, agent info, and status. The design system, page shell, workflow cards, and optional badges deliver the core visual building blocks.

### Story 2.1: Design System Foundation — CSS Tokens, Dark Theme, and Global Styles

As a user,
I want a polished dark-themed visual foundation,
So that the UI feels professional and all components render with consistent styling.

**Acceptance Criteria:**

**Given** the project from Epic 1
**When** `src/app/globals.css` is configured
**Then** it defines all CSS custom properties: `--color-bg-base` (#0a0a0a), `--color-bg-surface` (#111111), `--color-bg-elevated` (#1a1a1a), `--color-border` (#27272a), `--color-text-primary` (#fafafa), `--color-text-secondary` (#a1a1aa), `--color-text-disabled` (#52525b)
**And** phase accent colors are defined: `--color-analysis` (#3b82f6), `--color-planning` (#22c55e), `--color-solutioning` (#f97316), `--color-implementation` (#a855f7)
**And** semantic colors are defined: `--color-success` (#22c55e), `--color-inactive` (#3f3f46), `--color-optional` (#71717a)
**And** `src/app/layout.tsx` configures Geist Sans font via Next.js built-in font system
**And** `scroll-behavior: smooth` is set on the HTML element
**And** the page background uses `var(--color-bg-base)` — no hardcoded hex in TSX
**And** all color contrast ratios meet WCAG AA standards on the dark theme

### Story 2.2: Page Shell with Data Fetching and Loading State

As a user,
I want the page to load BMAD data and show skeleton placeholders while loading,
So that I see immediate visual feedback and no blank screen.

**Acceptance Criteria:**

**Given** the design system from Story 2.1 and the `/api/data` endpoint from Epic 1
**When** the root page (`src/app/page.tsx`) loads
**Then** it fetches `/api/data` once via `useEffect` and stores the result in `useState`
**And** while loading, skeleton placeholders (animate-pulse grey bars matching phase header dimensions) are displayed — no spinner overlay
**And** once data loads, it passes `BmadData` as props to child components
**And** the page includes a skip-to-content link as the first focusable element targeting `#methodology-map`
**And** the project name from `BmadData.projectName` is displayed (FR25)
**And** data fetching only happens in `page.tsx` — no child components fetch from `/api/data`

### Story 2.3: PhaseAccordion Component — SUPERSEDED

> **Note:** This story was superseded by Sprint Change Proposal 2026-03-03. PhaseAccordion is replaced by PhaseTabs (Story 3.3). The PhaseAccordion component was built but will be removed as part of the page layout redesign (Story 3.4).

### Story 2.4: WorkflowCard and CommandBadge Components

As a user,
I want to see each workflow's name, command, agent, and status on a card,
So that I know exactly what each workflow does and the command to run it.

**Acceptance Criteria:**

**Given** a phase tab is selected showing its workflows
**When** WorkflowCard components render in the content area
**Then** each card displays the workflow name as primary text (`text-lg`, `font-semibold`) (FR8)
**And** each card shows the assigned agent name in secondary text
**And** each card displays a CommandBadge showing the CLI command in monospace font inside a styled code pill — always visible, never in a tooltip (FR8)
**And** inactive/not-started cards have grey background (`--color-bg-surface`) and grey text
**And** active cards have phase accent color left border, elevated background, and caret (▶) to the left in accent color
**And** completed cards have green left border and checkmark icon (✓)
**And** workflow cards enter with staggered animation (30ms delay per card) when tab is selected
**And** cards have subtle hover state (background shift to `--color-bg-elevated`, cursor pointer)
**And** cards use `role="article"` with descriptive `aria-label` including workflow name and state
**And** the Quick Flow parallel track is visually identifiable as a distinct workflow path (FR10)

### Story 2.5: OptionalBadge Component

As a user,
I want optional workflows clearly labeled,
So that I never accidentally skip a required workflow thinking it was optional.

**Acceptance Criteria:**

**Given** workflow cards are rendering
**When** a workflow is marked as optional
**Then** an OptionalBadge renders in the top-right of the card showing "Optional" text
**And** the badge uses `text-xs`, muted border (`--color-optional`), pill styling
**And** the badge appears regardless of the workflow's completion state
**And** the badge has `aria-label="This workflow is optional"` for screen readers
**And** the badge communicates via text label — not color alone (NFR7)

## Epic 3: Phase Navigation & Progress Tracking

Users navigate 4 BMAD phases via tab-based navigation, with StepProgressBar on active workflow cards showing step X of Y. PhaseTabs replace the former accordion pattern and ProgressStrip. Page layout is redesigned for the tab-based dashboard model.

### Story 3.1: ProgressStrip Component — SUPERSEDED

> **Note:** This story was superseded by Sprint Change Proposal 2026-03-03. ProgressStrip is replaced by PhaseTabs (Story 3.3). The ProgressStrip component was built but will be removed as part of the page layout redesign (Story 3.4).

### Story 3.2: StepProgressBar Component

As a user,
I want to see step X of Y with a visual progress bar on active workflow cards,
So that I can see exactly how far along each active workflow is.

**Acceptance Criteria:**

**Given** a workflow card is in the active/in-progress state
**When** StepProgressBar renders inside the WorkflowCard
**Then** it displays "Step X of Y" text where X = stepsCompleted count and Y = totalSteps (FR12)
**And** it renders a filled progress bar with width = `(stepsCompleted.length / totalSteps) * 100%`
**And** the progress bar fill animates from 0% to actual value over 400ms with ease-out on mount
**And** the progress bar uses the phase accent color for the fill
**And** it has `role="progressbar"` with `aria-valuenow`, `aria-valuemin="0"`, and `aria-valuemax` set to totalSteps
**And** the StepProgressBar replaces the CommandBadge on active cards — active cards show progress, not the command
**And** the animation respects `prefers-reduced-motion`

### Story 3.3: PhaseTabs Component

As a user,
I want to see 4 phase tabs at the top of the dashboard and select one to view its workflows,
So that I can navigate the BMAD methodology by phase without seeing all workflows at once.

**Acceptance Criteria:**

**Given** BMAD data is loaded with 4 phases
**When** the PhaseTabs component renders
**Then** it displays 4 horizontal tabs: Analysis, Planning, Solutioning, Implementation (FR6)
**And** each tab shows the phase name with its accent color indicator
**And** the first phase (Analysis) is selected by default
**And** clicking a tab selects it and displays that phase's workflow cards in the content area below (FR7)
**And** the selected tab has an accent color bottom border and bold text
**And** unselected tabs have muted text and no accent border
**And** tab navigation works without page reload (FR9)
**And** the tab container uses `role="tablist"`; each tab uses `role="tab"` with `aria-selected`
**And** the content panel uses `role="tabpanel"` with `aria-labelledby` linking to the selected tab
**And** Arrow keys navigate between tabs; `Enter`/`Space` activate the focused tab (NFR6)
**And** `:focus-visible` ring appears on keyboard navigation
**And** tabs with active workflows carry a subtle accent glow/dot indicator

### Story 3.4: Page Layout Redesign

As a user,
I want the page layout to use phase tabs as primary navigation with workflow cards displayed below,
So that the dashboard shows one phase at a time with a clean, focused view.

**Acceptance Criteria:**

**Given** PhaseTabs (Story 3.3) and all Epic 2 components exist
**When** `page.tsx` is updated for the tab-based layout
**Then** the layout renders: HeroSection → PhaseTabs → filtered workflow cards for selected phase
**And** `page.tsx` owns `selectedPhase` state via `useState`, defaulting to `'analysis'`
**And** only workflows belonging to the selected phase are rendered as WorkflowCards
**And** the ProgressStrip component is removed from the page and its file deleted from the codebase
**And** the PhaseAccordion component is removed from the page and its file deleted from the codebase
**And** skeleton loading placeholders update to match tab + card layout (not accordion blocks)
**And** the `#methodology-map` anchor target is updated to the tab content area
**And** all existing tests are updated to reflect the new layout structure

## Epic 4: Landing Experience & Error States

Users get a polished first impression (HeroSection with CTA), helpful error guidance (NoInstallScreen, ErrorNotice), and responsive mobile support. The complete product polish epic.

### Story 4.1: HeroSection Component

As a user,
I want a landing section that communicates BMAD's value proposition and guides me to the workflow map,
So that I understand the tool's purpose and know where to start.

**Acceptance Criteria:**

**Given** the page loads with valid BMAD data
**When** the HeroSection renders above the PhaseTabs
**Then** it displays a headline (`<h1>`, `text-4xl`, `font-bold`) communicating BMAD's value proposition
**And** it displays a subtitle (`text-base`, `text-secondary`) with supporting context
**And** it displays a CTA button ("Explore the Methodology") that smooth-scrolls to `#methodology-map`
**And** the CTA uses a `<button>` element with a descriptive accessible label
**And** the section is full-width with `padding-y: 80px`
**And** the hero sits above the PhaseTabs without obscuring them

### Story 4.2: NoInstallScreen Component

As a user who runs `npx bmad-method-ui` without a BMAD installation,
I want a clear guidance screen telling me what to do,
So that I'm not confused and know exactly how to get started.

**Acceptance Criteria:**

**Given** the `/api/data` response has `installationFound: false` (data is null)
**When** the NoInstallScreen renders
**Then** it replaces the entire page content (no methodology map, no hero)
**And** it displays an icon, a headline (`<h1>`) with positive framing ("Get started with BMAD" — not "Error")
**And** it provides install instructions and a direct link (`<a>`) to the BMAD GitHub repository (FR20)
**And** the screen presents a single clear action — no multiple competing choices
**And** the component meets WCAG AA accessibility standards

### Story 4.3: ErrorNotice Component

As a user with some malformed BMAD files,
I want to see which files failed alongside the valid content that still works,
So that I know what to fix without losing access to working functionality.

**Acceptance Criteria:**

**Given** the `/api/data` response has errors in the `errors[]` array AND valid data
**When** the ErrorNotice renders
**Then** it appears at the top of the page below the HeroSection — above the PhaseTabs (FR21)
**And** it displays a warning icon with amber color (`#f59e0b`) — distinct from success green and phase accents
**And** it lists each specific file that failed to parse with its error message (FR21)
**And** it includes instructions to re-run the BMAD installer
**And** the notice is dismissible via a close button
**And** valid content renders alongside the error notice — the methodology map is not replaced (FR22)
**And** the component has `role="alert"` and `aria-live="assertive"` on initial render

### Story 4.4: Responsive Mobile Support

As a user on a mobile device,
I want all core functionality to work on my phone,
So that I can reference the methodology map from any device.

**Acceptance Criteria:**

**Given** the UI is accessed on a mobile viewport (320px–767px)
**When** all components render
**Then** page padding reduces to 16px (FR27)
**And** the hero headline drops from `text-4xl` to `text-2xl`
**And** CTA buttons stack vertically on mobile
**And** phase tabs remain accessible tap targets with minimum 44px height
**And** workflow cards stack vertically — single-column, no reflow needed
**And** phase tabs may scroll horizontally or wrap on very narrow viewports
**And** all interactive elements meet 44px minimum touch target size
**And** Tailwind responsive classes are written mobile-first (`text-2xl md:text-4xl`)
**And** tablet (768px–1023px) uses 32px padding with no structural layout changes

## Epic 5: Document Content Display

Users view generated document content inside workflow cards as collapsible sections with summaries. When a workflow has produced an output document, the card shows its content parsed into sections — each with a short summary (collapsed) expandable to full content.

### Story 5.1: Document Section Parser

As a developer,
I want the BMAD file parser to extract markdown document sections from generated output files,
So that document content can be served through the API and displayed in workflow cards.

**Acceptance Criteria:**

**Given** a workflow has an `outputDoc` that exists as a file on disk
**When** `parseDocumentSections(filePath)` is called from `src/lib/parser.ts`
**Then** it reads the markdown file and splits the body (after frontmatter) into sections based on headings (FR29)
**And** each section has: `heading` (the heading text), `level` (2 for ##, 3 for ###, etc.), `content` (full markdown content of that section), and `summary` (first ~150 chars or first sentence)
**And** the function returns `DocumentSection[]` matching the Architecture type contract
**And** if the output file doesn't exist or fails to parse, it returns an empty array (not an error)
**And** the function uses `normalizePath()` for all file paths
**And** no `fs` imports exist outside of `src/lib/`

### Story 5.2: API Enhancement for Document Sections

As a developer,
I want the `/api/data` response to include document sections for workflows that have generated output,
So that the frontend can display document content without additional API calls.

**Acceptance Criteria:**

**Given** the document section parser from Story 5.1
**When** `parseBmadInstallation()` processes workflows
**Then** for each workflow with an `outputDoc`, if the output file exists, it calls `parseDocumentSections()` and populates `WorkflowData.documentSections`
**And** workflows without output documents or with missing output files have `documentSections` as `undefined`
**And** the `DocumentSection` type is exported from `@/types/bmad.ts`
**And** the `/api/data` response includes `documentSections` in the `WorkflowData` objects
**And** the API response shape remains backward-compatible (new field is optional)

### Story 5.3: DocumentSections Component

As a user,
I want to see generated document content as collapsible sections inside workflow cards,
So that I can browse my generated documents without leaving the dashboard.

**Acceptance Criteria:**

**Given** a workflow card has `documentSections` populated
**When** the DocumentSections component renders inside WorkflowCard
**Then** it displays a vertical list of section rows, one per `DocumentSection` (FR28)
**And** each row shows the section heading as a clickable header
**And** collapsed sections show the `summary` text (first ~150 chars or first sentence) (FR30)
**And** clicking a section header expands it to show the full `content` (FR30)
**And** clicking again collapses it back to summary
**And** multiple sections can be open simultaneously
**And** section expand/collapse animates with Framer Motion (200ms ease-out, height 0→auto)
**And** each section header is a `<button>` with `aria-expanded`
**And** content region has `role="region"` with `aria-labelledby` linking to the header
**And** animations respect `prefers-reduced-motion`

### Story 5.4: WorkflowCard Document Integration

As a user,
I want workflow cards that have generated output documents to show their content sections,
So that I can see my generated work directly in the dashboard.

**Acceptance Criteria:**

**Given** WorkflowCard and DocumentSections components exist
**When** a workflow has `documentSections` with at least one section
**Then** the WorkflowCard renders DocumentSections below the command badge / progress bar area (FR28)
**And** workflows without `documentSections` continue rendering as before (command badge or progress bar only)
**And** the DocumentSections component receives the `documentSections` array as a prop
**And** the card visually accommodates expanded sections without layout breakage
**And** the integration does not affect active card state logic (StepProgressBar still renders for active cards)

## Epic 6: Design-OS Inspired UI Evolution

Visual evolution of the dashboard UI inspired by Design-OS patterns. Adds stepper-style phase tabs with connecting lines, a vertical timeline connector with numbered step circles alongside workflow cards, and rich centered empty states for not-yet-started workflows. Transforms the dashboard from a flat card list into a guided workflow pipeline.

### Story 6.1: Stepper-Style Phase Tab Bar

As a user,
I want the phase tab bar to show connecting lines between tabs like a stepper/breadcrumb,
so that I understand the phases are sequential steps in a methodology, not just categories.

**Acceptance Criteria:**

**Given** PhaseTabs renders 4 phase tabs
**When** the component mounts
**Then** horizontal dashed/solid connecting lines are visible between each tab, linking them as sequential steps
**And** completed phases show solid lines; upcoming phases show dashed lines
**And** all existing ARIA attributes and keyboard navigation remain unchanged
**And** connecting lines are `aria-hidden="true"` (decorative only)

### Story 6.2: Workflow Timeline Connector

As a user,
I want workflow cards connected by a vertical timeline with numbered step circles,
so that I see the workflows as an ordered sequence of steps to follow.

**Acceptance Criteria:**

**Given** a phase is selected and its workflow cards render
**When** the cards display
**Then** each card has a numbered circle to its left showing its position (1, 2, 3...)
**And** a vertical connecting line runs between consecutive numbered circles
**And** active workflow circles use phase accent color; completed circles use green with ✓; inactive circles are muted with border
**And** solid line between completed steps, dashed between upcoming steps
**And** numbered circles are `aria-hidden="true"`

### Story 6.3: Rich Empty State Workflow Cards

As a user,
I want workflow cards that haven't been started to show a rich centered empty state with icon, description, and prominent command,
so that I clearly see what each step does and how to start it.

**Acceptance Criteria:**

**Given** a workflow card is in the inactive state
**When** it renders
**Then** it displays a centered layout: icon → headline → description → command CTA block
**And** the command CTA shows "Run in Claude Code:" label above the command in monospace
**And** the card uses dashed border instead of solid (placeholder/todo feel)
**And** active and completed cards render unchanged
**And** cards with documentSections still render them regardless of state
