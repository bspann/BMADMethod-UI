# Story 6.2: Workflow Timeline Connector

Status: done

## Story

As a user,
I want workflow cards connected by a vertical timeline with numbered step circles,
so that I see the workflows as an ordered sequence of steps to follow.

## Acceptance Criteria

1. **Given** a phase is selected and its workflow cards render, **When** the cards display, **Then** each card has a numbered circle to its left showing its position (1, 2, 3...).
2. A vertical connecting line runs between consecutive numbered circles, creating a continuous timeline from first to last card.
3. The numbered circle for the current/active workflow uses the phase accent color fill with white text.
4. Completed workflow circles use `var(--color-success)` fill with a checkmark (✓) instead of a number.
5. Inactive/upcoming workflow circles use `var(--color-bg-elevated)` with `var(--color-text-secondary)` number and a border of `var(--color-border)`.
6. The vertical connecting line uses `var(--color-border)` — solid between completed steps, dashed between upcoming steps.
7. The timeline connector is outside the card boundary — cards remain visually distinct from the connector.
8. Numbered circles are `aria-hidden="true"` — they are decorative supplements to the card's existing `aria-label`.
9. The timeline layout works on mobile — circles can shrink to 24px minimum, line remains visible.
10. Card stagger animation (30ms per card) applies to both the circle and the card together.
11. `prefers-reduced-motion` is respected for all animations.

## Tasks / Subtasks

- [x] Task 1: Create timeline layout wrapper in page.tsx (AC: #1, #2, #7)
  - [x] Wrap workflow cards in a flex/grid layout with timeline gutter on the left
  - [x] Timeline gutter: ~32px wide (24px mobile), contains circles and connecting line
  - [x] Each row: `[circle + line segment]  [WorkflowCard]`
  - [x] Use flex column for vertical line within gutter
- [x] Task 2: Create `TimelineStep` component or inline markup (AC: #1, #3, #4, #5, #8)
  - [x] Numbered circle: `w-6 h-6 sm:w-8 sm:h-8 rounded-full flex items-center justify-center text-xs sm:text-sm font-medium`
  - [x] Active state: inline `style={{ backgroundColor: var(--color-${phaseId}) }} text-white`
  - [x] Completed state: `bg-[var(--color-success)] text-white` with ✓ instead of number
  - [x] Inactive state: `bg-[var(--color-bg-elevated)] text-[var(--color-text-secondary)] border border-[var(--color-border)]`
  - [x] `aria-hidden="true"` on parent gutter div (hides circles and lines)
- [x] Task 3: Render vertical connecting line (AC: #2, #6)
  - [x] Between each circle, render a vertical line segment
  - [x] Line segment fills space via `flex-1 w-px my-1`
  - [x] Solid line after completed step, dashed after incomplete (`border-dashed`)
  - [x] Line uses `var(--color-border)` color
  - [x] Last card has no line below its circle (`!isLast` guard)
- [x] Task 4: Derive card state for timeline (AC: #3, #4, #5)
  - [x] `getWorkflowState()` helper at module level — reuses `activeDocuments.find` pattern
  - [x] `state` passed to `circleClasses()` for color/icon determination
- [x] Task 5: Animation integration (AC: #10, #11)
  - [x] Circle is `motion.div` with `delay: i * 0.03, duration: 0.2` — synced with WorkflowCard stagger
  - [x] `shouldReduceMotion` guard: `initial={shouldReduceMotion ? false : { opacity: 0 }}`
- [x] Task 6: Mobile responsiveness (AC: #9)
  - [x] Circle: `w-6 h-6 text-xs` default, `sm:w-8 sm:h-8 sm:text-sm` on larger screens
  - [x] Gutter: `w-6 sm:w-8` (24px mobile, 32px desktop)
  - [x] Connecting line: `w-px` — 1px, remains visible at all sizes
- [x] Task 7: Update page tests (AC: all)
  - [x] Test: numbered circles render with correct sequence numbers
  - [x] Test: active workflow circle has accent color
  - [x] Test: completed workflow circle shows checkmark
  - [x] Test: inactive circles have muted styling
  - [x] Test: circles are aria-hidden (via parent gutter)
  - [x] Test: vertical line exists between cards

## Dev Notes

### Design Reference

Inspired by Design-OS vertical timeline:
- Numbered circles (→, 2, 3...) connected by vertical lines alongside content cards
- Active step has a filled arrow/accent circle
- Creates a clear sequential flow: "do this, then this, then this"

### Layout Architecture

Current page.tsx renders cards in a `flex flex-col gap-3` container. Add a timeline gutter:

```tsx
<div className="flex flex-col">
  {selectedPhaseData.workflows.map((wf, i) => {
    const state = getWorkflowState(wf, data.activeDocuments);
    const isLast = i === selectedPhaseData.workflows.length - 1;
    return (
      <div key={wf.id} className="flex gap-4">
        {/* Timeline gutter */}
        <div className="flex flex-col items-center w-8 flex-shrink-0">
          {/* Numbered circle */}
          <div
            className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${circleClasses(state, phaseId)}`}
            aria-hidden="true"
          >
            {state === 'completed' ? '✓' : i + 1}
          </div>
          {/* Connecting line */}
          {!isLast && (
            <div className={`flex-1 w-px my-1 ${
              state === 'completed' ? 'bg-[var(--color-border)]' : 'border-l border-dashed border-[var(--color-border)]'
            }`} />
          )}
        </div>
        {/* Card */}
        <div className="flex-1 mb-3">
          <WorkflowCard workflow={wf} phaseId={...} index={i} activeDocuments={...} />
        </div>
      </div>
    );
  })}
</div>
```

### State Derivation

Reuse the same logic from WorkflowCard:

```tsx
function getWorkflowState(wf: WorkflowData, activeDocuments: ActiveDocument[]): CardState {
  const doc = activeDocuments.find(d => d.file === wf.outputDoc);
  if (!doc) return 'inactive';
  return doc.stepsCompleted.length >= doc.totalSteps && doc.totalSteps > 0 ? 'completed' : 'active';
}
```

Extract this to a shared utility or keep inline in page.tsx. Do NOT duplicate logic — keep single source of truth.

### Circle Color Classes

```tsx
function circleClasses(state: CardState, phaseId: string): string {
  if (state === 'completed') return 'bg-[var(--color-success)] text-white';
  if (state === 'active') return `text-white`;  // + inline style for bg
  return 'bg-[var(--color-bg-elevated)] text-[var(--color-text-secondary)] border border-[var(--color-border)]';
}
```

Active circle needs inline `style={{ backgroundColor: var(--color-${phaseId}) }}` since Tailwind can't do dynamic phase colors.

### What This Story Modifies

```
src/app/page.tsx              ← MODIFY: add timeline wrapper around WorkflowCards
tests/app/page.test.tsx       ← MODIFY: add timeline-related tests
```

### What This Story Does NOT Include

- No changes to WorkflowCard component itself — only the wrapper layout
- No changes to PhaseTabs
- No changes to card content or empty states (that's Story 6.3)
- No animation changes to cards — only adding circle animation sync

### Anti-Patterns

- Do NOT move card state logic into a new location — reuse or extract existing pattern
- Do NOT make timeline circles interactive — they are decorative
- Do NOT use `position: fixed` or `position: sticky` for the timeline — it scrolls with content
- Do NOT hardcode colors — use `var(--color-*)` tokens
- Do NOT remove the `gap-3` between cards — maintain spacing via timeline margin

### Dependencies

- Story 3.4 complete (page layout with tab-based rendering)
- WorkflowCard component unchanged
- `ActiveDocument` type from `@/types/bmad`

### Previous Story Learnings

From Story 2.4 (WorkflowCard):
- Card state derivation uses `activeDocuments.find(d => d.file === wf.outputDoc)` pattern
- Stagger delay: `index * 0.03` for 30ms per card
- `useReducedMotion` check established

From Story 3.4 (Page Layout):
- Cards wrapped in `AnimatePresence mode="wait"` with `motion.div key={selectedPhase}`
- Timeline wrapper should go INSIDE the AnimatePresence motion.div, not outside

### References

- [Source: Design-OS screenshot] — vertical timeline with numbered circles and connecting lines
- [Source: src/app/page.tsx] — current card rendering (lines 85-106)
- [Source: src/components/WorkflowCard.tsx] — card state logic (lines 21-24)
- [Source: src/types/bmad.ts] — WorkflowData, ActiveDocument, PhaseData types

## Dev Agent Record

### Agent Model Used

claude-sonnet-4-6 (implementation) + claude-sonnet-4-6 (code review + fixes)

### Debug Log References

None — implementation was straightforward inline layout in page.tsx.

### Completion Notes List

- Timeline implemented inline in page.tsx (no separate TimelineStep component needed)
- `aria-hidden="true"` placed on gutter div (hides circles + lines together — both decorative)
- AC#6 line logic: line after circle[i] is solid if state[i]=completed, dashed otherwise
- `circleClasses()` phaseId param removed (unused — active color applied via inline style at call site)
- Mobile responsive: circle shrinks `w-6/text-xs` → `sm:w-8/sm:text-sm`, gutter `w-6` → `sm:w-8`
- Circle animates as `motion.div` with `delay: i * 0.03` to sync with WorkflowCard stagger

### File List

- src/app/page.tsx (modified — timeline layout, circleClasses, getWorkflowState, responsive classes, motion circle)
- tests/app/page.test.tsx (modified — added inactive circle test, timeline connector describe block)
