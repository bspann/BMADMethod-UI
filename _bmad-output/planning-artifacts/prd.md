---
stepsCompleted: ['step-01-init', 'step-02-discovery', 'step-02b-vision', 'step-02c-executive-summary', 'step-03-success', 'step-04-journeys', 'step-05-domain', 'step-06-innovation', 'step-07-project-type', 'step-08-scoping', 'step-09-functional', 'step-10-nonfunctional', 'step-11-polish', 'step-12-complete', 'step-e-01-discovery', 'step-e-02-review', 'step-e-03-edit']
lastEdited: '2026-03-03'
editHistory:
  - date: '2026-03-03'
    changes: 'Sprint Change Proposal: Modified FR6/FR7 for tab-based phase navigation; added FR28-FR30 for document content display; updated Product Scope MVP'
inputDocuments:
  - '_bmad-output/planning-artifacts/product-brief.md'
workflowType: 'prd'
classification:
  projectType: developer_tool
  domain: general
  complexity: medium
  projectContext: greenfield
briefCount: 1
researchCount: 0
brainstormingCount: 0
projectDocsCount: 0
---

# Product Requirements Document - BMADMethod-UI

**Author:** Brian
**Date:** 2026-03-02

## Executive Summary

BMAD Method UI is a locally-run web application that transforms the BMAD (Breakthrough Method of Agile AI-Driven Development) methodology from a CLI/documentation-only experience into an interactive visual dashboard. Installed via `npx bmad-method-ui`, it reads the user's local BMAD installation files and renders their actual workflows, phases, agents, and document chains as a navigable visual UI — eliminating the need to read raw YAML and markdown to understand or operate the methodology.

**The problem:** BMAD is a powerful AI-driven development framework with 4 phases, 15+ workflows, and multiple specialized agents, but its only interface is the CLI and raw documentation files. This creates an adoption barrier for non-technical builders and unnecessary friction for experienced developers.

**Target users:** Technical developers using AI coding agents (Claude Code, Cursor, Copilot, Windsurf, etc.), non-technical product builders using AI agents to build software, and teams evaluating BMAD for their organizations.

### What Makes This Special

BMAD Method UI is the first and only visual interface for BMAD. It reads the user's actual local BMAD project files and renders real workflow data — not a static demo, but a live reflection of their installation. Beyond a reference map, it tracks active workflow progress by reading `stepsCompleted` frontmatter from planning documents, making it a living project dashboard. Users see their entire methodology — and their current position within it — without opening a single file or running a CLI command.

**Distribution:** npm package (`developer_tool`) — Node.js 22+, zero-config, cross-platform (Mac/Windows/Linux), greenfield.

## Success Criteria

### User Success

- A new BMAD user understands the 4-phase methodology within 60 seconds of launching the UI
- Any user navigates to a specific workflow and finds its command, purpose, and output document without reading any YAML or markdown
- The UI accurately reflects the user's actual local BMAD installation — workflows, phases, agents, and document chains rendered from real project files
- The experience is polished and intuitive enough that the creator uses it as their primary BMAD navigation tool

### Business Success

- Organic adoption within the BMAD community — users install and return to it as part of their regular workflow
- GitHub stars and community engagement as secondary signal
- Quality drives adoption; no specific numeric targets

### Technical Success

- `npx bmad-method-ui` works reliably on Mac, Windows, and Linux
- Local server starts within 3 seconds; UI renders workflow data within 2 seconds
- Responsive and functional on desktop and mobile

### Measurable Outcomes

- Creator (Brian) uses it as their primary BMAD navigation tool post-launch
- Zero setup friction — works on first `npx` run with no configuration required

## Product Scope

### MVP — Phase 1

- `npx bmad-method-ui` entry point that starts a local Node.js server and auto-opens the browser
- BMAD installation detection from `process.cwd()`; no-install and malformed-file error screens
- Parse `_bmad/bmm/config.yaml` for project name and paths
- Interactive workflow dashboard — 4 phase tabs as primary navigation, selected phase displays workflow cards in main content area
- Workflow cards showing: command, purpose, agent, output document; generated documents render collapsible content sections with summaries
- Live workflow progress tracking — read `stepsCompleted` frontmatter from active planning documents, render step-by-step progress
- Two-level visualization: macro (methodology map) + micro (active workflow step progress)
- Landing/hero section with CTA to workflow map
- Cross-platform: Mac, Windows, Linux; responsive: desktop and mobile

### Growth — Phase 2

- Full documentation section with left sidebar navigation and per-workflow detail pages
- File watching / live reload when BMAD files change on disk
- Search across workflows and documentation
- Compatibility display (Claude Code, Cursor, Copilot, Windsurf, etc.)
- Quick Flow parallel track visualization

### Expansion — Phase 3

- Deep-link to specific workflows from CLI output
- Visual document chain — show how outputs feed into next workflow inputs
- Embedded quick-start guides per workflow
- Theme customization
- Multi-project support

## User Journeys

### Journey 1: Alex — The Developer Who Discovers BMAD

Alex is a senior developer who heard about BMAD from a colleague. He's been using AI coding agents but his process feels chaotic — no structure, context gets lost between sessions. He installs BMAD, reads some docs, but the methodology feels abstract. He wonders: "Where do I even start?"

He runs `npx bmad-method-ui` and a browser window opens. For the first time he sees BMAD's 4 phases as tabs across the top — Analysis, Planning, Solutioning, Implementation. He clicks the Planning tab and sees its workflow cards: the PRD workflow shows command `/bmad-bmm-create-prd`, agent PM, output `prd.md`. It clicks. He finally understands the flow.

**Resolution:** Alex has a mental model of BMAD in under 60 seconds and bookmarks the UI as his BMAD reference while working.

### Journey 2: Maya — The Non-Technical Builder

Maya has a product idea and has been using Claude to help build it, but she keeps getting lost — she doesn't know what to ask the AI, in what order, or what she's supposed to produce. A friend tells her about BMAD and says "just run `npx bmad-method-ui` after installing it."

She runs the command, the UI opens. YAML files would have meant nothing to her, but here she sees a clean dashboard: the Analysis tab is selected by default showing Brainstorming, Research, Product Brief as cards. Each card tells her exactly what command to run, what it does, and what she'll get. She tabs through each phase in order.

**Resolution:** Maya uses the UI as her personal BMAD guide, navigating phase by phase without needing to understand the underlying file structure.

### Journey 3: Sarah — The Engineering Lead Evaluating BMAD

Sarah is a CTO at a 10-person startup evaluating BMAD as a team methodology. She installs it locally and runs `npx bmad-method-ui`. In 5 minutes she sees the entire methodology: all 4 phases, all workflows, what each produces, which agents are involved. She screenshots the workflow map to share with her team.

**Resolution:** Sarah gets a complete picture of BMAD quickly enough to make an evaluation decision — no YAML files or docs required.

### Journey 4: Edge Case — No BMAD Installation

A curious developer sees `npx bmad-method-ui` mentioned on social media and runs it without having BMAD installed. The local server starts but detects no BMAD installation in the current directory.

The UI displays: **"No BMAD installation found. To use BMAD Method UI, first install BMAD in your project. Visit [BMAD GitHub] to get started."** — with a direct link and install instructions.

**Resolution:** User is not left confused and knows exactly what to do next.

### Journey 5: Edge Case — Malformed BMAD Files

A developer manually upgraded their BMAD installation and accidentally corrupted a config file. They run `npx bmad-method-ui`; the UI detects parsing errors.

The UI displays: **"Your BMAD installation has configuration errors. Please re-run the BMAD installer to restore your configuration."** — listing the specific file(s) that failed to parse.

**Resolution:** User gets actionable guidance and knows which files are affected rather than a blank or broken UI.

## Innovation & Novel Patterns

### Detected Innovation Areas

**1. First Visual UI for an AI Development Methodology**
No existing tool provides a visual interface for navigating an AI-driven development methodology. BMAD Method UI creates a new product category: the methodology dashboard. Users no longer need to read YAML, markdown, or CLI output to understand or navigate their process.

**2. Live Local File Rendering**
The UI reads the user's actual local BMAD installation files and renders them dynamically — a live mirror of the user's real setup, not a static demo. Changes to BMAD configuration reflect in the UI.

**3. Active Workflow Progress Tracking**
The UI reads `stepsCompleted` frontmatter from active planning documents and renders live step progress. A user on Step 4 of 13 in their PRD workflow sees exactly that — transforming the UI from a reference tool into a living project dashboard.

**4. Two-Level Methodology Visualization**
- **Macro:** 4-phase methodology map — all phases, workflows, agents, outputs
- **Micro:** Drill into any active workflow to see individual stages and current progress

### Market Context

No known tool provides a local, live-rendered visual dashboard for an AI development methodology. The closest analogues are static documentation sites (Docusaurus, Nextra) that don't read live project state. This is a new pattern in developer tooling.

### Risk Mitigation

- **File watching complexity:** Read-on-launch for MVP; live file watching deferred to Phase 2
- **BMAD schema changes:** UI must gracefully handle unknown fields/structures as BMAD evolves
- **Cross-platform paths:** Windows (`\`) and POSIX (`/`) path handling explicitly tested

## Developer Tool Requirements

### Distribution & Entry Point

- **Runtime:** Node.js 22+
- **Framework:** Next.js 15, App Router, TypeScript, Tailwind CSS v4, Framer Motion
- **Primary:** `npx bmad-method-ui` — no install required, always latest
- **Secondary:** `npm install -g bmad-method-ui` for persistent global install
- **Package managers:** `npx`, `yarn dlx`, `pnpm dlx`, `bunx`
- **Registry:** npm public registry; package name `bmad-method-ui` (to be confirmed)
- **Behavior on launch:** auto-detect available port from 3000, auto-open default system browser

### BMAD File Discovery

- Detect BMAD installation by checking for `_bmad/` directory in `process.cwd()`
- If not found: render no-install guidance screen (FR20)
- Parse `_bmad/bmm/config.yaml` for project name and configured paths
- Discover workflow files from `_bmad/bmm/workflows/**`
- Read frontmatter from `_bmad-output/planning-artifacts/` for workflow progress
- On YAML parse error: display per-file error messages, continue rendering valid content

### Implementation Constraints

- Zero configuration required — works on first `npx` run
- No backend, no auth, no database — pure local file reading + Next.js rendering
- Cross-platform file path handling (Windows and POSIX)
- Graceful degradation on partial installations — render available content, not blank screen
- IDE integration out of scope for MVP

## Functional Requirements

### BMAD Installation Discovery

- FR1: The system detects whether a valid BMAD installation exists in `process.cwd()`
- FR2: The system parses `_bmad/bmm/config.yaml` to extract project name and configured paths
- FR3: The system discovers all workflow definition files from `_bmad/bmm/workflows/**`
- FR4: The system detects and reports specific files that fail to parse
- FR5: The system renders valid content from a partial BMAD installation

### Methodology Visualization

- FR6: Users view all 4 BMAD phases as selectable tabs, with the selected phase's workflows displayed in the main content area
- FR7: Users select a phase tab to see its contained workflows displayed as cards below
- FR8: Users view each workflow's command, purpose, assigned agent, and output document
- FR9: Users navigate between phases without page reload
- FR10: Users identify the Quick Flow parallel track as a distinct workflow path

### Live Workflow Progress Tracking

- FR11: The system reads `stepsCompleted` frontmatter from active planning documents
- FR12: Users view the current step and total steps for any active workflow
- FR13: Users see which steps are completed, in-progress, and remaining in an active workflow
- FR14: The system displays progress for multiple active planning documents simultaneously

### Local Server & Entry Point

- FR15: Users launch the UI by running `npx bmad-method-ui` from their project directory
- FR16: Users install the tool globally via `npm install -g bmad-method-ui`
- FR17: The system auto-detects an available local port starting from 3000
- FR18: The system auto-opens the user's default browser when the server is ready
- FR19: The tool runs via `npx`, `yarn dlx`, `pnpm dlx`, and `bunx`

### Error & Guidance States

- FR20: Users without a BMAD installation see a guidance screen with install instructions and a link to the BMAD GitHub repository
- FR21: Users with malformed BMAD files see an error screen listing affected files with instructions to re-run the BMAD installer
- FR22: Users access the UI for valid content even when some BMAD files fail to parse

### Landing & Navigation

- FR23: Users view a landing/hero section communicating BMAD's value proposition
- FR24: Users navigate from the hero section to the workflow map via a CTA
- FR25: Users view the project name sourced from their BMAD config

### Document Content Display

- FR28: Users view generated document content inside workflow cards as collapsible sections with summaries
- FR29: The system parses markdown document body into sections (heading + content blocks) for display
- FR30: Users expand a document section to see its full content, or view a short summary in collapsed state

### Responsive Experience

- FR26: Users access all core functionality on desktop browsers
- FR27: Users access all core functionality on mobile browsers

## Non-Functional Requirements

### Performance

- Local server ready to serve requests within 3 seconds of `npx bmad-method-ui` invocation
- Initial page load and workflow map render completes within 2 seconds on localhost
- BMAD file discovery and parsing completes within 1 second for a typical installation
- UI interactions (phase switching, card expansion) respond within 100ms

### Accessibility

- UI meets WCAG 2.1 Level AA for all core workflows
- All interactive elements are keyboard navigable
- Phase colors supplemented with text labels — color is not the sole information carrier
- Color contrast ratios meet AA standards across the dark theme

### Compatibility

- Runs on Node.js 22+
- Functions correctly on macOS, Windows 10+, and Linux (Ubuntu 20.04+)
- UI renders correctly in Chrome, Firefox, Safari, and Edge (current stable versions)
- Works with `npx`, `yarn dlx`, `pnpm dlx`, and `bunx` package runners
- Handles both Windows (`\`) and POSIX (`/`) file path separators
