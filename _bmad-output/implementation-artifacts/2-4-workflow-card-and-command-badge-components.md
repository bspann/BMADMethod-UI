# Story 2.4: WorkflowCard and CommandBadge Components

Status: done

## Story

As a user,
I want to see each workflow's name, command, agent, and status on a card,
so that I know exactly what each workflow does and the command to run it.

## Acceptance Criteria

1. **Given** a phase accordion is expanded showing its workflows, **When** WorkflowCard components render inside the accordion, **Then** each card displays the workflow name as primary text (`text-lg`, `font-semibold`) (FR8).
2. Each card shows the assigned agent name in secondary text.
3. Each card displays a CommandBadge showing the CLI command in monospace font inside a styled code pill — always visible, never in a tooltip (FR8).
4. Inactive/not-started cards have grey background (`--color-bg-surface`) and grey text.
5. Active cards have phase accent color left border, elevated background, and caret (▶) to the left in accent color.
6. Completed cards have green left border and checkmark icon (✓).
7. Workflow cards enter with staggered animation (30ms delay per card) when accordion opens.
8. Cards have subtle hover state (background shift to `--color-bg-elevated`, cursor pointer).
9. Cards use `role="article"` with descriptive `aria-label` including workflow name and state.
10. The Quick Flow parallel track is visually identifiable as a distinct workflow path (FR10).

## Tasks / Subtasks

- [x] Task 1: Create `src/components/CommandBadge.tsx` (AC: #3)
  - [x] Props: `command: string`
  - [x] Render monospace code pill: `font-mono text-sm px-3 py-1 rounded-full bg-[var(--color-bg-elevated)] text-[var(--color-text-secondary)] border border-[var(--color-border)]`
  - [x] Display the full command string (e.g., `/bmad-bmm-create-prd`)
  - [x] Always visible — never hidden in tooltip or expandable section
- [x] Task 2: Create `src/components/WorkflowCard.tsx` (AC: #1, #2, #4, #5, #6, #8, #9)
  - [x] Props: `workflow: WorkflowData`, `phaseId: PhaseData['id']`, `index: number` (for stagger)
  - [x] Determine card state: `'inactive' | 'active' | 'completed'` based on workflow data
  - [x] **Inactive state:** `bg-[var(--color-bg-surface)]` background, `text-[var(--color-text-disabled)]` text, no left border
  - [x] **Active state:** `bg-[var(--color-bg-elevated)]` background, `border-l-4` with phase accent color, caret (▶) in accent color to the left of workflow name
  - [x] **Completed state:** `bg-[var(--color-bg-surface)]` background, `border-l-4 border-l-[var(--color-success)]`, green checkmark (✓)
  - [x] Workflow name: `text-lg font-semibold` — primary text
  - [x] Agent name: `text-sm text-[var(--color-text-secondary)]`
  - [x] Render `<CommandBadge command={workflow.command} />` — always visible
  - [x] Hover: `hover:opacity-90` (active) / `hover:bg-[var(--color-bg-elevated)]` (inactive/completed) + `cursor-pointer`
  - [x] Card padding: `p-4 px-5` (16px 20px per UX spec)
  - [x] Border radius: `rounded-lg`
  - [x] `role="article"` with `aria-label` like `"${workflow.name} workflow — ${state}"`
- [x] Task 3: Implement staggered animation (AC: #7)
  - [x] Use `motion.div` wrapper on each card
  - [x] `initial={{ opacity: 0, y: 8 }}` → `animate={{ opacity: 1, y: 0 }}`
  - [x] `transition={{ delay: index * 0.03 }}` (30ms stagger per card)
  - [x] Respect `prefers-reduced-motion` via `useReducedMotion()`
- [x] Task 4: Quick Flow visual distinction (AC: #10)
  - [x] Workflows identified by `id.includes('quick-flow')` or name convention
  - [x] Visual indicator: `ring-2 ring-[var(--color-text-secondary)]` border + `⚡ Quick Flow` badge (top-right, pill style)
  - [x] Visible without interaction
- [x] Task 5: Wire WorkflowCard into PhaseAccordion (AC: #1)
  - [x] In `PhaseAccordion.tsx`, render `phase.workflows.map((workflow, index) => <WorkflowCard ... />)` inside the expanded content
  - [x] Wrapped in container with `gap-2` between cards
  - [x] Passes `phaseId={phase.id}`, `index={index}`, and `activeDocuments` for state, color, and stagger

## Dev Notes

### Card State Determination

The `WorkflowData` type includes fields to determine state. For MVP, card state logic:
- If workflow has associated `ActiveDocument` with progress → `'active'`
- If workflow is completed (all steps done) → `'completed'`
- Otherwise → `'inactive'`

The exact state determination depends on how `WorkflowData` and `ActiveDocument` relate. Check `@/types/bmad` for the data shape. The page.tsx passes both `workflows` and `activeDocuments` — the card may need both to determine state.

### Caret (▶) Placement

UX spec: caret is `16px` left of card, vertically centered, phase accent color. Implementation approach:

```tsx
{state === 'active' && (
  <span
    className="text-base mr-2 flex-shrink-0"
    style={{ color: `var(--color-${phaseId})` }}
    aria-hidden="true"
  >
    ▶
  </span>
)}
```

### CommandBadge — Always Visible

Per UX spec and FR8: the CLI command is ALWAYS visible on the card as a styled code pill. It is NOT hidden in a tooltip, NOT behind a click, NOT conditionally rendered. Every card shows its command.

**Exception (Epic 3):** Active cards will swap CommandBadge for StepProgressBar in Story 3.2. For now, always show CommandBadge.

### Staggered Card Animation

Cards appear with 30ms delay between each when the accordion opens:

```tsx
<motion.div
  initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
  animate={{ opacity: 1, y: 0 }}
  transition={{ delay: shouldReduceMotion ? 0 : index * 0.03, duration: 0.2 }}
>
  {/* card content */}
</motion.div>
```

### Quick Flow Track

The Quick Flow is a parallel workflow path in BMAD (typically in the Implementation phase). It needs to be visually distinguishable. Check the `WorkflowData` structure for a field that identifies Quick Flow workflows. If no field exists, this may need to be derived from workflow naming convention.

### What This Story Creates/Modifies

```
src/
├── components/
│   ├── CommandBadge.tsx     ← NEW
│   └── WorkflowCard.tsx     ← NEW
└── components/
    └── PhaseAccordion.tsx   ← MODIFY: render WorkflowCards inside expanded content
```

### What This Story Does NOT Include

- No OptionalBadge — that's Story 2.5
- No StepProgressBar — that's Epic 3 (Story 3.2)
- No click-to-copy on CommandBadge — that's post-MVP
- No workflow detail expansion — MVP shows card info only

### Dependencies

- Story 2.3 MUST be complete (PhaseAccordion to render cards inside)
- `WorkflowData` type from `@/types/bmad` (Epic 1 Story 1.2)
- `framer-motion` for staggered animation

### Anti-Patterns

- Do NOT hide the command in a tooltip — always visible on card [Source: ux-design-specification.md]
- Do NOT hardcode phase colors — derive from `phaseId` CSS custom properties
- Do NOT fetch data — receive props from PhaseAccordion/page.tsx
- Do NOT own local state — WorkflowCard is a pure display component
- Do NOT use `role="button"` on the card — use `role="article"` (cards are not clickable actions in MVP)
- Do NOT add onClick navigation — cards are read-only display in MVP

### References

- [Source: _bmad-output/planning-artifacts/architecture.md#Component Boundary] — WorkflowCard is pure display
- [Source: _bmad-output/planning-artifacts/ux-design-specification.md#Experience Mechanics] — card states, caret, command visibility
- [Source: _bmad-output/planning-artifacts/ux-design-specification.md#Spacing & Layout Foundation] — card padding 16px 20px, gap-2, caret 16px left
- [Source: _bmad-output/planning-artifacts/ux-design-specification.md#Color System] — inactive #3f3f46, success #22c55e
- [Source: _bmad-output/planning-artifacts/epics.md#Story 2.4] — acceptance criteria

## Dev Agent Record

### Agent Model Used
Claude Opus 4.6

### Debug Log References
N/A

### Completion Notes List
- Created CommandBadge: monospace code pill, always visible
- Created WorkflowCard with 3 states: inactive (grey), active (accent border + caret), completed (green border + checkmark)
- State derived from activeDocuments matching workflow.outputDoc
- Staggered card animation: 30ms delay per card via Framer Motion
- Phase accent colors via dynamic CSS var on active border
- Quick Flow visual distinction: ring border + "Quick Flow" label
- role="article" with descriptive aria-label
- Hover state: bg-elevated
- prefers-reduced-motion respected

### File List
- src/components/CommandBadge.tsx (new)
- src/components/WorkflowCard.tsx (new)
- src/components/PhaseAccordion.tsx (modified — renders WorkflowCards, added activeDocuments prop)
- src/app/page.tsx (modified — passes activeDocuments to PhaseAccordion)

### Code Review Fixes (2026-03-03)
- CRITICAL: Wired WorkflowCard into PhaseAccordion — was only a comment placeholder, now `.map()` renders cards
- CRITICAL: Added `activeDocuments` prop to PhaseAccordion; passed from page.tsx via `data.activeDocuments`
- HIGH: Removed OptionalBadge import/render from WorkflowCard (Story 2.5 scope — not part of this story)
- HIGH: Checked all task checkboxes to reflect actual implementation
- MEDIUM: Fixed hover state on active cards — was `hover:bg-elevated` same as base (no visual change); now `hover:opacity-90`
- MEDIUM: Improved Quick Flow indicator — now `ring-2` border + `⚡ Quick Flow` pill badge (top-right, more prominent)
- LOW: Added `'use client'` directive to CommandBadge.tsx
- LOW: Collapsed redundant nested `<div>` inside `<motion.div>` — `motion.div` now carries `role="article"` directly
