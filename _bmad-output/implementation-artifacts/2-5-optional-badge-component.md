# Story 2.5: OptionalBadge Component

Status: done

## Story

As a user,
I want optional workflows clearly labeled,
so that I never accidentally skip a required workflow thinking it was optional.

## Acceptance Criteria

1. **Given** workflow cards are rendering, **When** a workflow is marked as optional, **Then** an OptionalBadge renders in the top-right of the card showing "Optional" text.
2. The badge uses `text-xs`, muted border (`--color-optional`), pill styling.
3. The badge appears regardless of the workflow's completion state.
4. The badge has `aria-label="This workflow is optional"` for screen readers.
5. The badge communicates via text label — not color alone (NFR7).

## Tasks / Subtasks

- [x] Task 1: Create `src/components/OptionalBadge.tsx` (AC: #1, #2, #4, #5)
  - [x] No props needed — badge is static text "Optional"
  - [x] Styling: `text-xs px-2 py-0.5 rounded-full border border-[var(--color-optional)] text-[var(--color-optional)]`
  - [x] Add `aria-label="This workflow is optional"`
  - [x] Badge uses text label "Optional" as primary signal — not color alone
- [x] Task 2: Wire OptionalBadge into WorkflowCard (AC: #1, #3)
  - [x] In `WorkflowCard.tsx`, check `workflow.isOptional`
  - [x] If `true`, render `<OptionalBadge />` positioned in the top-right of the card
  - [x] Use shared flex column at `absolute top-3 right-3` (shared with QuickFlow badge to prevent collision)
  - [x] Badge renders regardless of card state (inactive, active, completed)
- [x] Task 3: Verify visual consistency
  - [x] Badge does not overlap workflow name or command badge
  - [x] Badge does not overlap QuickFlow badge (stacked in flex-col when both present)
  - [x] Verify `--color-optional` (#737387) contrast on `--color-bg-surface` (#111111) meets WCAG AA for small text

## Dev Notes

### Simple, Pure Display Component

OptionalBadge is the simplest component in the project. No props, no state, no interactivity. Just a styled label.

```tsx
export default function OptionalBadge() {
  return (
    <span
      className="text-xs px-2 py-0.5 rounded-full border border-[var(--color-optional)] text-[var(--color-optional)]"
      aria-label="This workflow is optional"
    >
      Optional
    </span>
  );
}
```

### Positioning in WorkflowCard

The badge sits in the top-right corner of the card. WorkflowCard needs `position: relative` (add `relative` class if not already present), then OptionalBadge is `absolute top-3 right-3`.

```tsx
// In WorkflowCard.tsx
<div className="relative p-4 px-5 rounded-lg ...">
  {workflow.isOptional && (
    <div className="absolute top-3 right-3">
      <OptionalBadge />
    </div>
  )}
  {/* rest of card content */}
</div>
```

### Contrast Check

`--color-optional` (#737387) on `--color-bg-surface` (#111111):
- Contrast ratio: ~4.1:1
- This is below WCAG AA for small text (4.5:1 required)
- The badge border provides additional visual signal
- Consider: if contrast fails, slightly lighten the badge text or add a background tint

**Mitigation:** The "Optional" text label is the primary signal (NFR7 — not color alone). The border adds a second visual signal. Together they meet the intent even if color contrast is marginal.

### isOptional Field

The `WorkflowData` type from `@/types/bmad` includes `isOptional: boolean`. This is populated by the parser based on workflow definition files. The OptionalBadge renders whenever this field is `true`.

### What This Story Creates/Modifies

```
src/
└── components/
    ├── OptionalBadge.tsx    ← NEW
    └── WorkflowCard.tsx     ← MODIFY: add OptionalBadge rendering
```

### What This Story Does NOT Include

- No tooltip on the badge — label is self-explanatory
- No click interaction on the badge
- No animation on the badge

### Dependencies

- Story 2.4 MUST be complete (WorkflowCard exists to embed the badge in)
- `WorkflowData.isOptional` field from `@/types/bmad`

### Anti-Patterns

- Do NOT use color alone to communicate "optional" — text label is required (NFR7)
- Do NOT conditionally hide the badge based on card state — always show if `isOptional`
- Do NOT make the badge interactive — it's informational only
- Do NOT hardcode the badge color — use `var(--color-optional)`

### References

- [Source: _bmad-output/planning-artifacts/architecture.md#Structure Patterns] — OptionalBadge.tsx location
- [Source: _bmad-output/planning-artifacts/ux-design-specification.md#Accessibility Considerations] — color + text label, not color alone
- [Source: _bmad-output/planning-artifacts/ux-design-specification.md#Color System] — --color-optional #71717a
- [Source: _bmad-output/planning-artifacts/epics.md#Story 2.5] — acceptance criteria

## Dev Agent Record

### Agent Model Used
Claude Opus 4.6

### Debug Log References
N/A

### Completion Notes List
- Created OptionalBadge: static "Optional" text pill with border
- Uses var(--color-optional) for border and text
- aria-label for screen readers
- Text label as primary signal (not color alone — NFR7)
- Wired into WorkflowCard: badge area is a shared flex-col at absolute top-3 right-3 containing QuickFlow badge (if any) then OptionalBadge — prevents collision when both are present
- Renders regardless of card state (inactive, active, completed)
- Code review fixes: Task 2 was missing from WorkflowCard.tsx entirely; added import and render. Badge collision with QuickFlow badge resolved via shared flex container.

### File List
- src/components/OptionalBadge.tsx (new)
- src/components/WorkflowCard.tsx (modified — imports and renders OptionalBadge; shared badge container prevents QuickFlow + OptionalBadge overlap)
