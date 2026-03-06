# Story 3.2: StepProgressBar Component

Status: done

<!-- Note: Validation is optional. Run validate-create-story for quality check before dev-story. -->

## Story

As a user,
I want to see step X of Y with a visual progress bar on active workflow cards,
so that I can see exactly how far along each active workflow is.

## Acceptance Criteria

1. **Given** a workflow card is in the active/in-progress state, **When** StepProgressBar renders inside the WorkflowCard, **Then** it displays "Step X of Y" text where X = stepsCompleted count and Y = totalSteps (FR12).
2. It renders a filled progress bar with width = `(stepsCompleted.length / totalSteps) * 100%`.
3. The progress bar fill animates from 0% to actual value over 400ms with ease-out on mount.
4. The progress bar uses the phase accent color for the fill.
5. It has `role="progressbar"` with `aria-valuenow`, `aria-valuemin="0"`, and `aria-valuemax` set to totalSteps.
6. The StepProgressBar **replaces** the CommandBadge on active cards — active cards show progress, not the command.
7. The animation respects `prefers-reduced-motion`.

## Tasks / Subtasks

- [x] Task 1: Create `src/components/StepProgressBar.tsx` (AC: #1, #2, #4, #5)
  - [x] Props: `stepsCompleted: number`, `totalSteps: number`, `phaseId: PhaseData['id']`
  - [x] Render "Step X of Y" text label above the bar
  - [x] Render track (full width, grey bg) with filled bar (phase accent color, width = percentage)
  - [x] Add `role="progressbar"`, `aria-valuenow={stepsCompleted}`, `aria-valuemin={0}`, `aria-valuemax={totalSteps}`
- [x] Task 2: Add animated fill with Framer Motion (AC: #3, #7)
  - [x] Use `motion.div` for the fill bar
  - [x] `initial={{ width: '0%' }}` → `animate={{ width: '${percentage}%' }}`
  - [x] Transition: `duration: 0.4, ease: 'easeOut'`
  - [x] Respect `useReducedMotion`: if true, skip animation (instant width)
- [x] Task 3: Integrate into WorkflowCard (AC: #6)
  - [x] In `WorkflowCard.tsx`, when `state === 'active'`, render `<StepProgressBar>` instead of `<CommandBadge>`
  - [x] Find the matching `ActiveDocument` for the workflow (already done via `getCardState`)
  - [x] Pass `stepsCompleted: doc.stepsCompleted.length`, `totalSteps: doc.totalSteps`, `phaseId`
  - [x] Inactive and completed cards continue to show CommandBadge
- [x] Task 4: Verify visual and accessibility
  - [x] Progress bar uses phase accent color (blue/green/orange/purple based on `phaseId`)
  - [x] Track background uses `var(--color-bg-surface)` or `var(--color-inactive)`
  - [x] `role="progressbar"` announces correctly to screen readers
  - [x] Reduced motion: fill appears instantly without animation

## Dev Notes

### Component Architecture

StepProgressBar is a **pure display component** with Framer Motion animation. No internal state beyond motion.

```tsx
'use client';

import { motion, useReducedMotion } from 'framer-motion';
import type { PhaseData } from '@/types/bmad';

type StepProgressBarProps = {
  stepsCompleted: number;
  totalSteps: number;
  phaseId: PhaseData['id'];
};

export default function StepProgressBar({ stepsCompleted, totalSteps, phaseId }: StepProgressBarProps) {
  const shouldReduceMotion = useReducedMotion();
  const percentage = totalSteps > 0 ? (stepsCompleted / totalSteps) * 100 : 0;

  return (
    <div>
      <span className="text-xs text-[var(--color-text-secondary)]">
        Step {stepsCompleted} of {totalSteps}
      </span>
      <div
        className="mt-1 h-1.5 w-full rounded-full bg-[var(--color-inactive)]"
        role="progressbar"
        aria-valuenow={stepsCompleted}
        aria-valuemin={0}
        aria-valuemax={totalSteps}
      >
        <motion.div
          className="h-full rounded-full"
          style={{ backgroundColor: `var(--color-${phaseId})` }}
          initial={shouldReduceMotion ? false : { width: '0%' }}
          animate={{ width: `${percentage}%` }}
          transition={{ duration: shouldReduceMotion ? 0 : 0.4, ease: 'easeOut' }}
        />
      </div>
    </div>
  );
}
```

### WorkflowCard Integration

The key change is **conditional rendering** in the bottom section of WorkflowCard. Currently line ~100-102:

```tsx
// BEFORE:
<div className="mt-2">
  <CommandBadge command={workflow.command} />
</div>

// AFTER:
<div className="mt-2">
  {state === 'active' && activeDoc ? (
    <StepProgressBar
      stepsCompleted={activeDoc.stepsCompleted.length}
      totalSteps={activeDoc.totalSteps}
      phaseId={phaseId}
    />
  ) : (
    <CommandBadge command={workflow.command} />
  )}
</div>
```

The `activeDoc` variable needs to be extracted from the existing `getCardState` logic. Currently `getCardState` finds the matching doc but only returns the state string. Refactor to also expose the matched document:

```tsx
// Extract the active document for reuse
const activeDoc = activeDocuments.find(d => d.file === workflow.outputDoc) ?? null;
const state = getCardStateFromDoc(activeDoc);
```

This is a minimal refactor — `getCardState` already does this lookup internally. Just hoist the `find` result.

### Phase Accent Color for Fill

The fill bar uses `var(--color-${phaseId})` where `phaseId` is one of: `analysis`, `planning`, `solutioning`, `implementation`. These CSS custom properties are already defined in `globals.css`:
- `--color-analysis`: #3b82f6 (blue)
- `--color-planning`: #22c55e (green)
- `--color-solutioning`: #f97316 (orange)
- `--color-implementation`: #a855f7 (purple)

WorkflowCard already receives `phaseId` as a prop — pass it through to StepProgressBar.

### Track Background Color

Use `var(--color-inactive)` (#3f3f46) for the track background. This provides sufficient contrast against the fill color on the dark theme.

### What This Story Creates/Modifies

```
src/
└── components/
    ├── StepProgressBar.tsx   ← NEW
    └── WorkflowCard.tsx      ← MODIFY: conditionally render StepProgressBar vs CommandBadge
```

### What This Story Does NOT Include

- No click interaction on the progress bar
- No tooltip showing step names
- No step-by-step detail expansion
- No changes to ProgressStrip (that's Story 3.1)
- No changes to `ActiveDocument` type or parser

### Dependencies

- Story 2.4 MUST be complete (WorkflowCard exists with CommandBadge rendering)
- Story 3.1 is NOT a dependency — these two stories are independent
- `ActiveDocument` type from `@/types/bmad` already exists
- `WorkflowCard` already receives `activeDocuments` prop and has `getCardState` logic

### Anti-Patterns

- Do NOT render StepProgressBar on inactive or completed cards — only active/in-progress
- Do NOT remove CommandBadge from the codebase — it's still used on inactive/completed cards
- Do NOT hardcode colors — use `var(--color-${phaseId})` for fill, `var(--color-inactive)` for track
- Do NOT skip the `useReducedMotion` check — animation MUST respect user preference
- Do NOT add a new prop to WorkflowCard — `activeDocuments` and `phaseId` already exist
- Do NOT redefine types locally — import from `@/types/bmad`

### Previous Story Learnings

From Epic 2 WorkflowCard (Story 2.4):
- `getCardState()` already does the `activeDocuments.find()` lookup — reuse that result
- `phaseId` is already a prop on WorkflowCard — available for accent color
- `useReducedMotion` pattern is established in WorkflowCard for stagger animations
- The `mt-2` container at the bottom of the card is where CommandBadge lives — swap logic goes here

From OptionalBadge (Story 2.5):
- Simple display components with minimal props work well
- `var(--color-*)` pattern is consistent and reliable

### Existing Code Context

**WorkflowCard.tsx key facts:**
- Line 4: imports `ActiveDocument` type
- Line 8-10: `CardState` type and props include `activeDocuments`
- Line 17-22: `getCardState()` finds matching doc and returns state
- Line 100-102: bottom section renders `<CommandBadge command={workflow.command} />`
- The card already knows its state — just need to add conditional rendering

### Project Structure Notes

- StepProgressBar.tsx goes in `src/components/` per architecture spec
- Only 2 files touched: new component + WorkflowCard modification
- No changes to page.tsx, types, or lib files

### References

- [Source: _bmad-output/planning-artifacts/architecture.md#Structure Patterns] — StepProgressBar.tsx location
- [Source: _bmad-output/planning-artifacts/architecture.md#Data Contract] — ActiveDocument type
- [Source: _bmad-output/planning-artifacts/ux-design-specification.md#StepProgressBar] — "Step X of Y" + filled bar + 400ms animation
- [Source: _bmad-output/planning-artifacts/ux-design-specification.md#Animation System] — progress bar fill: 400ms ease-out, prefers-reduced-motion
- [Source: _bmad-output/planning-artifacts/ux-design-specification.md#Accessibility] — role="progressbar", aria-valuenow/min/max
- [Source: _bmad-output/planning-artifacts/epics.md#Story 3.2] — acceptance criteria
- [Source: _bmad-output/planning-artifacts/prd.md#FR12] — view current step and total steps
- [Source: src/components/WorkflowCard.tsx] — integration point, lines 17-22 (getCardState), lines 100-102 (CommandBadge)
- [Source: src/types/bmad.ts] — ActiveDocument type (file, stepsCompleted, totalSteps)

## Dev Agent Record

### Agent Model Used

Claude Opus 4.6

### Debug Log References

- Inlined `getCardState` logic into WorkflowCard to hoist `activeDoc` variable for reuse by StepProgressBar; removed now-unused standalone function

### Completion Notes List

- Created StepProgressBar with "Step X of Y" text and animated fill bar using Framer Motion
- Fill bar uses `var(--color-${phaseId})` for phase-specific accent colors (blue/green/orange/purple)
- Track background uses `var(--color-inactive)` for consistent dark theme contrast
- Animation: 400ms ease-out from 0% to target width, respects `useReducedMotion` (instant if reduced)
- Full accessibility: `role="progressbar"` with `aria-valuenow`, `aria-valuemin`, `aria-valuemax`
- Integrated into WorkflowCard: active cards show StepProgressBar instead of CommandBadge
- Inactive/completed cards continue showing CommandBadge unchanged
- Hoisted `activeDocuments.find()` result as `activeDoc` variable for clean conditional rendering
- 7 unit tests covering: text label, ARIA attributes, fill width calculation, phase color, 0-step edge case, 100% completion, track background

### Change Log

- 2026-03-03: Implemented Story 3.2 — StepProgressBar component with Framer Motion animation and WorkflowCard integration
- 2026-03-03: Code review fixes — clamped percentage to 100% max, added aria-label to progressbar, removed redundant null guard in WorkflowCard, added 3 tests (clamp overflow, aria-label, reduced-motion path)

### File List

- `src/components/StepProgressBar.tsx` — NEW: StepProgressBar component with animated fill
- `src/components/WorkflowCard.tsx` — MODIFIED: conditional rendering of StepProgressBar vs CommandBadge for active cards
- `tests/components/StepProgressBar.test.tsx` — NEW: 10 unit tests for StepProgressBar (3 added in code review)
