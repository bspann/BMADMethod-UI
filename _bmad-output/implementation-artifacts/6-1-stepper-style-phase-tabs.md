# Story 6.1: Stepper-Style Phase Tab Bar

Status: done

## Story

As a user,
I want the phase tab bar to show connecting lines between tabs like a stepper/breadcrumb,
so that I understand the phases are sequential steps in a methodology, not just categories.

## Acceptance Criteria

1. **Given** PhaseTabs renders 4 phase tabs, **When** the component mounts, **Then** horizontal dashed or solid connecting lines are visible between each tab, linking them visually as sequential steps.
2. Each tab retains its accent color dot indicator and name.
3. The selected tab retains its bold text and accent underline.
4. Connecting lines use `var(--color-border)` or `var(--color-inactive)` — subtle, not distracting.
5. Completed phases (all workflows completed) show a solid connecting line; upcoming phases show dashed lines.
6. The tab bar remains fully keyboard navigable (Arrow keys, Home, End, Enter, Space) — no behavior changes.
7. All existing ARIA attributes (`role="tablist"`, `role="tab"`, `aria-selected`, `aria-controls`) remain unchanged.
8. The stepper lines are hidden from screen readers (`aria-hidden="true"`).
9. Animation respects `prefers-reduced-motion`.
10. On mobile, the stepper lines scale/truncate gracefully — tabs remain usable at 44px touch targets.

## Tasks / Subtasks

- [x] Task 1: Add connecting lines between tabs in PhaseTabs.tsx (AC: #1, #4, #5, #8)
  - [x] Between each tab, render a horizontal line element (div or span)
  - [x] Line uses `border-top` or `height: 1px` with `var(--color-border)`
  - [x] Position line vertically centered with the tab text
  - [x] Dashed style by default: `border-dashed` or SVG dashed line
  - [x] Solid line when the left-side phase has all workflows completed
  - [x] Add `aria-hidden="true"` to all line elements
  - [x] Use `flex` layout: tab → line → tab → line → tab → line → tab
- [x] Task 2: Determine phase completion status (AC: #5)
  - [x] Add `isPhaseCompleted(phase, activeDocuments)` helper
  - [x] Phase is completed when ALL its workflows have matching `activeDocuments` where `stepsCompleted.length >= totalSteps && totalSteps > 0`
  - [x] Pass completion status to line rendering logic
- [x] Task 3: Visual refinement (AC: #2, #3, #4)
  - [x] Ensure accent dot, tab name, active indicator, and underline all render correctly with new layout
  - [x] Line should be `flex-1` to fill space between tabs evenly
  - [x] Line vertical position: centered relative to tab text (`items-center` on flex container)
- [x] Task 4: Mobile responsiveness (AC: #10)
  - [x] On small viewports, lines may shorten but tabs remain full-size touch targets
  - [x] Consider `overflow-x-auto` if tabs + lines exceed viewport width
  - [x] Lines can use `min-width: 8px` to prevent collapsing to zero
- [x] Task 5: Update PhaseTabs tests (AC: #6, #7)
  - [x] Verify all existing 23 tests still pass (no ARIA or behavior changes)
  - [x] Add test: connecting lines render between tabs
  - [x] Add test: connecting lines have aria-hidden="true"
  - [x] Add test: completed phase shows solid line
  - [x] Add test: non-completed phase shows dashed line

## Dev Notes

### Design Reference

Inspired by Design-OS stepper tab bar:
- Tabs connected by horizontal lines showing sequential progression
- Lines are subtle connectors, not dominant visual elements
- Gives the feeling of a workflow pipeline, not just a category switcher

### Implementation Approach

Current PhaseTabs renders tabs in a `flex` container. Add line elements between tabs:

```tsx
{phases.map((phase, index) => (
  <Fragment key={phase.id}>
    {index > 0 && (
      <div
        className={`flex-1 mx-1 border-t ${
          isPhaseCompleted(phases[index - 1], activeDocuments)
            ? 'border-solid border-[var(--color-border)]'
            : 'border-dashed border-[var(--color-inactive)]'
        }`}
        aria-hidden="true"
      />
    )}
    <button role="tab" ...>...</button>
  </Fragment>
))}
```

The flex container already uses `items-center` alignment, so lines will center vertically with tab text.

### Phase Completion Logic

```tsx
function isPhaseCompleted(phase: PhaseData, activeDocuments: ActiveDocument[]): boolean {
  if (phase.workflows.length === 0) return false;
  return phase.workflows.every(w => {
    const doc = activeDocuments.find(d => d.file === w.outputDoc);
    return doc && doc.stepsCompleted.length >= doc.totalSteps && doc.totalSteps > 0;
  });
}
```

**Note:** This is a heuristic — a phase is "completed" only when ALL its workflows have completed documents. Phases with no active documents are NOT completed.

### What This Story Modifies

```
src/components/PhaseTabs.tsx        ← MODIFY: add connecting lines and completion helper
tests/components/PhaseTabs.test.tsx ← MODIFY: add 4+ new tests
```

### What This Story Does NOT Include

- No changes to tab behavior, ARIA, or keyboard navigation
- No changes to page.tsx or WorkflowCard
- No changes to the tabpanel content area
- No step numbers on the tabs themselves (that's more of a timeline concept)

### Anti-Patterns

- Do NOT change any existing ARIA attributes or keyboard behavior
- Do NOT use images or SVG for lines — use CSS borders
- Do NOT hardcode colors — use `var(--color-*)` tokens
- Do NOT make lines interactive — they are purely decorative
- Do NOT remove the accent underline on selected tab — lines are additive

### Dependencies

- Story 3.3 complete (PhaseTabs exists)
- `ActiveDocument` type from `@/types/bmad`
- No new dependencies or packages needed

### References

- [Source: Design-OS screenshot] — stepper tab bar with connecting lines
- [Source: src/components/PhaseTabs.tsx] — current implementation (141 lines)
- [Source: _bmad-output/planning-artifacts/ux-design-specification.md#PhaseTabs] — tab bar spec
- [Source: src/types/bmad.ts] — PhaseData, ActiveDocument types

## Dev Agent Record

### Agent Model Used

claude-sonnet-4-6 (code-review pass: claude-sonnet-4-6)

### Debug Log References

None.

### Completion Notes List

- Implemented `isPhaseCompleted` helper at top of PhaseTabs.tsx (lines 29–35)
- Stepper line divs rendered via Fragment between each tab (lines 98–108)
- CSS fix applied during code review: unified both solid/dashed states to use `border-t` consistently (removed mixed `h-px bg-*` approach for solid case)
- 4 new tests added in `stepper connecting lines` describe block; all 29 tests pass (25 pre-existing + 4 new)
- Mobile: `min-w-2` prevents line collapse; parent `overflow-x-auto` deferred (not added — container managed by page.tsx outside story scope)

### File List

- src/components/PhaseTabs.tsx
- tests/components/PhaseTabs.test.tsx
