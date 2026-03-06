# Story 3.1: ProgressStrip Component

Status: done

<!-- Note: Validation is optional. Run validate-create-story for quality check before dev-story. -->

## Story

As a user,
I want a persistent bar at the top of the page showing my active workflow documents and their step completion,
so that I always know where I am in my project without scrolling or hunting.

## Acceptance Criteria

1. **Given** BMAD data is loaded with active planning documents, **When** the ProgressStrip renders, **Then** it is sticky at the top of the page (`position: sticky; top: 0; z-index: 50`) with a fixed height of 56px.
2. It displays the active document name on the left.
3. It displays step completion indicators on the right: green (✓) for done, accent color with caret (▶) for current, grey (○) for upcoming (FR13).
4. When multiple active documents exist, they are shown sequentially in the strip (FR14).
5. When no active documents exist, it shows "No active workflow" in `text-secondary` — the strip remains visible, not hidden.
6. The strip has `role="status"` and `aria-live="polite"` for screen reader announcements.
7. Step indicators use color + icon — not color alone (NFR7).
8. The strip reads left-to-right: completed → current → upcoming.

## Tasks / Subtasks

- [x] Task 1: Create `src/components/ProgressStrip.tsx` (AC: #1, #2, #3, #5, #6, #7, #8)
  - [x] Accept `activeDocuments: ActiveDocument[]` prop
  - [x] Render sticky container: `sticky top-0 z-50` with 56px height, `bg-[var(--color-bg-base)]` background, `border-b border-[var(--color-border)]`
  - [x] For each active document, render document name (left) and step indicators (right)
  - [x] Step indicator logic: for each step index 0..totalSteps-1, render:
    - If index < stepsCompleted.length: green ✓ (`var(--color-success)`)
    - If index === stepsCompleted.length: phase accent ▶ (current step)
    - If index > stepsCompleted.length: grey ○ (`var(--color-inactive)`)
  - [x] When `activeDocuments` is empty, render "No active workflow" in `text-[var(--color-text-secondary)]`
  - [x] Add `role="status"` and `aria-live="polite"` to the container
  - [x] Step indicators must use icon + color (✓/▶/○ symbols), never color alone
- [x] Task 2: Wire ProgressStrip into `src/app/page.tsx` (AC: #1, #4)
  - [x] Import ProgressStrip component
  - [x] Render ProgressStrip above the methodology map and project name
  - [x] Pass `data.activeDocuments` (or empty array when loading/no data)
  - [x] Ensure ProgressStrip is outside the max-width container so it spans full viewport width
  - [x] Add skeleton placeholder for ProgressStrip during loading (56px height, animate-pulse)
- [x] Task 3: Handle multiple active documents display (AC: #4)
  - [x] When multiple active docs exist, show them stacked or side-by-side within the 56px strip
  - [x] Recommended: horizontal row with each doc as a chip/segment (name + indicators)
  - [x] If overflow, truncate document names with ellipsis
- [x] Task 4: Verify accessibility and visual (AC: #6, #7)
  - [x] Screen reader test: `role="status"` announces strip content
  - [x] Step indicators readable without color (✓/▶/○ are icon-based)
  - [x] Keyboard: strip is informational only, no interactive elements needed

## Dev Notes

### Component Architecture

ProgressStrip is a **pure display component** — props in, JSX out. No internal state. It receives `activeDocuments` from `page.tsx` and renders step indicators.

```tsx
import type { ActiveDocument } from '@/types/bmad';

type ProgressStripProps = {
  activeDocuments: ActiveDocument[];
};

export default function ProgressStrip({ activeDocuments }: ProgressStripProps) {
  // ...
}
```

### ActiveDocument Type (from @/types/bmad)

```typescript
type ActiveDocument = {
  file: string;           // e.g. "prd.md"
  stepsCompleted: string[]; // array of completed step identifiers
  totalSteps: number;       // total step count from workflow definition
};
```

The parser already populates this from `stepsCompleted` frontmatter in planning documents, cross-referenced with workflow step counts. No changes to `bmad.ts` needed.

### Step Indicator Rendering Logic

For each active document, render `totalSteps` indicators in a row:

```tsx
{Array.from({ length: doc.totalSteps }, (_, i) => {
  if (i < doc.stepsCompleted.length) {
    // Completed step
    return <span key={i} className="text-[var(--color-success)]" aria-label="Completed">✓</span>;
  }
  if (i === doc.stepsCompleted.length) {
    // Current step
    return <span key={i} className="text-[var(--color-analysis)]" aria-label="Current step">▶</span>;
  }
  // Upcoming step
  return <span key={i} className="text-[var(--color-inactive)]" aria-label="Upcoming">○</span>;
})}
```

**Note:** The current step indicator should use the phase accent color of the active document's phase. Since `ActiveDocument` doesn't include phase info, the indicator can default to `--color-analysis` (blue) or the dev agent can derive the phase from the document's workflow association. Keep it simple for MVP — a single accent color is acceptable.

### Page Layout Integration

The ProgressStrip must render **outside** the `max-w-[1280px]` container to span the full viewport width. Current `page.tsx` structure:

```tsx
// BEFORE (current):
<>
  <a href="#methodology-map" ...>Skip to content</a>
  <div className="max-w-[1280px] mx-auto px-6 md:px-12 py-8">
    {/* content */}
  </div>
</>

// AFTER (with ProgressStrip):
<>
  <a href="#methodology-map" ...>Skip to content</a>
  <ProgressStrip activeDocuments={data?.activeDocuments ?? []} />
  <div className="max-w-[1280px] mx-auto px-6 md:px-12 py-8">
    {/* content */}
  </div>
</>
```

The strip itself handles full-width styling and internal padding.

### Sticky Behavior

`position: sticky; top: 0; z-index: 50` — the strip stays pinned at the top as the user scrolls. The `bg-[var(--color-bg-base)]` background prevents content from bleeding through. A bottom border (`border-b border-[var(--color-border)]`) separates it from content below.

### Loading State

During data loading, render a skeleton placeholder matching the strip dimensions:

```tsx
{loading ? (
  <div className="sticky top-0 z-50 h-14 bg-[var(--color-bg-surface)] animate-pulse border-b border-[var(--color-border)]" />
) : (
  <ProgressStrip activeDocuments={data?.activeDocuments ?? []} />
)}
```

### Multiple Active Documents

When multiple documents are active (e.g., PRD and Architecture being worked simultaneously), display them in a horizontal row within the strip. Each document segment shows: `docName  ✓✓✓▶○○`. If the strip overflows horizontally, truncate document names.

### What This Story Creates/Modifies

```
src/
├── components/
│   └── ProgressStrip.tsx    ← NEW
└── app/
    └── page.tsx             ← MODIFY: add ProgressStrip rendering
```

### What This Story Does NOT Include

- No click interaction on the strip — it's informational only
- No animation on step indicators (those are in Story 3.2's StepProgressBar)
- No phase-specific accent colors on indicators (simplified for MVP)
- No mobile-specific responsive changes (deferred to Story 4.4)

### Dependencies

- Epic 1 complete (parser populates `activeDocuments` from frontmatter)
- Epic 2 complete (page.tsx exists with data fetching)
- No dependency on Story 3.2 — these can be developed independently

### Anti-Patterns

- Do NOT import `fs` in ProgressStrip — it's a browser-only component
- Do NOT fetch `/api/data` inside ProgressStrip — data comes via props from `page.tsx`
- Do NOT hardcode colors — use `var(--color-*)` custom properties
- Do NOT hide the strip when no active documents — show "No active workflow" message
- Do NOT redefine `ActiveDocument` type locally — import from `@/types/bmad`

### Previous Story Learnings

From Story 2.5 (OptionalBadge):
- Simple display components work well as pure functions with minimal props
- Absolute positioning patterns (used for OptionalBadge in WorkflowCard) work reliably
- `var(--color-*)` usage is consistent across all components
- Contrast ratios on dark backgrounds need verification (OptionalBadge noted marginal contrast)

### Project Structure Notes

- Alignment: ProgressStrip.tsx is at `src/components/ProgressStrip.tsx` per architecture spec
- No conflicts with existing components
- `page.tsx` modification is additive — existing phase accordion rendering unchanged

### References

- [Source: _bmad-output/planning-artifacts/architecture.md#Structure Patterns] — ProgressStrip.tsx file location
- [Source: _bmad-output/planning-artifacts/architecture.md#Data Contract] — ActiveDocument type definition
- [Source: _bmad-output/planning-artifacts/ux-design-specification.md#Color System] — step indicator colors
- [Source: _bmad-output/planning-artifacts/epics.md#Story 3.1] — acceptance criteria and FR coverage
- [Source: _bmad-output/planning-artifacts/prd.md#Live Workflow Progress Tracking] — FR11-FR14
- [Source: src/types/bmad.ts] — ActiveDocument type (confirmed: file, stepsCompleted, totalSteps)
- [Source: src/app/page.tsx] — current page structure for integration point

## Dev Agent Record

### Agent Model Used

Claude Opus 4.6

### Debug Log References

- Initial test run had DOM cleanup issue (multiple renders accumulating) — resolved by adding `afterEach(cleanup)` to test setup

### Completion Notes List

- Created ProgressStrip as pure display component with `ActiveDocument[]` prop
- Renders sticky bar (56px, `sticky top-0 z-50`) with document names and step indicators (✓/▶/○)
- Empty state shows "No active workflow" — strip remains visible per AC#5
- Multiple active documents displayed as horizontal row with truncation on overflow
- Full accessibility: `role="status"`, `aria-live="polite"`, icon+color indicators (never color alone)
- Wired into page.tsx outside max-width container for full viewport width
- Added skeleton placeholder during loading state
- Set up vitest + @testing-library/react test infrastructure (first test framework in project)
- 9 unit tests covering: empty state, accessibility attributes, sticky classes, single doc, multiple docs, step indicator logic, all-complete edge case, no-complete edge case

### Change Log

- 2026-03-03: Implemented Story 3.1 — ProgressStrip component with full test coverage
- 2026-03-03: Code review fixes — added npm test scripts, fixed skeleton bg-color mismatch (surface→base), documented stepsCompleted ordering assumption

### File List

- `src/components/ProgressStrip.tsx` — NEW: ProgressStrip component
- `src/app/page.tsx` — MODIFIED: added ProgressStrip import and rendering with loading skeleton
- `vitest.config.ts` — NEW: Vitest configuration with jsdom environment and path aliases
- `tests/setup.ts` — NEW: Test setup with jest-dom matchers and cleanup
- `tests/components/ProgressStrip.test.tsx` — NEW: 9 unit tests for ProgressStrip
