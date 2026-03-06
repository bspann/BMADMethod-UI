# Story 3.3: PhaseTabs Component

Status: done

<!-- Note: Validation is optional. Run validate-create-story for quality check before dev-story. -->

## Story

As a user,
I want to see 4 phase tabs at the top of the dashboard and select one to view its workflows,
so that I can navigate the BMAD methodology by phase without seeing all workflows at once.

## Acceptance Criteria

1. **Given** BMAD data is loaded with 4 phases, **When** the PhaseTabs component renders, **Then** it displays 4 horizontal tabs: Analysis, Planning, Solutioning, Implementation (FR6).
2. Each tab shows the phase name with its accent color indicator (colored dot).
3. The first phase (Analysis) is selected by default.
4. Clicking a tab selects it and displays that phase's workflow cards in the content area below (FR7).
5. The selected tab has an accent color bottom border and bold text.
6. Unselected tabs have muted text and no accent border.
7. Tab navigation works without page reload (FR9).
8. The tab container uses `role="tablist"`; each tab uses `role="tab"` with `aria-selected`.
9. The content panel uses `role="tabpanel"` with `aria-labelledby` linking to the selected tab.
10. Arrow keys navigate between tabs; `Enter`/`Space` activate the focused tab (NFR6).
11. `:focus-visible` ring appears on keyboard navigation.
12. Tabs with active workflows carry a subtle accent glow/dot indicator.

## Tasks / Subtasks

- [x] Task 1: Create `src/components/PhaseTabs.tsx` (AC: #1, #2, #5, #6, #8, #11, #12)
  - [x] Props: `phases: PhaseData[]`, `selectedPhase: string`, `onSelectPhase: (phaseId: string) => void`, `activeDocuments: ActiveDocument[]`
  - [x] Render `role="tablist"` container with `aria-label="BMAD Phases"`
  - [x] Each tab: `role="tab"`, `aria-selected`, `aria-controls` linking to panel, `tabIndex` (0 for selected, -1 for others)
  - [x] Accent color dot (`h-2 w-2 rounded-full`) per tab using `var(--color-${phase.id})`
  - [x] Selected tab: `font-bold`, accent underline via `motion.div` with `layoutId="phase-tab-underline"`
  - [x] Unselected tabs: `text-[var(--color-text-secondary)]` with hover to primary
  - [x] Active workflow indicator: small accent dot when phase has matching `activeDocuments`
  - [x] `focus-visible:outline-2` with phase accent color
- [x] Task 2: Keyboard navigation (AC: #10)
  - [x] `ArrowRight` → next tab (wraps last→first)
  - [x] `ArrowLeft` → previous tab (wraps first→last)
  - [x] `Home` → first tab, `End` → last tab
  - [x] `Enter`/`Space` → activate focused tab via `onSelectPhase`
  - [x] `e.preventDefault()` on all handled keys
  - [x] Store tab refs via `useRef<(HTMLButtonElement | null)[]>([])`
- [x] Task 3: Export helper functions for ID generation (AC: #8, #9)
  - [x] `getTabId(phaseId)` → `phase-tab-${phaseId}`
  - [x] `getPanelId(phaseId)` → `phase-panel-${phaseId}`
  - [x] Export both for use by `page.tsx` tabpanel `aria-labelledby`
- [x] Task 4: Framer Motion underline animation (AC: #5)
  - [x] `motion.div` with `layoutId` for smooth tab switch animation
  - [x] Respect `useReducedMotion`: skip animation if true
- [x] Task 5: Write tests (all ACs)
  - [x] 25 tests covering: rendering, ARIA attributes (incl. tablist label), tab selection, keyboard nav, active indicators, reduced motion

## Dev Notes

### Implementation Status

**This component already exists in the codebase.** PhaseTabs was implemented as part of the accordion→tabs redesign. The component and its 25 unit tests are complete and passing.

### Component Architecture

PhaseTabs is a **controlled component** — `selectedPhase` and `onSelectPhase` come from `page.tsx`. No internal state except `useRef` for tab focus management.

```tsx
type PhaseTabsProps = {
  phases: PhaseData[];
  selectedPhase: string;
  onSelectPhase: (phaseId: string) => void;
  activeDocuments: ActiveDocument[];
};
```

### Active Workflow Detection

`hasActiveWorkflows(phase, activeDocuments)` checks if any workflow's `outputDoc` matches an `ActiveDocument.file`. This correctly identifies phases with in-progress work.

### Keyboard Navigation Pattern

Uses `useRef` array for tab button refs + `useCallback` for `focusTab()`. The `handleKeyDown` callback implements the full WAI-ARIA tabs pattern: arrow keys cycle, Home/End jump, Enter/Space activate.

### What This Story Creates/Modifies

```
src/
└── components/
    └── PhaseTabs.tsx              ← EXISTS (141 lines)
tests/
└── components/
    └── PhaseTabs.test.tsx         ← EXISTS (23 tests)
```

### What This Story Does NOT Include

- No `role="tabpanel"` rendering — that's in `page.tsx` (Story 3.4)
- No workflow card filtering — that's `page.tsx` state management (Story 3.4)
- No mobile-specific responsive changes (deferred to Story 4.4)

### Dependencies

- Epic 2 complete (WorkflowCard, design system)
- `PhaseData` and `ActiveDocument` types from `@/types/bmad`
- `framer-motion` for underline `layoutId` animation

### Anti-Patterns

- Do NOT manage `selectedPhase` state inside PhaseTabs — it's controlled by parent
- Do NOT filter or render workflow cards — PhaseTabs only renders the tab bar
- Do NOT hardcode phase names — iterate over `phases` prop
- Do NOT use color alone for active indicator — use dot + color (NFR7)
- Do NOT skip `useReducedMotion` — animation must respect user preference

### Previous Story Learnings

From Story 3.2 (StepProgressBar):
- `useReducedMotion` pattern established — check for reduced motion, set `duration: 0` or skip `initial`
- `var(--color-${phaseId})` dynamic CSS variable pattern works reliably
- Pure display components with minimal props are easy to test

From Story 3.1 (ProgressStrip):
- `role="status"` + `aria-live="polite"` used for informational strips
- `ActiveDocument` matching by `file` field against `outputDoc` works correctly
- First test infrastructure (vitest + testing-library) was set up here

### Existing Code Context

**PhaseTabs.tsx key facts:**
- Line 1: `'use client'` directive
- Lines 4-5: Imports `PhaseData`, `ActiveDocument` from `@/types/bmad`
- Lines 14-19: Exported `getTabId()` and `getPanelId()` helpers
- Lines 22-26: `hasActiveWorkflows()` checks workflow `outputDoc` against `activeDocuments`
- Lines 41-72: Full keyboard navigation with arrow keys, Home, End, Enter, Space
- Lines 86-136: Tab buttons with ARIA attributes, accent dot, active indicator, animated underline

### Project Structure Notes

- `PhaseTabs.tsx` at `src/components/` per architecture spec
- Exports `getTabId`/`getPanelId` for `page.tsx` to use on the `tabpanel`
- No changes to types, lib, or API layer

### References

- [Source: _bmad-output/planning-artifacts/architecture.md#Structure Patterns] — PhaseTabs.tsx file location
- [Source: _bmad-output/planning-artifacts/architecture.md#Frontend Architecture] — `useState` in page.tsx, PhaseTabs controlled
- [Source: _bmad-output/planning-artifacts/ux-design-specification.md#PhaseTabs] — 4 horizontal tabs, accent colors, active glow
- [Source: _bmad-output/planning-artifacts/ux-design-specification.md#Accessibility] — tablist/tab/tabpanel ARIA pattern, keyboard nav
- [Source: _bmad-output/planning-artifacts/ux-design-specification.md#Animation System] — tab underline animation, reduced-motion
- [Source: _bmad-output/planning-artifacts/epics.md#Story 3.3] — acceptance criteria
- [Source: _bmad-output/planning-artifacts/prd.md#FR6] — 4 selectable phase tabs
- [Source: _bmad-output/planning-artifacts/prd.md#FR7] — select phase to see workflows
- [Source: _bmad-output/planning-artifacts/prd.md#FR9] — navigate without page reload
- [Source: src/components/PhaseTabs.tsx] — full implementation (141 lines)
- [Source: tests/components/PhaseTabs.test.tsx] — 25 unit tests

## Dev Agent Record

### Agent Model Used

claude-sonnet-4-6 (code review + fixes applied 2026-03-04)

### Debug Log References

N/A — component was pre-existing from accordion→tabs redesign. Code review pass applied fixes.

### Completion Notes List

- Component was implemented prior to story creation (accordion→tabs redesign sprint change)
- All tasks verified against actual filesystem; both files confirmed on disk
- AC9 (tabpanel role) is intentionally deferred to Story 3.4 — this story delivers the helper exports (`getTabId`/`getPanelId`) that Story 3.4 consumes on the tabpanel element
- Code review fixes applied: (1) active indicator changed from `aria-label` to `aria-hidden="true"` (accessibility); (2) focus-visible outline class made Tailwind-scannable via CSS custom property `--phase-color`; (3) inline opacity moved to Tailwind class; (4) reduced-motion test strengthened; (5) `aria-label="BMAD Phases"` test added; test count corrected to 25

### File List

- src/components/PhaseTabs.tsx
- tests/components/PhaseTabs.test.tsx
