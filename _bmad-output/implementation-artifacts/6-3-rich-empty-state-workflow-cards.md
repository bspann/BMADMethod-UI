# Story 6.3: Rich Empty State Workflow Cards

Status: done

## Story

As a user,
I want workflow cards that haven't been started yet to show a rich, centered empty state with an icon, description, and prominent command,
so that I clearly see what each step does and exactly how to start it.

## Acceptance Criteria

1. **Given** a workflow card is in the inactive (not-started) state, **When** it renders, **Then** it displays a centered layout with: icon → headline → description → command CTA block.
2. The icon is a subtle document/workflow icon rendered at 40×40px using `var(--color-text-disabled)`.
3. The headline shows the workflow name centered, `text-lg font-semibold`, using `var(--color-text-secondary)` (not disabled — readable).
4. Below the headline, the workflow's agent name or a brief purpose description renders in `text-sm text-[var(--color-text-secondary)]`.
5. The command CTA block renders as a prominent centered pill/card showing:
   - Small label: "Run in Claude Code:" in `text-xs text-[var(--color-text-disabled)]`
   - Command text in `font-mono text-base` using `var(--color-text-primary)`
   - Background: `var(--color-bg-elevated)` with `var(--color-border)` border, rounded-lg, generous padding
6. Active cards continue rendering as before (caret, name, agent, StepProgressBar) — no changes to active state.
7. Completed cards continue rendering as before (checkmark, name, agent, CommandBadge) — no changes to completed state.
8. Cards with `documentSections` still render DocumentSections below — regardless of state.
9. The inactive card has a dashed border (`border-dashed border-[var(--color-border)]`) instead of solid, matching the Design-OS aesthetic.
10. The empty state card has more generous padding: `py-8 px-6` minimum, creating vertical breathing room.
11. The `role="article"` and `aria-label` on the card remain unchanged.
12. `prefers-reduced-motion` respected for any mount animation.

## Tasks / Subtasks

- [x] Task 1: Redesign inactive card layout in WorkflowCard.tsx (AC: #1, #2, #3, #4, #10)
  - [x] When `state === 'inactive'`, render centered column layout instead of current compact row
  - [x] Icon: inline SVG DocumentIcon at 40px, `text-[var(--color-text-disabled)]`, `aria-hidden="true" focusable="false"`
  - [x] Headline: workflow name centered, `text-lg font-semibold text-[var(--color-text-secondary)]`
  - [x] Subtitle: agent name centered, `text-sm text-[var(--color-text-secondary)]`
  - [x] Padding: `py-8 px-6` on inactive card
- [x] Task 2: Create CommandCTA block replacing CommandBadge for inactive cards (AC: #5)
  - [x] Centered block: `bg-[var(--color-bg-elevated)] border border-[var(--color-border)] rounded-lg px-6 py-3`
  - [x] "Run in Claude Code:" label in `text-xs text-[var(--color-text-disabled)]`
  - [x] Command text: `font-mono text-base text-[var(--color-text-primary)]`
  - [x] Block centered with `mx-auto max-w-xs`; `data-testid="command-cta"` for tests
- [x] Task 3: Apply dashed border to inactive cards (AC: #9)
  - [x] `border border-dashed border-[var(--color-border)]` on inactive card
  - [x] No solid background fill — card is transparent/outlined
- [x] Task 4: Preserve active and completed states (AC: #6, #7, #8)
  - [x] Active cards: unchanged — caret, name row, StepProgressBar, solid bg
  - [x] Completed cards: unchanged — checkmark, name row, CommandBadge, solid bg
  - [x] DocumentSections: renders for all states when `documentSections` present
- [x] Task 5: Update WorkflowCard tests
  - [x] Test: inactive card renders centered layout with icon
  - [x] Test: inactive card shows "Run in Claude Code:" label with command
  - [x] Test: inactive card has dashed border class
  - [x] Test: inactive card has generous padding (py-8)
  - [x] Test: active card layout unchanged (compact row, no dashed border)
  - [x] Test: completed card layout unchanged (compact row, no dashed border)
  - [x] Test: aria-label suffixes correct per state

## Dev Notes

### Design Reference

Inspired by Design-OS workflow cards:
- Large cards with centered content for incomplete workflows
- Document icon centered above the headline
- "Run in Claude Code: /command" as a prominent call-to-action
- Dashed border gives a "placeholder/todo" feel — not yet solid/complete

### Implementation Approach

WorkflowCard currently renders the same compact layout for all states. Split into two rendering paths:

```tsx
export default function WorkflowCard({ workflow, phaseId, index, activeDocuments = [] }: WorkflowCardProps) {
  // ... existing state derivation ...

  if (state === 'inactive') {
    return (
      <motion.div
        role="article"
        aria-label={`${workflow.name} workflow — inactive`}
        className="relative rounded-lg border border-dashed border-[var(--color-border)] py-8 px-6 text-center"
        initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: shouldReduceMotion ? 0 : index * 0.03, duration: 0.2 }}
      >
        {/* Badges */}
        {(isQuickFlow || workflow.isOptional) && (
          <div className="absolute top-3 right-3 ...">...</div>
        )}

        {/* Icon */}
        <div className="mx-auto mb-3 w-10 h-10 flex items-center justify-center text-[var(--color-text-disabled)]">
          <DocumentIcon />
        </div>

        {/* Headline */}
        <h3 className="text-lg font-semibold text-[var(--color-text-secondary)]">
          {workflow.name}
        </h3>

        {/* Subtitle */}
        <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
          {workflow.agent}
        </p>

        {/* Command CTA */}
        <div className="mt-4 mx-auto max-w-xs rounded-lg bg-[var(--color-bg-elevated)] border border-[var(--color-border)] px-6 py-3">
          <span className="block text-xs text-[var(--color-text-disabled)]">Run in Claude Code:</span>
          <span className="block font-mono text-base text-[var(--color-text-primary)] mt-0.5">{workflow.command}</span>
        </div>

        {/* Document sections if present */}
        {workflow.documentSections?.length > 0 && (
          <div className="mt-4 text-left">
            <DocumentSections sections={workflow.documentSections} />
          </div>
        )}
      </motion.div>
    );
  }

  // ... existing active/completed rendering unchanged ...
}
```

### Icon Component

Use a simple inline SVG for the document icon — no new dependency:

```tsx
function DocumentIcon() {
  return (
    <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14 2 14 8 20 8" />
      <line x1="16" y1="13" x2="8" y2="13" />
      <line x1="16" y1="17" x2="8" y2="17" />
    </svg>
  );
}
```

Keep the icon local to WorkflowCard.tsx — it's only used here.

### What This Story Modifies

```
src/components/WorkflowCard.tsx       ← MODIFY: split inactive rendering path
tests/components/WorkflowCard.test.tsx ← MODIFY: add inactive empty state tests (create if missing)
```

### What This Story Does NOT Include

- No changes to CommandBadge component — it's still used on completed cards
- No changes to StepProgressBar — still used on active cards
- No changes to page.tsx layout or PhaseTabs
- No copy-to-clipboard for the command (Phase 2 feature)
- No workflow purpose/description text (not in current data model — agent name serves as subtitle)

### Anti-Patterns

- Do NOT change active or completed card rendering — only inactive
- Do NOT remove CommandBadge from codebase — completed cards still use it
- Do NOT add new props to WorkflowCard — existing props sufficient
- Do NOT hardcode colors — use `var(--color-*)` tokens
- Do NOT use an external icon library — inline SVG keeps deps minimal
- Do NOT make the command CTA block a button/link — it's informational (copy-to-clipboard is Phase 2)

### Dependencies

- Story 2.4 complete (WorkflowCard base)
- Story 6.2 optional but complementary (timeline connector wraps cards)
- No new packages needed

### Previous Story Learnings

From Story 2.4 (WorkflowCard):
- Card state derivation is inline: `activeDoc` → active/completed, else inactive
- `motion.div` with stagger animation already established
- `isQuickFlow` and `OptionalBadge` positioned absolutely in top-right
- `hover:bg-[var(--color-bg-elevated)]` on inactive cards — may need adjustment for dashed-border style

From Story 3.2 (StepProgressBar):
- Active card rendering works well as compact info row
- Conditional rendering pattern: `state === 'active' ? <Progress/> : <Badge/>`

### References

- [Source: Design-OS screenshot] — large centered cards with icon, headline, description, command CTA
- [Source: src/components/WorkflowCard.tsx] — current implementation (117 lines)
- [Source: src/components/CommandBadge.tsx] — existing command pill (13 lines, unchanged)
- [Source: _bmad-output/planning-artifacts/ux-design-specification.md#WorkflowCard] — card states spec
- [Source: src/types/bmad.ts] — WorkflowData type (no changes needed)

## Dev Agent Record

### Agent Model Used

claude-sonnet-4-6 (implementation) + claude-sonnet-4-6 (code review + fixes)

### Debug Log References

None — inactive rendering path added as early-return branch in WorkflowCard.tsx, no ambiguous logic.

### Completion Notes List

- Inactive state implemented as early-return branch (lines 39-90) before active/completed rendering
- `DocumentIcon` SVG: `aria-hidden="true"` and `focusable="false"` — prevents screen reader exposure and IE focus on decorative SVG
- CommandCTA block uses `data-testid="command-cta"` for testability
- `CommandBadge` import kept — still used by completed state
- `hover:bg-[var(--color-bg-elevated)]` NOT added to inactive cards — dashed-border style is intentionally placeholder/static
- All existing active/completed rendering paths unchanged

### File List

- src/components/WorkflowCard.tsx (modified — inactive early-return branch, DocumentIcon SVG with focusable="false")
- tests/components/WorkflowCard.test.tsx (created — 14 tests across inactive/active/completed states)
