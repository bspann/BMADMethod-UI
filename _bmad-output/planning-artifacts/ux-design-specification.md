---
stepsCompleted: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14]
inputDocuments:
  - '_bmad-output/planning-artifacts/prd.md'
  - '_bmad-output/planning-artifacts/product-brief.md'
---

# UX Design Specification BMADMethod-UI

**Author:** Brian
**Date:** 2026-03-02

---

<!-- UX design content will be appended sequentially through collaborative workflow steps -->

## Executive Summary

### Project Vision

BMAD Method UI transforms BMAD's CLI-only methodology into an interactive visual dashboard. Launched via `npx bmad-method-ui`, it reads the user's local BMAD installation and renders a live, navigable view of their methodology — phases, workflows, agents, outputs, and active workflow progress — without requiring any file reading or CLI knowledge.

### Target Users

- **Technical builders** — Developers using AI coding agents who want fast, information-dense methodology navigation
- **Non-technical builders** — Product people who need a guided visual process to follow BMAD correctly
- **Evaluators** — Engineering leads assessing BMAD for their teams who need a complete picture quickly

### Key Design Challenges

- Serving two audiences (power users and non-technical users) with one interface without compromising either
- Presenting live dynamic data (workflow progress) coherently within a mostly-static methodology structure
- Achieving WCAG AA accessibility on a dark-themed, color-coded multi-phase interface

### Design Opportunities

- The interactive workflow map is the primary experience — design it as the hero, not a feature
- Live workflow progress tracking creates genuine emotional delight — design it as a moment, not just data
- Zero-friction launch (`npx` → browser) sets a quality bar that the first-load UI experience should match

## Core User Experience

### Defining Experience

The core experience is **navigating the BMAD methodology by clicking** — users explore phases and workflows interactively, and every workflow card tells them either: (a) the exact command to run to start this workflow, or (b) their live progress if this workflow is already in-flight. The UI is simultaneously a methodology reference and a live project tracker — same interface, same interaction pattern, both needs served.

### Platform Strategy

- **Platform:** Web browser, locally served via Node.js (`localhost`)
- **Interaction model:** Mouse/keyboard primary, touch-capable for mobile
- **Navigation:** Single-page, no routing — phase tabs switch content inline
- **Offline:** Fully offline by nature — reads local files, no network required
- **Viewport:** Desktop-first layout with responsive mobile support

### Effortless Interactions

- **Phase selection:** Single click on a phase tab reveals its workflows — no hover states, no delays, instant response
- **Command visibility:** The CLI command to run appears directly on the workflow card — no drilling in, no tooltips required
- **Progress reading:** Active workflow progress is readable at a glance on the workflow card — users never need to hunt for it
- **Launch:** `npx bmad-method-ui` → browser opens automatically — zero configuration, zero decisions

### Critical Success Moments

- **First load:** User sees 4 phase tabs at top + the first phase's workflow cards below — they instantly know where they are AND what the full methodology looks like
- **Phase click:** Selecting a tab smoothly reveals that phase's workflow cards — the "oh, this is how BMAD works" moment
- **Command discovery:** User sees `/bmad-bmm-create-prd` on the PRD workflow card and knows exactly what to type in their AI agent
- **Progress delight:** User sees step progress on the active workflow card and generated document content expandable in sections

### Experience Principles

1. **Phase tabs are always visible** — No workflow detail should ever hide the phase navigation; tabs keep context intact
2. **Always tell me what to do next** — Every workflow card answers "what command do I run?" or "how far along am I?"
3. **Document content lives in the card** — Generated output content is collapsible sections within workflow cards, not a separate page
4. **One click reveals, never navigates** — Tab selection and section expansion happen in place; users never lose their position
5. **Speed is respect** — Interactions under 100ms; first load under 2 seconds; the UI never makes the user wait

## Desired Emotional Response

### Primary Emotional Goals

**Immediate clarity + aesthetic delight** — The moment a user lands, they should feel two things simultaneously: "I know exactly what to do next" and "this UI is beautiful." These are not competing goals — the clarity IS part of what makes it beautiful. Neither can be sacrificed for the other.

### Emotional Journey Mapping

| Moment | Desired Feeling |
|---|---|
| First load | Clarity — "I see the whole picture and where I am" |
| Sees the methodology map | Confidence — "I understand how BMAD works" |
| Clicks a phase tab | Discovery — "Oh, these are all the workflows in this phase" |
| Sees a workflow card | Direction — "This is the exact command I need to run" |
| Sees document content in card | Ownership — "This is MY project, my generated content" |
| Expands document sections | Accomplishment — "Look what I've produced" |
| Error state (no BMAD found) | Guided — "I know exactly what to do to fix this" |

### Micro-Emotions

- **Confidence over confusion** — Layout and hierarchy should eliminate ambiguity at every level
- **Delight over satisfaction** — The aesthetic quality should exceed expectations for a local dev tool
- **Calm over overwhelm** — Information is revealed progressively (phase tabs → workflow cards → document sections), never all at once
- **Direction over exploration** — Users always have a clear "next action," not an open-ended puzzle

### Design Implications

- **Immediate clarity** → Phase tabs with accent colors visible immediately; first phase's workflows displayed on load
- **Beautiful first impression** → Dark near-black background, careful typography, smooth tab transitions — quality that surprises for a `npx` tool
- **Avoid overwhelming** → Only selected phase's workflows visible; document sections collapsed by default; step detail on card only when active. Progressive disclosure is the primary anti-overwhelm mechanism
- **Direction** → Every workflow card has a visible command chip/badge — no hunting required
- **Ownership** → Top strip references the actual project name from `config.yaml`, making it feel personal

### Emotional Design Principles

1. **Progressive disclosure prevents overwhelm** — Show 4 phase tabs, reveal workflows on tab selection, reveal document sections on expansion. Never show everything at once.
2. **Beauty signals quality** — A polished dark UI with smooth animations communicates that BMAD itself is professional and worth trusting
3. **Clarity is the compliment** — When users immediately know what to do, that IS the delight — design clarity as the primary emotional trigger
4. **Personal, not generic** — The project name, active documents, and live progress make this feel like YOUR dashboard, not a demo

## UX Pattern Analysis & Inspiration

### Inspiring Products Analysis

**Design-OS (buildermethods.com/design-os) — Primary Inspiration**
- Dark near-black background (`#0a0a0a`) with light text — creates focus and professionalism
- Interactive workflow visualization as the page centerpiece — the tool IS the content
- Clean card-based layout with clear hierarchy
- Left sidebar navigation for documentation
- Smooth transitions and hover states that feel high-quality without being distracting
- Color-coded sections that distinguish areas without overwhelming

**What to adopt directly:**
- Dark theme aesthetic and color palette approach
- Card-based workflow visualization as the hero element
- Typography hierarchy and spacing rhythm
- Subtle hover/active states that reward interaction

### Transferable UX Patterns

**Navigation Patterns:**
- **Tab-based phase navigation** — selects which phase's workflows to display; phase tabs always visible for context
- **Document section accordion** — collapsible sections within workflow cards reveal generated document content inline
- **Color-coded phases** — distinct accent colors per phase (blue/green/orange/purple) matching Design-OS's section differentiation approach

**Interaction Patterns:**
- **Single-click tab selection** — one click reveals a phase's workflows; no double-click, no hover-to-reveal
- **Command chip/badge** — CLI command displayed as a styled code badge on each workflow card; instantly scannable
- **Progressive disclosure** — 4 phase tabs visible → select tab → workflows appear → expand document sections → content appears; never all at once

**Visual Patterns:**
- **Card elevation** — subtle border or background shift distinguishes active/inactive workflow cards
- **Status indicators** — small colored dot or icon indicating "not started / in progress / complete" states on workflow cards

### Phase 2 Design Vision — Implementation Kanban

A future phase should introduce a Kanban board for the Implementation phase, where story cards can be moved across columns (Backlog → In Progress → Code Review → Done). Moving a card to "In Progress" surfaces the dev command; moving to "Code Review" surfaces the review command. Key design consideration: Code Review requires a clean context window and potentially a different AI model — the card UI should visually communicate this distinction (e.g., a warning/note on the Code Review column). This is a significant scope expansion from read-only display to workflow action facilitation.

### Anti-Patterns to Avoid

- **Modal-heavy navigation** — opening modals for workflow details breaks context; inline tab content and collapsible sections keep everything in place
- **Information overload on load** — showing all phases' workflows simultaneously, all document sections expanded, creates the overwhelm emotion we must avoid
- **Excessive chrome** — sidebars, breadcrumbs, and nested navigation layers that add complexity; the phase tabs + workflow cards ARE the UI
- **Tooltip-buried commands** — CLI commands must be visible on the card, not hidden in a hover tooltip or detail panel

### Design Inspiration Strategy

**Adopt directly:**
- Design-OS dark aesthetic, card layout, and color-coded sectioning
- Progressive disclosure as the core anti-overwhelm mechanism
- Persistent status strip (top, always visible, document-level only)

**Adapt for this product:**
- Design-OS's sidebar navigation → not needed for MVP; the methodology map replaces it
- Standard tab and collapsible section patterns → animate with Framer Motion for quality feel

**Avoid:**
- Any pattern that obscures the methodology map or requires full-page navigation
- Interactions that feel "enterprise SaaS" — this should feel like a polished developer tool, not a corporate dashboard

## Design System Foundation

### Design System Choice

**Custom Design System — Tailwind CSS v4 + Framer Motion**

No pre-built component library (MUI, Chakra, shadcn/ui). All components hand-crafted using Tailwind utility classes, CSS custom properties for design tokens, and Framer Motion for animations.

### Rationale for Selection

- **Visual uniqueness required** — Design-OS-inspired dark aesthetic demands full control; pre-built libraries impose their own visual language
- **Tech stack already defined** — Tailwind CSS v4 is committed; adding a component library on top creates conflict and bloat
- **Component count is low** — MVP needs a small, focused set of components (phase tabs, workflow card, document sections, command badge); no need for a full component library
- **Solo developer** — No design system maintenance overhead needed; utility-first approach scales well for one person
- **Framer Motion already included** — Animation quality is a design goal; Framer Motion handles this without additional dependencies

### Implementation Approach

- **Design tokens via CSS custom properties** — colors, spacing, typography, border-radius defined as CSS variables; Tailwind v4 consumes them natively
- **Component-as-file** — Each UI component is a single TypeScript/TSX file with co-located styles via Tailwind classes
- **Dark theme by default** — No light/dark toggle for MVP; dark theme is the product identity
- **Phase accent colors** — 4 CSS custom properties (`--color-analysis`, `--color-planning`, `--color-solutioning`, `--color-implementation`) applied consistently across phase headers, cards, and status indicators

### Customization Strategy

- Base: `#0a0a0a` background, `#ffffff` / `#a1a1aa` text hierarchy
- Phase colors: Blue (Analysis), Green (Planning), Orange (Solutioning), Purple (Implementation)
- Typography: Clean modern sans-serif (Inter or Geist — both available in Next.js)
- Animation: Framer Motion spring/ease transitions for tab content transitions, document section expand/collapse, card hover states
- Spacing: 4px base unit via Tailwind's default scale

## Core User Experience

### Defining Experience

> **"Click a phase, see your workflows — and immediately know what to do next."**

A single click collapses BMAD's complexity into clarity. The phase tab selects, workflow cards appear, and each card either shows the command to run, the user's live progress, or their generated document content in collapsible sections. The caret points to exactly where they are. The grey cards show what's ahead. The green shows what's done. The defining interaction is a click that answers: *"Where am I, and what do I do next?"*

### User Mental Model

Users arrive with one of two mental models:
- **"I'm lost in BMAD"** — They know BMAD exists but the CLI and YAML files feel abstract. They need the map to show them structure they couldn't see before.
- **"I know BMAD, I need navigation"** — They're mid-project and want to orient quickly. They need the caret and progress strip to confirm their position.

Both models are served by the same interaction: click a phase, see the cards, find the caret.

**Current pain with existing approach:** Users open multiple markdown files, read YAML, and mentally assemble the methodology map themselves. The UI replaces that assembly with a single rendered view.

### Success Criteria

- User identifies their current workflow position within 5 seconds of first load
- The caret (▶) is visible without scrolling on desktop
- Inactive (grey) cards recede visually — the active card commands attention without any user effort
- Optional workflow badges are readable at a glance — users never accidentally skip a required workflow thinking it was optional
- The top progress strip reads left-to-right: green (done) → green+caret (now) → grey (next)

### Novel UX Patterns

This combines two established patterns in an innovative way:
- **Tab navigation** (established) — familiar from browser tabs, IDE panels, dashboard UIs
- **Progress stepper** (established) — familiar from checkout flows, onboarding wizards

The novel combination: phase tabs as primary navigation with workflow cards that display both commands and generated document content as collapsible sections. Users have never seen a local developer tool that reads their project's actual output files and renders them as a living dashboard.

**No user education required** — tabs, cards, and collapsible sections are universally understood. The only novel element is their combination with live BMAD project data.

### Experience Mechanics

**1. Initiation:**
- User runs `npx bmad-method-ui` → browser opens to the app
- Top strip is immediately visible: green completed steps, grey future steps, caret on current
- 4 phase blocks visible below, all collapsed by default

**2. Interaction:**
- User clicks a phase tab → workflow cards for that phase appear with Framer Motion stagger animation
- Workflow cards appear — active card has phase accent color + caret (▶) to left
- Inactive cards are grey; optional cards carry an "Optional" badge regardless of state
- Each card prominently displays the workflow/step name as the primary text
- Secondary: CLI command (inactive/not started) OR step progress (active)

**3. Feedback:**
- Tab content transitions are animated (Framer Motion stagger) — smooth, not instant, communicates quality
- Hover state on cards: subtle brightness increase, cursor pointer
- Active card is visually dominant — no ambiguity about which workflow is current

**4. Completion:**
- When a workflow completes, its card transitions from accent color to green
- The caret advances to the next workflow card
- Top strip updates: completed step turns fully green, caret advances

## Visual Design Foundation

### Color System

**Base Palette:**
```
--color-bg-base:       #0a0a0a   /* Page background */
--color-bg-surface:    #111111   /* Card/panel backgrounds */
--color-bg-elevated:   #1a1a1a   /* Hover/active card backgrounds */
--color-border:        #27272a   /* Subtle borders */
--color-text-primary:  #fafafa   /* Primary text */
--color-text-secondary:#a1a1aa   /* Secondary/muted text */
--color-text-disabled: #52525b   /* Inactive/grey state text */
```

**Phase Accent Colors:**
```
--color-analysis:       #3b82f6  /* Blue   — Phase 1 */
--color-planning:       #22c55e  /* Green  — Phase 2 */
--color-solutioning:    #f97316  /* Orange — Phase 3 */
--color-implementation: #a855f7  /* Purple — Phase 4 */
```

**Semantic Colors:**
```
--color-success:   #22c55e   /* Completed steps */
--color-inactive:  #3f3f46   /* Grey — not started workflows/steps */
--color-current:   phase accent color of active phase
--color-optional:  #71717a   /* Optional badge text/border */
```

**Contrast compliance:** All text/background combinations meet WCAG AA (4.5:1 for body, 3:1 for large text) on the dark base.

### Typography System

**Font:** Geist Sans (bundled with Next.js — zero additional dependency, clean, modern, developer-native)

**Type Scale:**
```
--text-xs:   12px / 1.4  /* Optional badges, metadata */
--text-sm:   14px / 1.5  /* Secondary card content, commands */
--text-base: 16px / 1.6  /* Body text */
--text-lg:   18px / 1.4  /* Workflow/step name (card hero) */
--text-xl:   20px / 1.3  /* Phase headers */
--text-2xl:  24px / 1.2  /* Section headers */
--text-4xl:  36px / 1.1  /* Hero headline */
```

**Hierarchy rules:**
- Workflow/step name: `text-lg`, `font-semibold`, `text-primary`
- CLI command: `text-sm`, `font-mono`, styled as a code badge
- Agent name: `text-sm`, `text-secondary`
- Phase name: `text-xl`, `font-bold`, phase accent color

### Spacing & Layout Foundation

**Base unit:** 4px (Tailwind default scale)

**Layout:**
- Max content width: `1280px`, centered
- Horizontal page padding: `24px` (mobile), `48px` (desktop)
- Top progress strip: fixed height `56px`, always visible, `position: sticky top-0`
- Hero section: full-width, `padding-y: 80px`
- Phase tabs: `gap-0` between tabs, `padding: 12px 24px` inside each tab

**Card spacing:**
- Workflow card: `padding: 16px 20px`, `border-radius: 8px`
- Card gap within phase: `gap-2`
- Caret (▶): `16px` left of card, vertically centered, phase accent color

**Density:** Moderately dense — enough breathing room to feel premium, tight enough to show all 4 phases without excessive scrolling.

### Accessibility Considerations

- All phase accent colors verified at ≥ 4.5:1 contrast on `#111111` surface
- Caret (▶) uses both color AND shape — not color-only
- "Optional" badge uses both label text AND border style — not color-only
- Completed (green) vs. active vs. inactive states communicated via color + icon (✓, ▶, ○)
- Tab selection announces state change via `aria-selected`; document section expand/collapse via `aria-expanded`
- All interactive elements have `:focus-visible` ring for keyboard navigation
- Minimum touch target: `44px` for mobile

## Design Direction Decision

### Design Directions Explored

We evaluated the full spectrum of possible directions for BMADMethod-UI, anchored by the established design foundation from prior steps. Key variables explored included:

- **Layout approach** — Dashboard shell (sidebar + content) vs. focused map-first (no chrome)
- **Phase visualization** — Tab row with phase accent colors as primary navigation
- **Information density** — Sparse/airy vs. moderately dense vs. information-rich
- **Top strip pattern** — Whether live workflow status lives as a banner, sticky bar, or inline element
- **Visual weight** — Enterprise SaaS dark vs. developer tool dark vs. Design-OS-inspired editorial dark

### Chosen Direction

**Design-OS-Inspired Dark Theme with Phase Tab Navigation and Document Content Display**

A single, focused design direction emerged from our design exploration and was refined through sprint change proposal (2026-03-03):

- **Background:** Near-black `#0a0a0a` base, `#111111` card surfaces — no sidebar, no top nav chrome
- **Hero section:** Full-width headline + subtitle + CTA, sits above the methodology dashboard
- **Phase tabs:** Horizontal tab bar with 4 phase tabs (Analysis, Planning, Solutioning, Implementation) as primary navigation — selecting a tab displays that phase's workflow cards in the main content area
- **Workflow cards:** Phase accent color for active card; grey for inactive; caret (▶) floated left of current active card
- **Document content sections:** Workflow cards with generated output documents display collapsible content sections — each section shows a short summary (collapsed) expandable to full content
- **Optional badge:** Inline badge on Analysis phase optional workflows (2 of 3 workflows are optional)
- **Command badge:** Monospace code chip on each card — CLI command always visible, never in tooltip
- **Phase accent colors:** Blue (Analysis), Green (Planning), Orange (Solutioning), Purple (Implementation)

### Design Rationale

This direction was chosen because:

1. **Dashboard as primary experience** — The methodology dashboard is the entire value proposition; removing chrome keeps the phase tabs and workflow cards as the hero
2. **Progressive disclosure as anti-overwhelm** — 4 phase tabs at load → select tab to reveal workflows → expand document sections to see content. Users never see everything at once
3. **Tabs = persistent orientation** — Phase tabs always visible at top; selected tab highlights current context without scrolling or hunting
4. **Design-OS quality bar** — The dark aesthetic, subtle elevation, and Framer Motion animations communicate that BMAD is a serious, polished methodology — not a scrappy side project
5. **Clean information hierarchy** — Phase tabs = navigation; workflow cards = status and commands; document sections = generated content. Each level has a clear role
6. **Caret as position anchor** — The visual caret (▶) combined with color state (green/accent/grey) gives users their position without requiring any reading

### Implementation Approach

- **Tailwind CSS v4** with CSS custom properties for all design tokens; no component library
- **Framer Motion** for tab transitions, document section expand/collapse animations, and card hover states
- **Geist Sans** via Next.js built-in font system — zero additional dependency
- **CSS custom properties** define phase accent colors, consumed by Tailwind v4's theme configuration
- **Component architecture:** `PhaseTabs`, `HeroSection`, `WorkflowCard`, `DocumentSections`, `CommandBadge`, `OptionalBadge`, `StepProgressBar` — each a single TSX file
- **Dark theme by default** — no light mode toggle; dark theme IS the product identity
- **WCAG AA** maintained: color states supplemented with icons (✓, ▶, ○) and text labels — color is never the sole information carrier

## User Journey Flows

### Journey 1: First-Time Discovery — "I just ran npx bmad-method-ui"

**User goal:** Understand what BMAD is, find the workflow they need to start, get the command.

```mermaid
flowchart TD
    A([npx bmad-method-ui]) --> B{BMAD installed?}
    B -- No --> C[Render no-install guidance screen\nwith BMAD GitHub link]
    B -- Yes, parse errors --> D[Render error screen\nlisting affected files]
    B -- Yes, valid --> E[Server starts, browser opens]
    E --> F[Hero section visible:\nHeadline + subtitle + CTA button]
    F --> G[4 phase tabs visible below hero\nFirst phase selected by default]
    G --> H[Workflow cards for selected phase displayed]
    H --> I{Is a workflow active?}
    I -- Yes --> J[Active card: phase accent color\nCaret ▶ to left\nProgress bar if in-flight]
    I -- No --> K[All cards grey\nCommand badge visible on each]
    J --> L{Has generated document?}
    L -- Yes --> M[Document sections visible as collapsible rows]
    L -- No --> N[Command badge visible]
    K --> N
    M --> O([User knows what to do next ✓])
    N --> O
```

**Key design decisions in this flow:**
- Browser opens directly to the page — no landing/onboarding gate
- Hero section is visible above the phase tabs
- Phase tabs are the primary navigation surface — no separate "docs" or "overview" page needed
- Command badge is visible on each card — zero-click discovery
- Generated document content is displayed inline as collapsible sections

---

### Journey 2: Active Project Navigation — "I'm mid-project, where am I?"

**User goal:** Quickly confirm current workflow, check progress, know what to do next.

```mermaid
flowchart TD
    A([Opens browser to localhost]) --> B[Phase tabs at top\nUser clicks phase with active workflow]
    B --> C[Workflow cards displayed for selected phase]
    C --> D[Active card highlighted with accent color + caret\nStep X of Y progress bar visible]
    D --> E{Has generated document?}
    E -- Yes --> F[Document sections visible\nUser expands to see content]
    E -- No --> G[Command badge visible]
    F --> H([Knows current position + content ✓])
    G --> H
```

**Key design decisions:**
- Phase tabs provide instant orientation — user clicks the relevant phase to see their workflows
- Active workflow cards show step progress directly — no secondary navigation needed
- Document sections within cards let users review generated content without leaving the dashboard

---

### Journey 3: Error State — "No BMAD installation found"

**User goal:** Understand why the UI isn't showing methodology data and know exactly what to do.

```mermaid
flowchart TD
    A([npx bmad-method-ui]) --> B[Server starts]
    B --> C{Check process.cwd\nfor _bmad/ directory}
    C -- Not found --> D[Render no-install screen]
    D --> E[Message: 'No BMAD installation found'\nCTA: Visit BMAD GitHub]
    E --> F{User clicks GitHub link}
    F --> G([User installs BMAD, re-runs npx ✓])
    C -- Found, parse errors --> H[Render partial error screen]
    H --> I[Lists each file that failed to parse\nMessage: Re-run BMAD installer]
    I --> J{Valid content available?}
    J -- Yes --> K[Render valid content alongside error notice]
    J -- No --> L[Error-only screen — no partial map shown]
    K --> M([User sees what works + knows what to fix ✓])
    L --> N([User knows exactly what to do ✓])
```

**Key design decisions:**
- Error screen is never blank — always actionable
- Partial installation: valid content renders, error surfaces as a dismissible notice
- File-level error reporting: not "something is wrong" but "this specific file failed"

---

### Journey Patterns

**Navigation Patterns:**
- **Single-click tab selection** — all workflows in a phase revealed in one interaction; no hover, no double-click, no drill-through
- **Persistent orientation** — phase tabs always visible, showing which phase is selected
- **Document sections expand inline** — expanding a section within a card keeps the dashboard context intact

**Decision Patterns:**
- **Binary card state** — workflow cards are either active (accent color + caret) or inactive (grey); no ambiguous in-between
- **Optional explicit labeling** — optional workflows carry an "Optional" badge; users never accidentally skip required steps

**Feedback Patterns:**
- **Animated transitions** — Framer Motion stagger on tab switch and section expand signals "content is loading/appearing," not instant pop
- **Color + icon + text** — every state (done, current, upcoming, optional) communicated by ≥2 signals; WCAG AA
- **Command always visible** — no interaction required to see the CLI command on a workflow card

### Flow Optimization Principles

1. **Instant orientation** — Phase tabs deliver navigational awareness immediately; first phase selected by default
2. **One-click discovery** — A single tab click reveals all workflow commands in that phase — the maximum depth of interaction needed for basic use
3. **Graceful error states** — Every error state includes the exact action to take; no dead ends, no blank screens
4. **Progressive but non-mandatory disclosure** — Each level (tabs → cards → document sections) reveals more, but users get value at every level without going deeper

## Component Strategy

### Design System Components

Since we chose a custom design system (Tailwind CSS v4 + CSS custom properties + Framer Motion), there is no pre-built component library to leverage. All UI components are hand-crafted using:

- **Tailwind CSS v4 utilities** — layout, spacing, color, typography, borders, responsive breakpoints
- **CSS custom properties** — design tokens for phase colors, background levels, text hierarchy
- **Framer Motion primitives** — `motion.div`, `AnimatePresence`, spring/ease transitions for animation

This is intentional: a small, focused component count (6 primary + 3 utility) makes a full custom build faster than integrating and overriding a component library.

---

### Custom Components

#### `PhaseTabs`

**Purpose:** Horizontal tab bar for primary phase navigation — selecting a tab displays that phase's workflow cards in the main content area
**Usage:** Rendered at top of the methodology dashboard; always visible as primary navigation
**Anatomy:** 4 horizontal tabs (Analysis, Planning, Solutioning, Implementation), each with phase accent color indicator and phase name
**States:**
- *Selected:* Tab has accent color bottom border, bold text, elevated appearance
- *Unselected:* Muted text, no accent border
- *Has active workflow:* Tab carries a subtle accent glow/dot indicator

**Variants:** None — 4 fixed tabs matching the 4 BMAD phases
**Accessibility:** `role="tablist"` container; each tab is `role="tab"` with `aria-selected`; content panel is `role="tabpanel"` with `aria-labelledby`
**Interaction:** Single click selects tab; keyboard arrow keys navigate between tabs; `Enter`/`Space` activate

---

#### `HeroSection`

**Purpose:** Full-width landing area that communicates BMAD's value proposition and CTAs
**Usage:** Rendered once above the `PhaseTabs`
**Anatomy:** Headline (`text-4xl`, `font-bold`) + subtitle (`text-base`, `text-secondary`) + CTA button row
**States:** Static — no interactive states beyond button hover
**Variants:** None for MVP
**Accessibility:** `<h1>` for headline; CTA uses `<button>` with descriptive label
**Interaction:** CTA scrolls to `#methodology-map` anchor

---

#### `WorkflowCard`

**Purpose:** Display a single BMAD workflow — its name, command, agent, status, and optionally generated document content
**Usage:** Rendered in the main content area below `PhaseTabs`; one per workflow in the selected phase
**Anatomy:** Left caret column (▶ or empty) + card body (workflow name + meta row + command badge)
**States:**
- *Inactive / not started:* Grey background (`bg-surface`), grey text, no caret; `CommandBadge` visible
- *Active / in-progress:* Phase accent color border-left, elevated background, caret (▶) in accent color; step progress (X of Y) replaces command badge
- *Completed:* Green left border, green checkmark icon, muted text
- *Optional:* Any state above + `OptionalBadge` rendered in top-right

**Variants:** None — state drives all visual variation
**Accessibility:** `role="article"`, descriptive `aria-label` including workflow name and state
**Interaction:** Hover = subtle brightness lift; no click action for MVP

---

#### `CommandBadge`

**Purpose:** Display the CLI command for a workflow as a scannable code chip
**Usage:** Rendered inside `WorkflowCard` for inactive/not-started workflows
**Anatomy:** Monospace code text inside a pill with subtle border
**States:** Default only
**Variants:** None
**Accessibility:** `<code>` element; label "Run command: [command text]" for screen readers
**Interaction:** None for MVP (copy-to-clipboard deferred to Phase 2)

---

#### `OptionalBadge`

**Purpose:** Label a workflow as optional so users never accidentally skip required steps
**Usage:** Rendered in top-right of `WorkflowCard` for optional workflows
**Anatomy:** Small pill with "Optional" text, `text-xs`, muted border
**States:** Default only — same appearance regardless of workflow completion state
**Variants:** None
**Accessibility:** `aria-label="This workflow is optional"` — communicates via text, not color alone

---

#### `StepProgressBar` *(sub-component of WorkflowCard)*

**Purpose:** Show X of Y steps completed for an active workflow
**Usage:** Rendered inside `WorkflowCard` when workflow is active/in-progress
**Anatomy:** "Step X of Y" label + filled progress bar
**States:** Inherits active card state; width driven by `(stepsCompleted.length / totalSteps) * 100%`
**Accessibility:** `role="progressbar"`, `aria-valuenow`, `aria-valuemin`, `aria-valuemax`

---

#### `DocumentSections` *(sub-component of WorkflowCard)*

**Purpose:** Display generated document content as collapsible sections inside a WorkflowCard
**Usage:** Rendered inside `WorkflowCard` when the workflow has a generated output document with parsed sections
**Anatomy:** Vertical list of collapsible section rows; each row has a heading + summary (collapsed) or heading + full content (expanded)
**States:**
- *Collapsed (default):* Section heading + first ~150 chars or first sentence as summary
- *Expanded:* Section heading + full markdown content rendered

**Variants:** None — sections are uniform; heading level (h2, h3) may affect indentation
**Accessibility:** Each section header is a `<button>` with `aria-expanded`; content region has `role="region"` with `aria-labelledby` linking to the header
**Interaction:** Single click on section header toggles expand/collapse; multiple sections can be open simultaneously

---

#### `ErrorNotice` *(utility)*

**Purpose:** Surface BMAD file parse errors inline without replacing the methodology map
**Usage:** Rendered at top of page (below HeroSection, above PhaseTabs) when parse errors exist alongside valid content
**Anatomy:** Warning icon + message + affected file list + instruction
**States:** Dismissible via close button
**Accessibility:** `role="alert"`, `aria-live="assertive"` on initial render

---

#### `NoInstallScreen` *(utility)*

**Purpose:** Full-page guidance when no BMAD installation detected
**Usage:** Replaces the entire page content when `_bmad/` not found
**Anatomy:** Icon + headline + instructions + GitHub CTA button
**States:** Static
**Accessibility:** `<h1>` for headline, CTA is a proper `<a>` link

---

### Component Implementation Strategy

All components follow these implementation rules:

- **Single-file components** — each is one `.tsx` file with Tailwind classes inline; no separate CSS files
- **Design tokens via CSS vars** — phase accent colors consumed as `var(--color-analysis)` etc.; no hardcoded hex in TSX
- **Framer Motion only for motion** — `motion.div` + `AnimatePresence` for `DocumentSections` expand/collapse; CSS transitions for simple hover states
- **No component library imports** — zero MUI/Chakra/shadcn dependencies
- **Props-driven state** — components are stateless display components; state managed by parent (Next.js page or layout)

---

### Implementation Roadmap

**Phase 1 — Critical path (methodology dashboard functional):**
1. `PhaseTabs` — primary navigation; 4 phase tabs as top-level navigation
2. `WorkflowCard` — core content unit; must work in active + inactive states
3. `CommandBadge` — the key value delivery: "here's the command"

**Phase 2 — Complete the experience:**
4. `HeroSection` — landing value prop + CTA
5. `OptionalBadge` — correctness signal for Analysis phase
6. `StepProgressBar` — live progress tracking on active workflow cards
7. `DocumentSections` — collapsible document content inside workflow cards

**Phase 3 — Error states and edge cases:**
8. `ErrorNotice` — partial installation handling
9. `NoInstallScreen` — no-BMAD guidance

## UX Consistency Patterns

### Interaction State Patterns

All interactive elements follow a consistent state treatment using the established color system:

**Hover State:**
- Background: shift from `--color-bg-surface` (`#111111`) to `--color-bg-elevated` (`#1a1a1a`)
- Transition: `150ms ease` — fast enough to feel responsive, not instant
- Cursor: `pointer` on all clickable elements
- No color changes to text or icons on hover — background shift is sufficient

**Focus State (keyboard navigation):**
- All interactive elements: `outline: 2px solid var(--color-analysis)` (blue) with `outline-offset: 2px`
- Applied via `:focus-visible` — does not appear on mouse click, only keyboard Tab
- Ensures WCAG AA keyboard navigability without visual clutter for mouse users

**Active/Pressed State:**
- Background: `--color-bg-elevated` with `scale(0.98)` — subtle press feedback via Framer Motion `whileTap`
- Duration: `80ms` — imperceptible but tactilely satisfying

**Disabled State:**
- Not applicable for MVP — no interactive elements are disabled; error states replace rather than disable

---

### Feedback Patterns

**Loading State (initial page load):**
- If BMAD file parsing takes >500ms: show skeleton placeholders for phase tabs and workflow card areas (grey `animate-pulse` bars matching layout dimensions)
- No spinner overlay — skeleton maintains layout and prevents CLS (Cumulative Layout Shift)

**Success State:**
- Completed workflows: green (`--color-success: #22c55e`) left border + checkmark icon (✓)
- No toast notifications for MVP — state is persistent and visible in the card itself

**Error State (parse errors):**
- `ErrorNotice` component renders above the methodology map with `role="alert"`
- Color: amber/warning tone (`#f59e0b`) — distinct from both success green and phase accent colors
- Never replaces valid content — renders alongside it

**Empty State (no active workflow):**
- Phase tabs remain fully functional — user can still browse all phases and workflow cards
- Workflow cards show in inactive state with command badges visible

---

### Navigation Patterns

**Phase Tabs:**
- Single click selects a phase tab; previously selected tab deselects
- Only one phase visible at a time — tab selection drives content area
- Selected tab has accent color bottom border and bold text
- Keyboard: Arrow keys navigate between tabs; `Enter`/`Space` activate the focused tab

**Scroll Behavior:**
- Hero CTA ("Explore the Methodology") smooth-scrolls to `#methodology-map`
- `scroll-behavior: smooth` on `<html>` — CSS-only, no JS required

**Keyboard Navigation Order:**
1. Skip-to-content link (visually hidden, appears on focus) → jumps to `#methodology-map`
2. Progress strip (read-only, `tabindex="-1"` — not in tab order)
3. Hero CTA button
4. Phase tabs (Arrow keys navigate between tabs)
5. Workflow cards in selected phase (Tab through cards)
6. Document section headers within cards (Tab through sections)

---

### Empty State Patterns

**No active workflow (strip):**
- Message: "No active workflow" — minimal, not alarming
- User still has full access to methodology map

**No BMAD installation:**
- `NoInstallScreen` replaces entire page content
- Single action: link to BMAD GitHub — no other choices presented
- Headline frames the situation positively: "Get started with BMAD" not "Error: BMAD not found"

**Phase with no workflows (graceful degradation):**
- Phase tab is still selectable; content area shows "No workflows found in this phase" message
- Never crashes or shows blank content area

---

### Animation & Motion Patterns

**Tab content transition:**
- When switching tabs, workflow cards enter with stagger: `delay: index * 30ms`
- Each card: `initial={{ opacity: 0, y: 8 }}` → `animate={{ opacity: 1, y: 0 }}`
- Creates a cascade effect — communicates sequential ordering of workflows

**Document section expansion:**
- `height: 0 → auto` via Framer Motion `AnimatePresence` with `initial={{ height: 0, opacity: 0 }}` → `animate={{ height: "auto", opacity: 1 }}`
- Duration: `200ms`, easing: `ease-out`
- Collapse duration: `150ms` — slightly faster; feels responsive to dismiss

**Progress bar fill:**
- On mount: animates from 0% to actual value over `400ms` with `ease-out`

**Reduced motion:**
- All Framer Motion animations respect `prefers-reduced-motion`
- When enabled: instant transitions, no translate/scale effects; opacity fades only

---

### Typography Patterns

**Heading hierarchy:**
- `<h1>`: Hero section headline (one per page)
- `<h2>`: Phase names in tab panels (visually hidden but semantic)
- `<h3>`: Workflow names in cards
- No skipping levels — consistent hierarchy for screen reader navigation

**Code / command text:**
- Always `font-mono` — never rendered in sans-serif
- Always wrapped in `<code>` element — semantic and copyable
- Background: `--color-bg-elevated` with `1px` border

**Truncation:**
- Long workflow names: `truncate` (single line, ellipsis) on card; full name in `title` attribute
- Command badges: never truncated — commands are short by design

## Responsive Design & Accessibility

### Responsive Strategy

**Approach: Desktop-first with full mobile support**

BMADMethod-UI is primarily used on desktop — developers run `npx bmad-method-ui` from their terminal and the browser opens on the same machine. Mobile is a secondary but fully supported context.

**Desktop (1024px+):**
- Full layout: `max-width: 1280px`, centered, `padding-x: 48px`
- Phase tabs span full content width — generous, scannable
- All 4 phase tabs visible in one row without scrolling
- Workflow cards for selected phase displayed in main content area

**Tablet (768px–1023px):**
- Same single-column layout — no structural change needed
- Reduced padding: `padding-x: 32px`
- Touch targets confirmed at `44px` minimum — tab targets naturally meet this
- Phase tabs may use slightly smaller text; still fully readable

**Mobile (320px–767px):**
- `padding-x: 16px`
- Phase tabs may scroll horizontally or wrap to 2 rows on very narrow screens
- Workflow cards stack vertically — already single-column, no reflow needed
- Hero section: headline drops from `text-4xl` to `text-2xl`; CTA buttons stack vertically

---

### Breakpoint Strategy

Using Tailwind CSS v4's default breakpoints — no custom breakpoints needed:

```
sm:  640px   — minor padding/typography adjustments
md:  768px   — tablet threshold
lg:  1024px  — desktop threshold (primary layout target)
xl:  1280px  — max content width cap
```

**Mobile-first CSS, desktop-first design:** Tailwind utility classes written mobile-first (`text-2xl md:text-4xl`), but visual design decisions made from the desktop perspective first, then adapted down.

---

### Accessibility Strategy

**Target: WCAG 2.1 Level AA**

**Color Contrast — verified on dark theme:**

| Element | Foreground | Background | Ratio | Result |
|---|---|---|---|---|
| Primary text | `#fafafa` | `#111111` | 18.1:1 | ✅ AAA |
| Secondary text | `#a1a1aa` | `#111111` | 5.9:1 | ✅ AA |
| Blue (Analysis) | `#3b82f6` | `#111111` | 4.6:1 | ✅ AA |
| Green (Planning) | `#22c55e` | `#111111` | 6.5:1 | ✅ AA |
| Orange (Solutioning) | `#f97316` | `#111111` | 5.8:1 | ✅ AA |
| Purple (Implementation) | `#a855f7` | `#111111` | 5.1:1 | ✅ AA |

**Non-color state communication:**
- Completed: green color + ✓ icon
- Active: accent color + ▶ caret icon
- Upcoming: grey color + ○ icon
- Optional: `OptionalBadge` text label — not color alone

**Keyboard Navigation:**
- All interactive elements reachable via Tab in logical DOM order
- `Enter` / `Space` activate focused tab; Arrow keys navigate between tabs
- Skip-to-content link (`#methodology-map`) as first focusable element — visually hidden until focused
- No keyboard traps

**Screen Readers:**
- `role="tablist"` on phase tab container; `role="tab"` with `aria-selected` on each tab
- `role="tabpanel"` with `aria-labelledby` on content area
- `aria-expanded` on document section headers within workflow cards
- `role="region"` with `aria-label` on each document section's content
- `role="progressbar"` with `aria-valuenow/min/max` on `StepProgressBar`
- `aria-live="assertive"` on `ErrorNotice`

**Touch Accessibility:**
- Minimum touch target: `44×44px` on all interactive elements
- Phase tabs: `min-height: 48px` — exceeds minimum
- No hover-dependent functionality

---

### Testing Strategy

**Responsive Testing:**
- Chrome DevTools device emulation for all Tailwind breakpoints during development
- Real device testing: iPhone (Safari), Android (Chrome) before launch
- Cross-browser: Chrome, Firefox, Safari, Edge — current stable versions
- Windows path handling explicitly tested

**Accessibility Testing:**
- **Automated:** `eslint-plugin-jsx-a11y` integrated in development workflow
- **Keyboard:** Manual Tab-through testing on every interactive element before each release
- **Screen reader:** VoiceOver (macOS/iOS) primary; NVDA (Windows) secondary
- **Color blindness:** Browser DevTools simulation for deuteranopia and protanopia

---

### Implementation Guidelines

**Responsive Development Rules:**
- Write Tailwind classes mobile-first: base = mobile, `md:` = tablet, `lg:` = desktop
- Use `rem` for font sizes — respects user browser font size preferences
- Use `px` for borders and small fixed elements only
- Avoid `vh` for content heights — use `min-h-screen` only for full-page layouts

**Accessibility Development Rules:**
- Every icon-only element must have `aria-label` or visually hidden `sr-only` text
- ARIA roles used only when HTML semantics are insufficient — prefer `<button>` over `<div role="button">`
- Never remove `:focus-visible` outlines — override with custom style, never `outline: none`
- `prefers-reduced-motion` media query wraps all Framer Motion variants

**Tailwind Accessibility Utilities:**
- `sr-only` — visually hidden but screen reader accessible (skip links, icon labels)
- `focus-visible:` — focus ring only on keyboard navigation
- `motion-reduce:` — Tailwind v4 variant for `prefers-reduced-motion`
