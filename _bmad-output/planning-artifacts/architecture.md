---
stepsCompleted: [1, 2, 3, 4, 5, 6, 7, 8]
lastStep: 8
status: 'complete'
completedAt: '2026-03-03'
inputDocuments:
  - '_bmad-output/planning-artifacts/prd.md'
  - '_bmad-output/planning-artifacts/ux-design-specification.md'
  - '_bmad-output/planning-artifacts/product-brief.md'
workflowType: 'architecture'
project_name: 'BMADMethod-UI'
user_name: 'Brian'
date: '2026-03-02'
---

# Architecture Decision Document

_This document builds collaboratively through step-by-step discovery. Sections are appended as we work through each architectural decision together._

## Project Context Analysis

### Requirements Overview

**Functional Requirements:**

30 FRs across 8 categories. Architecturally, these decompose into four distinct concerns:

1. **Package bootstrap / CLI layer** (FR15–FR19) — The npm package entry point must: detect available port, start a Node.js HTTP server, and auto-open the system browser. This is pure Node.js CLI code, separate from the Next.js application.

2. **File system data layer** (FR1–FR5, FR11–FR14) — All application data comes from reading local files. Two data sources: (a) workflow definitions from `_bmad/bmm/workflows/**` (static on launch), and (b) planning document frontmatter from `_bmad-output/planning-artifacts/` (active project state). Both are read at server start; no live file watching for MVP.

3. **Visualization / UI layer** (FR6–FR10, FR23–FR30) — Next.js App Router frontend serving a single-view SPA with phase tab navigation, workflow cards with document content sections, hero section, and responsive layout. All navigation is in-place tab selection and section expansion — no client-side routing required.

4. **Error and guidance states** (FR20–FR22) — Three error conditions: no BMAD installation, malformed files, partial installation. Each requires a distinct UI response. Graceful degradation is a first-class requirement (FR22: render valid content alongside errors).

**Non-Functional Requirements:**

| NFR | Architectural Implication |
|---|---|
| Server start < 3 seconds | Next.js must be pre-built into the package; no on-demand compilation at `npx` time |
| UI render < 2 seconds | All BMAD data served as JSON from Node.js API at startup; no client-side file reads |
| File parse < 1 second | YAML/frontmatter parsing happens server-side synchronously at startup; must be fast even for large installations |
| UI interaction < 100ms | All interactions are local state changes (tab selection, section expand/collapse) — no network round-trips post-load |
| WCAG AA | Accessibility is a build-time constraint, not an afterthought; component API must expose proper ARIA attributes |
| Cross-platform | Path normalization must be a utility function used everywhere; no ad-hoc `path.join` usage |

**Scale & Complexity:**

- Primary domain: Full-stack npm developer tool (CLI + Node.js server + Next.js web app)
- Complexity level: Medium
- Estimated architectural components: 4 layers (CLI, Server/API, Data parsing, Frontend)

### Technical Constraints & Dependencies

- **Runtime:** Node.js 22+ (confirmed; can use modern APIs)
- **Framework:** Next.js 15, App Router, TypeScript, Tailwind CSS v4, Framer Motion — all committed
- **No configuration:** Zero-config launch — the package must work out of the box from any directory containing a BMAD installation
- **No backend services:** No database, no auth, no external APIs — file system is the only data source
- **Pre-built requirement:** `npx` must launch a pre-compiled app, not compile on first run. Next.js standalone output or static export + embedded server required.
- **Cross-platform paths:** Windows `\` vs POSIX `/` path handling must be explicit and centralized
- **Package manager compatibility:** Must work with `npx`, `yarn dlx`, `pnpm dlx`, `bunx`

### Cross-Cutting Concerns Identified

1. **Path normalization** — Affects CLI layer, file discovery, and all file reads. Must be a shared utility.
2. **Error propagation** — Parse errors from any file must surface to the UI without crashing the server. Needs a consistent error model across all file-reading code.
3. **Data contract between server and frontend** — The shape of data passed from Node.js file parsing to the Next.js frontend must be typed and stable. Defines the API boundary.
4. **Accessibility** — WCAG AA is a cross-cutting constraint on every interactive component. Must be addressed in the component design system, not retrofitted.
5. **Performance budget** — 3s server start + 2s render = the build pipeline, server initialization, and data serialization all have implicit time budgets that must be respected.
6. **Graceful degradation** — Every file read can fail independently. The system must accumulate errors and continue rendering rather than fail-fast.

## Starter Template Evaluation

### Primary Technology Domain

Full-stack npm developer tool — CLI entry point + Node.js server + Next.js web app, packaged as a single distributable npm package.

### Starter Options Considered

The tech stack is pre-committed in the PRD (Next.js 15, App Router, TypeScript, Tailwind CSS v4, Framer Motion). `create-next-app` is the canonical initializer for this stack and is the only viable choice. No alternative evaluation needed.

### Selected Starter: create-next-app@latest

**Rationale:** Canonical Next.js 15 initializer with TypeScript and Tailwind CSS v4 support built in. Matches all committed PRD requirements exactly.

**Initialization Command:**

```bash
npx create-next-app@latest bmad-method-ui \
  --typescript \
  --tailwind \
  --eslint \
  --app \
  --src-dir \
  --import-alias "@/*" \
  --no-turbopack
```

**Additional Dependencies (manual install after init):**

```bash
npm install framer-motion open gray-matter js-yaml
npm install -D @types/js-yaml
```

**Architectural Decisions Provided by Starter:**

- **Language & Runtime:** TypeScript (strict), Node.js 22+
- **Styling Solution:** Tailwind CSS v4 via PostCSS
- **Build Tooling:** Next.js SWC compiler
- **Testing Framework:** Not included — added separately if needed
- **Code Organization:** `src/` directory layout with `@/*` import alias
- **Development Experience:** Hot module replacement, ESLint, TypeScript type checking

**Note:** Project initialization using this command should be the first implementation story. CLI `bin` entry point, standalone output configuration, and npm package structure are architectural decisions resolved in step 4.

## Core Architectural Decisions

### Decision Priority Analysis

**Critical Decisions (Block Implementation):**
- Package serving strategy — determines entire deployment model
- Data flow pattern — determines how file data reaches the UI
- npm package build pipeline — determines how the package is distributed

**Important Decisions (Shape Architecture):**
- Frontend state management — determines component coupling and complexity
- Error handling model — determines system resilience and graceful degradation

**Deferred Decisions (Post-MVP):**
- Live file watching (Phase 2)
- Copy-to-clipboard for command badges (Phase 2)
- Documentation section routing (Phase 2)

### Data Architecture

**Decision: File System as Sole Data Source**
- No database, no cache layer, no external APIs
- All data originates from local BMAD installation files at `process.cwd()`
- Two data categories: (1) static workflow definitions from `_bmad/bmm/workflows/**`, (2) dynamic project state from `_bmad-output/planning-artifacts/` frontmatter
- **Read strategy:** Single read at server startup, results held in module-level memory for the session lifetime
- **Rationale:** Simplest viable approach; MVP has no file watching requirement; startup read is fast for typical BMAD installations

**Parsing Libraries:**
- `js-yaml` (latest stable) — for `_bmad/bmm/config.yaml`
- `gray-matter` (latest stable) — for frontmatter extraction from planning documents
- Both chosen for reliability, TypeScript support, and zero native dependency overhead

### Authentication & Security

**Decision: Not Applicable**
- Localhost-only, no auth, no user accounts, no external network access
- Security surface is read-only local file system access within `process.cwd()`
- No sensitive data transmitted or stored

### API & Communication Patterns

**Decision: Next.js Route Handler as Internal Data API**
- Single Route Handler at `/api/data` (GET) returns all parsed BMAD data as JSON
- Data is parsed once at startup and cached in a module-level store; Route Handler reads from cache
- Response shape is a typed `BmadData` object including: config, phases, workflows, activeDocuments, errors
- Frontend fetches `/api/data` once on page load (React `useEffect` or Server Component data fetch)
- **Error contract:** Route Handler always returns HTTP 200 with `{ data, errors: ParseError[] }` — never 500 on parse failures; errors array populated for each failed file

**Data Contract (TypeScript types — source of truth):**
```typescript
type ParseError = { file: string; message: string }
type DocumentSection = { heading: string; level: number; summary: string; content: string }
type WorkflowData = { id: string; name: string; command: string; agent: string; outputDoc: string; isOptional: boolean; phase: string; documentSections?: DocumentSection[] }
type ActiveDocument = { file: string; stepsCompleted: string[]; totalSteps: number }
type BmadData = {
  projectName: string
  phases: PhaseData[]
  workflows: WorkflowData[]
  activeDocuments: ActiveDocument[]
  errors: ParseError[]
  installationFound: boolean
}
```

**`DocumentSection` type:** Populated when a workflow's `outputDoc` file exists and has been generated. The parser reads the markdown body (not frontmatter), splits on headings, extracts first ~150 chars or first sentence as `summary`, and stores full section content in `content`. `level` is the heading level (2 for `##`, 3 for `###`, etc.).

### Frontend Architecture

**Decision: React useState for Local UI State**
- No global state library (no Zustand, no Redux, no Context) for MVP
- Selected phase tab state managed via `useState` in `page.tsx`
- Document section expand/collapse state managed via `useState` in `DocumentSections` component
- Server data (`BmadData`) fetched once, passed down as props — read-only, no mutations
- **Rationale:** UI complexity is low — one selected tab + per-section open/closed booleans. Adding a state library would be over-engineering. Re-evaluate at Phase 2 if complexity grows.

**Decision: Client-side Data Fetch Pattern**
- Page loads as Server Component shell; data fetched client-side via `useEffect` + `/api/data`
- Loading state: skeleton placeholders per UX spec while fetch is in progress
- **Alternative considered:** Server Component direct file read — rejected because it ties file reading to RSC lifecycle and complicates the error boundary model

**Component Architecture:**
- All components are props-driven, stateless display units (exceptions: `page.tsx` holds `selectedPhase` state; `DocumentSections` holds per-section `isOpen` state)
- Component file naming: PascalCase `.tsx`, one component per file
- Design tokens via CSS custom properties consumed as `var(--color-*)` — no hardcoded color values in components

### Infrastructure & Deployment

**Decision: Next.js Standalone Output + CLI Bin Entry**

Package serving strategy:
1. Next.js built with `output: 'standalone'` in `next.config.ts`
2. Standalone output bundled into npm package via `files` field in `package.json`
3. `bin/cli.js` (the `#!/usr/bin/env node` entry point) does:
   - Detects available port starting from 3000 (incrementing if occupied)
   - Sets `PORT` and `HOSTNAME` environment variables
   - Spawns the standalone `server.js`
   - Uses `open` package to launch default browser once server is ready
4. `prepublishOnly` script runs `next build` before `npm publish`

**npm package structure:**
```
bmad-method-ui/
  bin/cli.js            ← CLI entry point (#!/usr/bin/env node)
  .next/standalone/     ← Pre-built Next.js standalone output
  package.json          ← bin field points to bin/cli.js
```

**Port detection pattern:**
```typescript
// Try ports 3000–3010; use first available
async function findAvailablePort(start: number): Promise<number>
```

**Deployment model:** npm public registry. `npx bmad-method-ui` fetches latest, runs `bin/cli.js`.

### Decision Impact Analysis

**Implementation Sequence:**
1. Initialize Next.js project with `create-next-app`
2. Configure `next.config.ts` with `output: 'standalone'`
3. Build file parsing layer (`parseBmadInstallation()` function)
4. Implement `/api/data` Route Handler with module-level cache
5. Implement `bin/cli.js` with port detection + browser open
6. Build frontend components bottom-up: `CommandBadge` → `WorkflowCard` → `PhaseTabs` → `DocumentSections` → `HeroSection`
7. Wire frontend to `/api/data`
8. Implement error states (`ErrorNotice`, `NoInstallScreen`)
9. Build npm package structure + `prepublishOnly` pipeline

**Cross-Component Dependencies:**
- `BmadData` type is shared between server (Route Handler) and client (components) — must be in a shared `types/` file
- Path normalization utility used by CLI layer and all file readers — must be defined before any file reading code
- `ParseError` type flows from file readers → Route Handler → frontend `ErrorNotice` component

## Implementation Patterns & Consistency Rules

### Critical Conflict Points Identified

7 areas where AI agents could make different choices and break each other's work: naming conventions, API response shape, file discovery patterns, path handling, CSS token usage, component prop typing, and state patterns.

### Naming Patterns

**Code Naming Conventions:**

| Element | Convention | Example |
|---|---|---|
| React components | `PascalCase` | `WorkflowCard`, `PhaseTabs`, `DocumentSections` |
| Component files | `PascalCase.tsx` | `WorkflowCard.tsx` |
| Utility functions | `camelCase` | `parseBmadInstallation()`, `findAvailablePort()` |
| Utility files | `camelCase.ts` | `pathUtils.ts`, `fileParser.ts` |
| Types / interfaces | `PascalCase` | `BmadData`, `WorkflowData`, `ParseError` |
| Type files | `camelCase.ts` in `src/types/` | `bmad.ts` |
| Constants | `UPPER_SNAKE_CASE` | `DEFAULT_PORT = 3000` |
| CSS custom properties | `--color-{semantic-name}` | `--color-analysis`, `--color-bg-surface` |
| Route handlers | App Router directory convention | `src/app/api/data/route.ts` |

No database naming conventions (no database in this project).

### Structure Patterns

**Project Organization:**

```
src/
  app/
    api/data/route.ts     ← Single Route Handler — all BMAD data
    page.tsx              ← Root page shell (client component, fetches /api/data)
    layout.tsx            ← Root layout
  components/             ← UI components — one file per component
    PhaseTabs.tsx
    HeroSection.tsx
    WorkflowCard.tsx
    DocumentSections.tsx
    CommandBadge.tsx
    OptionalBadge.tsx
    StepProgressBar.tsx
    ErrorNotice.tsx
    NoInstallScreen.tsx
  lib/                    ← Server-side logic only (Node.js fs access lives here)
    parser.ts             ← parseBmadInstallation() — main file reading entry point
    pathUtils.ts          ← normalizePath() — cross-platform path handling
    portDetect.ts         ← findAvailablePort()
  types/
    bmad.ts               ← All shared TypeScript types (single source of truth)
bin/
  cli.js                  ← npm bin entry point (#!/usr/bin/env node)
```

**Test placement:** `*.test.ts` files co-located next to the file under test (e.g., `src/lib/parser.test.ts`). No separate `__tests__/` directory.

### Format Patterns

**API Response Format — always this shape:**
```typescript
// GET /api/data — always HTTP 200
{ data: BmadData | null, errors: ParseError[] }
```
- HTTP 200 always — never 500 for parse errors
- `errors` always present (empty array `[]` when no errors)
- `data` is `null` only when `installationFound: false`

**JSON field naming:** `camelCase` throughout the API contract (`projectName`, `stepsCompleted`, `isOptional`) — never `snake_case`.

**CSS values:** Never hardcode color hex values in `.tsx` files. Always use `var(--color-*)` custom properties.

### State Management Patterns

**Selected phase tab — page-level state:**
```typescript
// ✅ In page.tsx — selected phase tab state
const [selectedPhase, setSelectedPhase] = useState<PhaseData['id']>('analysis')
// ❌ Never: global store for tab state
```

**Document section expand/collapse — component-local:**
```typescript
// ✅ In DocumentSections.tsx — local useState per section
const [openSections, setOpenSections] = useState<Set<number>>(new Set())
// ❌ Never: global store for section open state
```

**Data fetching — root-level only, props down:**
```typescript
// ✅ In page.tsx — fetch once at root, pass as props
const [bmadData, setBmadData] = useState<BmadData | null>(null)
useEffect(() => {
  fetch('/api/data').then(r => r.json()).then(({ data }) => setBmadData(data))
}, [])
// ❌ Never: useEffect + fetch inside child components
```

### Process Patterns

**Error handling — accumulate, never throw:**
```typescript
// ✅ All file readers return ParseResult
function readWorkflowFile(filePath: string): ParseResult<WorkflowData> {
  try {
    // ... parse file
    return { data: result, error: null }
  } catch (e) {
    return { data: null, error: { file: filePath, message: (e as Error).message } }
  }
}
// ❌ Never throw from file reading functions
```

**Path normalization — always use the utility:**
```typescript
// ✅ Always
import { normalizePath } from '@/lib/pathUtils'
const configPath = normalizePath(cwd, '_bmad/bmm/config.yaml')

// ❌ Never — raw path.join for BMAD file paths
import path from 'path'
const configPath = path.join(cwd, '_bmad/bmm/config.yaml')
```

**Loading state — skeleton, not spinner:**
Skeleton `animate-pulse` blocks matching component dimensions. No full-page spinner overlay. Per UX spec.

### Enforcement Guidelines

**All AI Agents MUST:**
- Import shared types from `@/types/bmad` — never define local duplicates
- Use `normalizePath()` from `@/lib/pathUtils` — never raw `path.join()` for BMAD file paths
- Return `ParseResult<T>` from all file readers — never `throw` from file reading functions
- Use `var(--color-*)` CSS custom properties — never hardcode color hex values in `.tsx` files
- Keep all `fs` / file system access inside `src/lib/` — never import `fs` in component files or page files
- Keep components stateless (props-in, JSX-out) except `page.tsx` (owns `selectedPhase`) and `DocumentSections` (owns per-section open state)

**Anti-Patterns:**
```typescript
// ❌ Hardcoded colors in components
<div style={{ color: '#3b82f6' }}>

// ❌ Raw path joins
path.join(process.cwd(), '_bmad/bmm/config.yaml')

// ❌ Throwing from file readers
function readConfig(p: string) { throw new Error('not found') }

// ❌ fs imports in components
import fs from 'fs'  // inside WorkflowCard.tsx

// ❌ Fetching data inside child components
function WorkflowCard() {
  useEffect(() => { fetch('/api/data')... }, []) // wrong layer
}

// ❌ Duplicate type definitions
type ParseError = { ... } // defined locally, not imported from @/types/bmad
```

## Project Structure & Boundaries

### Requirements to Structure Mapping

| FR Category | Files |
|---|---|
| FR1–FR5 — BMAD Installation Discovery | `src/lib/parser.ts`, `src/lib/pathUtils.ts` |
| FR6–FR10 — Methodology Visualization | `src/components/PhaseTabs.tsx`, `WorkflowCard.tsx`, `CommandBadge.tsx`, `OptionalBadge.tsx` |
| FR11–FR14 — Live Progress Tracking | `src/components/StepProgressBar.tsx`, `src/lib/parser.ts` |
| FR15–FR19 — Local Server & Entry Point | `bin/cli.js`, `src/lib/portDetect.ts`, `next.config.ts` |
| FR20–FR22 — Error & Guidance States | `src/components/ErrorNotice.tsx`, `NoInstallScreen.tsx` |
| FR23–FR25 — Landing & Navigation | `src/components/HeroSection.tsx`, `src/app/page.tsx` |
| FR26–FR27 — Responsive Experience | Tailwind responsive classes in all components; `src/app/globals.css` |
| FR28–FR30 — Document Content Display | `src/components/DocumentSections.tsx`, `WorkflowCard.tsx`, `src/lib/parser.ts` |

### Complete Project Directory Structure

```
bmad-method-ui/
├── package.json                    ← bin: { "bmad-method-ui": "bin/cli.js" }, files, scripts
├── next.config.ts                  ← output: 'standalone'
├── tsconfig.json                   ← strict mode, @/* path alias
├── tailwind.config.ts              ← design token references
├── postcss.config.mjs              ← Tailwind v4 PostCSS plugin
├── eslint.config.mjs               ← Next.js ESLint config
├── .gitignore
├── README.md
│
├── bin/
│   └── cli.js                      ← #!/usr/bin/env node — port detect, spawn server, open browser
│
├── src/
│   ├── app/
│   │   ├── globals.css             ← CSS custom properties (--color-*, --text-*, spacing tokens)
│   │   ├── layout.tsx              ← Root layout, Geist Sans font setup
│   │   ├── page.tsx                ← Root page: fetches /api/data, owns loading + error state
│   │   └── api/
│   │       └── data/
│   │           └── route.ts        ← GET /api/data → { data: BmadData | null, errors: ParseError[] }
│   │
│   ├── components/
│   │   ├── PhaseTabs.tsx           ← FR6–FR7: horizontal tab bar, 4 phase tabs as primary navigation
│   │   ├── HeroSection.tsx         ← FR23–FR24: headline, subtitle, CTA scroll-to-map
│   │   ├── WorkflowCard.tsx        ← FR7–FR8, FR28: workflow name, agent, status, command or progress, document sections
│   │   ├── DocumentSections.tsx    ← FR28–FR30: collapsible document content sections inside WorkflowCard
│   │   ├── CommandBadge.tsx        ← FR8: monospace CLI command chip
│   │   ├── OptionalBadge.tsx       ← FR10: "Optional" label badge
│   │   ├── StepProgressBar.tsx     ← FR12–FR13: step X of Y progress bar
│   │   ├── ErrorNotice.tsx         ← FR21–FR22: parse error banner, dismissible
│   │   └── NoInstallScreen.tsx     ← FR20: full-page no-BMAD guidance screen
│   │
│   ├── lib/
│   │   ├── parser.ts               ← parseBmadInstallation(cwd): BmadData — orchestrates all reads; includes parseDocumentSections() for markdown body parsing
│   │   ├── pathUtils.ts            ← normalizePath(...parts): string — cross-platform path joins
│   │   └── portDetect.ts           ← findAvailablePort(start): Promise<number>
│   │
│   └── types/
│       └── bmad.ts                 ← All shared types: BmadData, WorkflowData, ActiveDocument,
│                                      ParseError, PhaseData, ParseResult<T>, DocumentSection
│
└── public/
    └── favicon.ico
```

**Built output (bundled into npm package via `files` in package.json):**
```
.next/standalone/
  server.js                         ← Standalone Next.js server (started by bin/cli.js)
  .next/
  node_modules/                     ← Production deps only
```

### Architectural Boundaries

**API Boundary:**
- Single internal endpoint: `GET /api/data` → `{ data: BmadData | null, errors: ParseError[] }`
- HTTP 200 always — parse errors surface in `errors[]`, never as HTTP error codes
- No external APIs, no auth boundary

**Library Boundary — strictly enforced:**
- `src/lib/` — Node.js only; may use `fs`, `path`, `js-yaml`, `gray-matter`
- `src/components/` and `src/app/page.tsx` — browser-safe only; no `fs` imports
- `src/app/api/data/route.ts` — sole bridge between lib and frontend layers

**Component Boundary:**
- `page.tsx` owns data fetching and top-level loading/error state
- `page.tsx` owns `selectedPhase` state — drives which phase's workflows are displayed
- `DocumentSections` owns per-section `isOpen` state — parent has no visibility into it
- All other components are pure display — props in, JSX out
- Data flows strictly downward; no sibling communication

### Data Flow

```
process.cwd()
  └─→ bin/cli.js            (starts server, detects port, opens browser)
        └─→ /api/data route  (on first client request)
              └─→ lib/parser.ts   (reads & parses BMAD files)
                    ├─→ lib/pathUtils.ts   (path normalization)
                    └─→ gray-matter / js-yaml  (parsing)
  ↕  HTTP JSON { data, errors }
src/app/page.tsx            (fetch once, useState, pass as props)
  └─→ components            (receive BmadData props, render UI)
```

### npm Package Distribution

**`files` field in package.json includes:**
- `bin/` — CLI entry point
- `.next/standalone/` — pre-built Next.js standalone server
- `README.md`

**`package.json` key fields:**
```json
{
  "name": "bmad-method-ui",
  "bin": { "bmad-method-ui": "bin/cli.js" },
  "files": ["bin", ".next/standalone", "README.md"],
  "scripts": {
    "build": "next build",
    "prepublishOnly": "npm run build"
  }
}
```

### Development vs Production Structure

**Development:** `next dev` — hot reload, TypeScript checking, ESLint
**Production/Distribution:** `next build` → `.next/standalone/` → bundled into npm package → `npx bmad-method-ui` runs `bin/cli.js` → spawns `server.js`

## Architecture Validation Results

### Coherence Validation ✅

**Decision Compatibility:**
All technology choices are mutually compatible. Next.js 15 standalone output + `bin/cli.js` is the official self-hosted deployment pattern. `gray-matter` and `js-yaml` are ESM/CJS compatible with Node.js 22+. Tailwind CSS v4, Framer Motion, and Geist Sans have no conflicts. The `ParseResult<T>` error model flows cleanly from `lib/parser.ts` → Route Handler → components without impedance mismatch.

**Pattern Consistency:**
Naming conventions (PascalCase components, camelCase lib files) align with Next.js App Router conventions. The `src/lib/` isolation boundary directly enforces the library boundary architectural decision. `useState`-only state management matches the low-complexity SPA architecture — no over-engineering, no under-specification.

**Structure Alignment:**
Project tree maps 1:1 to all 7 FR categories. `src/types/bmad.ts` as single source of truth enforces the typed data contract. The `bin/cli.js` → `server.js` → Route Handler → `lib/parser.ts` chain precisely matches the documented data flow decision.

### Requirements Coverage Validation ✅

**Functional Requirements Coverage — all 30 FRs covered:**

| FR Category | Architectural Support |
|---|---|
| FR1–FR5 — Installation Discovery | `lib/parser.ts`, `lib/pathUtils.ts` |
| FR6–FR10 — Methodology Visualization | `PhaseTabs`, `WorkflowCard`, `CommandBadge`, `OptionalBadge` |
| FR11–FR14 — Progress Tracking | `StepProgressBar`, `gray-matter` in `parser.ts` |
| FR28–FR30 — Document Content Display | `DocumentSections`, `WorkflowCard`, `parser.ts` `parseDocumentSections()` |
| FR15–FR19 — Server & Entry Point | `bin/cli.js`, `lib/portDetect.ts`, `next.config.ts` standalone output |
| FR20–FR22 — Error States | `NoInstallScreen`, `ErrorNotice`, `ParseResult<T>` accumulation pattern |
| FR23–FR25 — Landing & Navigation | `HeroSection`, `page.tsx`, `projectName` from parsed config |
| FR26–FR27 — Responsive | Tailwind responsive classes throughout all components |

**Non-Functional Requirements Coverage:**

| NFR | Addressed By |
|---|---|
| Server start < 3s | Pre-built standalone — no compile on `npx` run |
| UI render < 2s | Single `/api/data` fetch, module-level cache populated at startup |
| File parse < 1s | Synchronous startup read, lightweight parsing dependencies |
| Interaction < 100ms | Pure local React state — no network round-trips post-load |
| WCAG AA | ARIA patterns defined per component in UX spec; enforced in patterns |
| Cross-platform paths | `lib/pathUtils.ts` centralized normalization — mandatory per patterns |
| Multi-package-manager | npm `bin` field works with `npx`, `yarn dlx`, `pnpm dlx`, `bunx` |

### Implementation Readiness Validation ✅

**Decision Completeness:** All critical decisions documented with rationale. Core TypeScript types fully specified. CLI entry point pattern explicit and unambiguous.

**Structure Completeness:** Every file named. Every FR mapped to a specific file. No generic placeholders remain.

**Pattern Completeness:** 7 potential conflict points identified and resolved with concrete code examples and anti-patterns for each.

### Gap Analysis Results

**Critical Gaps:** None.

**Important Gap — `PhaseData` type (resolved here):**
`BmadData` references `PhaseData[]` but the shape was not fully specified. Added to type definitions:

```typescript
type PhaseData = {
  id: 'analysis' | 'planning' | 'solutioning' | 'implementation'
  name: string        // Display name: "Analysis", "Planning", etc.
  isOptional: boolean // true for Analysis phase only
  workflows: WorkflowData[]
}
```

**Implementation Note — progress computation:**
`stepsCompleted` is a string array read from planning document frontmatter. `totalSteps` must be derived from the corresponding workflow definition file (the step count in the workflow's `steps/` directory or metadata). The parser must cross-reference both data sources to compute step progress. Implementing agents must account for this two-source lookup in `lib/parser.ts`.

### Architecture Completeness Checklist

**✅ Requirements Analysis**
- [x] Project context thoroughly analyzed
- [x] Scale and complexity assessed (Medium)
- [x] Technical constraints identified
- [x] Cross-cutting concerns mapped (6 identified)

**✅ Architectural Decisions**
- [x] Critical decisions documented with rationale
- [x] Technology stack fully specified with initialization commands
- [x] Data flow and API contract defined
- [x] Performance considerations addressed architecturally

**✅ Implementation Patterns**
- [x] Naming conventions established (all elements)
- [x] Structure patterns defined
- [x] State management patterns specified
- [x] Error handling process patterns documented with examples

**✅ Project Structure**
- [x] Complete directory structure defined — all files named
- [x] Architectural layer boundaries established and enforced
- [x] Integration points and data flow mapped
- [x] All FRs mapped to specific files

### Architecture Readiness Assessment

**Overall Status: READY FOR IMPLEMENTATION**

**Confidence Level: High**

**Key Strengths:**
- Single responsibility per layer — CLI, server, parser, UI are cleanly separated
- No architectural ambiguity — every FR has a named file owner
- Typed data contract prevents integration drift between parser and UI
- Enforcement guidelines give AI agents explicit, checkable rules
- Pattern section prevents the 7 identified conflict points proactively

**Areas for Future Enhancement (Post-MVP):**
- Live file watching (Phase 2) — will require a WebSocket or SSE layer
- Documentation section routing (Phase 2) — will introduce Next.js App Router routes
- Copy-to-clipboard for `CommandBadge` (Phase 2) — minor component enhancement
- Zustand for state (Phase 2+) — only if tab/navigation complexity grows

### Implementation Handoff

**AI Agent Guidelines:**
- Follow all architectural decisions exactly as documented
- Use `@/types/bmad` for all shared types — never redefine locally
- Use `lib/pathUtils.ts` `normalizePath()` for all BMAD file paths — never raw `path.join()`
- Keep `fs` access strictly inside `src/lib/` — never in components or pages
- Return `ParseResult<T>` from all file readers — never throw

**First Implementation Story:**
```bash
npx create-next-app@latest bmad-method-ui \
  --typescript --tailwind --eslint --app --src-dir \
  --import-alias "@/*" --no-turbopack

npm install framer-motion open gray-matter js-yaml
npm install -D @types/js-yaml
```

Then configure `next.config.ts` with `output: 'standalone'` before any feature work begins.
