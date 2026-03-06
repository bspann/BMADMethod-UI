# Story 5.3: DocumentSections Component

Status: ready-for-dev

## Story

As a user,
I want to see generated document content as collapsible sections inside workflow cards,
So that I can browse my generated documents without leaving the dashboard.

## Acceptance Criteria

1. Displays a vertical list of section rows, one per `DocumentSection` (FR28)
2. Each row shows the section heading as a clickable header
3. Collapsed sections show the `summary` text (first ~150 chars or first sentence) (FR30)
4. Clicking a section header expands it to show the full `content` (FR30)
5. Clicking again collapses it back to summary
6. Multiple sections can be open simultaneously
7. Section expand/collapse animates with Framer Motion (200ms ease-out, height 0→auto)
8. Each section header is a `<button>` with `aria-expanded`
9. Content region has `role="region"` with `aria-labelledby` linking to the header
10. Animations respect `prefers-reduced-motion`

## Tasks / Subtasks

- [ ] Task 1: Create `src/components/DocumentSections.tsx` (AC: #1-#10)
  - [ ] 1.1: Define props: `{ sections: DocumentSection[] }`
  - [ ] 1.2: Manage open/closed state with `useState<Set<number>>` (indexes of open sections)
  - [ ] 1.3: Render vertical list — one row per section
  - [ ] 1.4: Each row: `<button>` header with heading text + expand/collapse chevron indicator
  - [ ] 1.5: Collapsed state: show `summary` text below heading in muted color
  - [ ] 1.6: Expanded state: show full `content` (rendered as text, not parsed markdown for MVP)
  - [ ] 1.7: Toggle logic: click adds/removes index from `openSections` Set
  - [ ] 1.8: Add `aria-expanded` to each button, unique `id` for heading, `aria-labelledby` on content region
  - [ ] 1.9: Wrap expand/collapse in Framer Motion `AnimatePresence` + `motion.div` with height animation
  - [ ] 1.10: Use `useReducedMotion()` — if true, skip animation (instant show/hide)
- [ ] Task 2: Style with CSS custom properties (AC: #1-#3)
  - [ ] 2.1: Section headers: `text-sm font-medium text-[var(--color-text-primary)]`
  - [ ] 2.2: Summary text: `text-xs text-[var(--color-text-secondary)]` — truncated with ellipsis
  - [ ] 2.3: Expanded content: `text-sm text-[var(--color-text-secondary)]` with top border separator
  - [ ] 2.4: Section rows separated by subtle border `border-[var(--color-border)]`
- [ ] Task 3: Write tests in `src/components/DocumentSections.test.tsx` (AC: #1-#10)
  - [ ] 3.1: Test renders correct number of section rows
  - [ ] 3.2: Test collapsed sections show summary text
  - [ ] 3.3: Test clicking header expands section (shows content)
  - [ ] 3.4: Test clicking again collapses section
  - [ ] 3.5: Test multiple sections can be open simultaneously
  - [ ] 3.6: Test `aria-expanded` toggles correctly
  - [ ] 3.7: Test content region has `role="region"` and `aria-labelledby`
  - [ ] 3.8: Test `useReducedMotion` is respected (mock as `vi.fn(() => true)` and verify no animation)
  - [ ] 3.9: Test empty sections array renders nothing

## Dev Notes

### Architecture Context

From Architecture doc:
```typescript
// ✅ In DocumentSections.tsx — local useState per section
const [openSections, setOpenSections] = useState<Set<number>>(new Set())
```
[Source: _bmad-output/planning-artifacts/architecture.md#State Management Patterns]

`DocumentSections` is one of only two components that owns local state (the other is `page.tsx`). All other components are pure display.

### UX Design Requirements

From UX spec:
- Section expand/collapse: Framer Motion 200ms ease-out, height 0→auto
- Animations respect `prefers-reduced-motion`
- Collapsible sections with summaries inside workflow cards
[Source: _bmad-output/planning-artifacts/ux-design-specification.md]

### Implementation Approach

**Component structure:**
```tsx
'use client';
import { useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import type { DocumentSection } from '@/types/bmad';

type DocumentSectionsProps = { sections: DocumentSection[] };

export default function DocumentSections({ sections }: DocumentSectionsProps) {
  const [openSections, setOpenSections] = useState<Set<number>>(new Set());
  const shouldReduceMotion = useReducedMotion();
  // ... render sections
}
```

**Framer Motion height animation pattern:**
- Use `AnimatePresence` wrapping the expanded content
- `motion.div` with `initial={{ height: 0, opacity: 0 }}`, `animate={{ height: 'auto', opacity: 1 }}`, `exit={{ height: 0, opacity: 0 }}`
- `transition={{ duration: shouldReduceMotion ? 0 : 0.2, ease: 'easeOut' }}`
- Add `overflow: 'hidden'` on the motion.div to prevent content overflow during animation

**Content rendering:**
- For MVP, render `content` as plain text in a `<div>` with `whitespace-pre-wrap`
- Do NOT add a markdown renderer library — that's scope creep for this story
- The `summary` and `content` are already plain text strings from the parser

### Existing Code Patterns

**From WorkflowCard.tsx (framer-motion usage):**
- Uses `useReducedMotion()` — follow same pattern
- Uses `motion.div` with `initial`, `animate`, `transition` — follow same pattern
- Import: `import { motion, useReducedMotion } from 'framer-motion'`

**CSS custom properties used in existing components:**
- `var(--color-text-primary)`, `var(--color-text-secondary)`, `var(--color-text-disabled)`
- `var(--color-bg-surface)`, `var(--color-bg-elevated)`, `var(--color-border)`
- Never hardcode hex values

### Anti-Patterns — DO NOT

- Do NOT add a markdown rendering library (react-markdown, marked, etc.) — plain text for MVP
- Do NOT fetch data in this component — it receives `sections` as props
- Do NOT import `fs` — this is a browser-safe component
- Do NOT manage parent state — this component only manages its own `openSections`
- Do NOT use `useReducedMotion` as plain function — must be `vi.fn(() => false)` mock in tests
- Do NOT render if `sections` is empty or undefined — return `null`

### Testing Standards

- Test file: `src/components/DocumentSections.test.tsx` (co-located)
- Use vitest + @testing-library/react
- Mock `useReducedMotion` as `vi.fn(() => false)` (not plain `() => false`) so tests can override with `mockReturnValueOnce(true)`
- Use `fireEvent.click` to test expand/collapse
- Verify ARIA attributes with `getByRole` and attribute checks

### References

- [Source: _bmad-output/planning-artifacts/architecture.md#State Management Patterns] — `useState<Set<number>>` pattern
- [Source: _bmad-output/planning-artifacts/architecture.md#Frontend Architecture] — `DocumentSections` owns per-section open state
- [Source: _bmad-output/planning-artifacts/ux-design-specification.md] — animation specs (200ms ease-out)
- [Source: _bmad-output/planning-artifacts/epics.md#Story 5.3] — acceptance criteria
- [Source: src/components/WorkflowCard.tsx] — existing Framer Motion patterns to follow
- [Source: src/types/bmad.ts] — `DocumentSection` type (added in Story 5.1)

## Dev Agent Record

### Agent Model Used

{{agent_model_name_version}}

### Debug Log References

### Completion Notes List

### File List
