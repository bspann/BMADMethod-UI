# Product Brief: BMAD Method UI

## Product Vision

Build an interactive web application that serves as the public-facing site for the BMAD Method (Breakthrough Method of Agile AI-Driven Development). The UI visually showcases BMAD's 4-phase workflow, making it easy for developers and non-technical builders to understand the methodology, explore each phase and workflow, and get started using BMAD with their preferred AI coding tool.

The design and layout are inspired by [Design-OS](https://buildermethods.com/design-os) — a dark-themed, modern documentation site with an interactive workflow visualization as its centerpiece.

## Problem Statement

BMAD Method is a powerful AI-driven development framework, but its workflow structure (4 phases, 15+ workflows, multiple agents, document outputs) is complex to grasp from documentation alone. There is no visual, interactive way to explore the methodology. Users need to read YAML files and markdown docs to understand the flow, which creates a barrier to adoption.

## Target Users

1. **Technical builders** — Developers using AI coding agents (Claude Code, Cursor, Copilot, Windsurf, etc.) who want a structured methodology for building software with AI
2. **Non-technical product builders** — People with product vision who want to use AI agents to build software but need a guided process
3. **Teams evaluating BMAD** — Engineering leads or CTOs exploring BMAD for their organizations

## Core Value Proposition

A visually compelling, interactive website that makes BMAD's methodology immediately understandable. Users can explore the 4 phases, drill into individual workflows, see what agents are involved, and understand the document chain that flows through the process — all without reading raw YAML or markdown.

## Key Features

### 1. Interactive Workflow Map (Primary Feature)
- Visual representation of BMAD's 4 phases as a connected stepper/tab interface
- Phase 1: Analysis (Optional) — Brainstorming, Research, Product Brief
- Phase 2: Planning — PRD, UX Design
- Phase 3: Solutioning — Architecture, Epics & Stories, Readiness Check
- Phase 4: Implementation — Sprint Planning, Story Creation, Dev, Code Review, Retrospective
- Quick Flow parallel track for small/well-understood work
- Click any phase to expand and see its workflows as interactive cards
- Each workflow card shows: command name, purpose, output document, agent involved
- Visual arrows/connections showing document flow between workflows
- Color-coded phases for visual distinction

### 2. Landing Page / Hero
- Bold headline communicating BMAD's value (AI-driven agile development)
- Subtitle explaining the agent-based, document-driven approach
- CTA buttons: "Explore the Workflow" (scrolls to map), "View on GitHub", "Get Started"
- The interactive workflow map is embedded directly on the landing page

### 3. Documentation Section
- Left sidebar navigation (similar to Design-OS)
- Sections: Getting Started, Phases (Analysis, Planning, Solutioning, Implementation), Quick Flow, Reference (Agents, Context Management)
- Each workflow has its own detail page showing: description, agent, inputs, outputs, CLI command
- Content sourced from BMAD's existing documentation

### 4. Compatibility Display
- Section showing BMAD works with all major AI coding tools
- Logos/icons for: Claude Code, Cursor, Copilot, Windsurf, Aider, and other CLI-based LLM tools
- Emphasis that BMAD is tool-agnostic

### 5. Features/Benefits Section
- Agent-based development with specialized roles
- Documentation-driven (docs as source of truth, code as derivative)
- Scale-adaptive (bug fixes to enterprise systems)
- Free and open source
- Works with any AI coding agent

## Design Direction

- **Theme**: Dark (near-black backgrounds like `#0a0a0a`, light text)
- **Inspiration**: Design-OS at buildermethods.com/design-os
- **Layout**: Full-width hero, centered content, left sidebar for docs
- **Colors**: Phase-specific accent colors (e.g., blue for Analysis, green for Planning, orange for Solutioning, purple for Implementation)
- **Typography**: Clean, modern sans-serif
- **Interactions**: Smooth transitions when switching phases, hover effects on workflow cards, animated connections between workflow steps

## Tech Stack

- **Next.js 15** (App Router) with TypeScript
- **Tailwind CSS v4** for styling
- **Framer Motion** for animations and transitions
- Static site — no backend, no database, no authentication
- Content can be hardcoded or loaded from local data files

## Non-Goals (Out of Scope)

- The UI does NOT execute BMAD commands — it is informational/educational only
- No user accounts, authentication, or user-generated content
- No real-time collaboration features
- No API integrations
- No CMS — content is managed in code

## Success Metrics

- Users can understand BMAD's 4-phase workflow within 60 seconds of landing on the site
- All 15+ workflows are explorable through the interactive map
- The site loads fast (static, no server-side data fetching)
- Responsive on mobile and desktop

## BMAD Workflow Data Reference

### Phase 1: Analysis (Optional)
| Workflow | Command | Purpose | Output |
|----------|---------|---------|--------|
| Brainstorming | `bmad-brainstorming` | Guided ideation with coaching | `brainstorming-report.md` |
| Research | `bmad-bmm-research` | Validate assumptions | Research findings |
| Product Brief | `bmad-bmm-create-product-brief` | Capture strategic vision | `product-brief.md` |

### Phase 2: Planning
| Workflow | Command | Purpose | Output |
|----------|---------|---------|--------|
| PRD | `bmad-bmm-create-prd` | Define requirements | `PRD.md` |
| UX Design | `bmad-bmm-create-ux-design` | Design user experience | `ux-spec.md` |

### Phase 3: Solutioning
| Workflow | Command | Purpose | Output |
|----------|---------|---------|--------|
| Architecture | `bmad-bmm-create-architecture` | Technical decisions | `architecture.md` + ADRs |
| Epics & Stories | `bmad-bmm-create-epics-and-stories` | Break into tasks | Epic files with stories |
| Readiness Check | `bmad-bmm-check-implementation-readiness` | Gate check | PASS/CONCERNS/FAIL |

### Phase 4: Implementation
| Workflow | Command | Purpose | Output |
|----------|---------|---------|--------|
| Sprint Planning | `bmad-bmm-sprint-planning` | Initialize tracking | `sprint-status.yaml` |
| Create Story | `bmad-bmm-create-story` | Prepare next story | `story-[slug].md` |
| Dev Story | `bmad-bmm-dev-story` | Implement story | Code + tests |
| Code Review | `bmad-bmm-code-review` | Validate quality | Approval or feedback |
| Course Correct | `bmad-bmm-correct-course` | Handle changes | Updated plan |
| Automate | `bmad-bmm-automate` | Generate test suite | E2E test suite |
| Retrospective | `bmad-bmm-retrospective` | Review completion | Lessons learned |

### Quick Flow (Parallel Track)
| Workflow | Command | Purpose | Output |
|----------|---------|---------|--------|
| Quick Spec | `bmad-bmm-quick-spec` | Define ad-hoc changes | `tech-spec.md` |
| Quick Dev | `bmad-bmm-quick-dev` | Implement from spec | Code + tests |

### Context Management
- `project-context.md` — Acts as a constitution guiding all workflows
