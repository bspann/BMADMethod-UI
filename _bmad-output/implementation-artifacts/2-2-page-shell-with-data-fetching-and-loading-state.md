# Story 2.2: Page Shell with Data Fetching and Loading State

Status: done

## Story

As a user,
I want the page to load BMAD data and show skeleton placeholders while loading,
so that I see immediate visual feedback and no blank screen.

## Acceptance Criteria

1. **Given** the design system from Story 2.1 and the `/api/data` endpoint from Epic 1, **When** the root page (`src/app/page.tsx`) loads, **Then** it fetches `/api/data` once via `useEffect` and stores the result in `useState`.
2. While loading, skeleton placeholders (`animate-pulse` grey bars matching phase header dimensions) are displayed — no spinner overlay.
3. Once data loads, it passes `BmadData` as props to child components.
4. The page includes a skip-to-content link as the first focusable element targeting `#methodology-map`.
5. The project name from `BmadData.projectName` is displayed (FR25).
6. Data fetching only happens in `page.tsx` — no child components fetch from `/api/data`.

## Tasks / Subtasks

- [x] Task 1: Rewrite `src/app/page.tsx` as client component with data fetching (AC: #1, #3, #6)
  - [x] Add `'use client'` directive at top
  - [x] Import `BmadData` from `@/types/bmad`
  - [x] Add `useState<{ data: BmadData | null; errors: ParseError[] } | null>(null)` for API response
  - [x] Add `useState<boolean>(true)` for loading state
  - [x] Add `useEffect` that fetches `/api/data` once, calls `.json()`, stores result, sets loading false
  - [x] Remove all default create-next-app page content
- [x] Task 2: Implement skeleton loading state (AC: #2)
  - [x] When `loading === true`, render 4 skeleton blocks matching phase header dimensions
  - [x] Each skeleton: full-width, `h-14`, `rounded-lg`, `bg-[var(--color-bg-surface)]`, `animate-pulse`
  - [x] Stack with `gap-3` to match future PhaseAccordion spacing
  - [x] No spinner overlay — skeletons only
- [x] Task 3: Add skip-to-content link (AC: #4)
  - [x] Add `<a href="#methodology-map" className="sr-only focus:not-sr-only ...">Skip to methodology map</a>` as first element in the page
  - [x] On focus, link becomes visible with focus ring styling
- [x] Task 4: Display project name (AC: #5)
  - [x] Once data loads, render `data.projectName` in a visible location (e.g., below hero area or in header)
  - [x] Use `text-sm text-[var(--color-text-secondary)]` styling
- [x] Task 5: Implement data-loaded layout structure (AC: #3)
  - [x] Create the page layout with `id="methodology-map"` on the main content section
  - [x] Pass `data` as props to placeholder child component slots (actual components come in Stories 2.3–2.5)
  - [x] Add placeholder comments for where `PhaseAccordion`, `WorkflowCard`, etc. will be rendered
  - [x] Max content width `1280px` centered with horizontal padding `24px` mobile / `48px` desktop

## Dev Notes

### Page Architecture — Client Component

This page MUST be a client component (`'use client'`) because it uses `useState` and `useEffect` for data fetching. This is the architecture decision from [architecture.md#Frontend Architecture]:

```typescript
'use client';

import { useState, useEffect } from 'react';
import type { BmadData, ParseError } from '@/types/bmad';

export default function Home() {
  const [response, setResponse] = useState<{ data: BmadData | null; errors: ParseError[] } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/data')
      .then(r => r.json())
      .then(res => {
        setResponse(res);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  // ... render logic
}
```

### Skeleton Pattern

Per UX spec: skeleton loading placeholders with `animate-pulse` — NO spinner overlay. Skeletons should match the dimensions of what they replace (phase accordion headers).

```tsx
{loading && (
  <div className="flex flex-col gap-3">
    {[...Array(4)].map((_, i) => (
      <div key={i} className="h-14 rounded-lg bg-[var(--color-bg-surface)] animate-pulse" />
    ))}
  </div>
)}
```

### Skip-to-Content Link

WCAG AA requires a skip navigation link as the first focusable element:

```tsx
<a
  href="#methodology-map"
  className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:px-4 focus:py-2 focus:rounded focus:bg-[var(--color-bg-elevated)] focus:text-[var(--color-text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-analysis)]"
>
  Skip to methodology map
</a>
```

### Layout Structure

```
max-w-[1280px] mx-auto px-6 md:px-12
```

Page padding: `24px` (mobile = `px-6`) / `48px` (desktop = `md:px-12`) per UX spec spacing foundation.

### Data Flow — Root Only

Architecture mandate: data fetching ONLY in `page.tsx`. All child components receive data as props. Never fetch `/api/data` in child components. [Source: architecture.md#State Management Patterns]

### What This Story Creates/Modifies

```
src/
└── app/
    └── page.tsx    ← MODIFY: rewrite as client component with data fetching + skeletons
```

### What This Story Does NOT Include

- No actual PhaseAccordion, WorkflowCard, or other components — those are Stories 2.3–2.5
- No error state handling (ErrorNotice, NoInstallScreen) — those are Epic 4
- No HeroSection — that's Epic 4 (Story 4.1)
- No ProgressStrip — that's Epic 3

### Dependencies

- Story 2.1 MUST be complete (design tokens in globals.css, Geist font in layout.tsx)
- Epic 1 Story 1.4 MUST be complete (`/api/data` endpoint exists and returns `{ data, errors }`)
- Epic 1 Story 1.2 MUST be complete (`BmadData`, `ParseError` types in `@/types/bmad`)

### Previous Story Context (Story 2.1)

Story 2.1 establishes:
- All CSS custom properties in globals.css
- Geist Sans font in layout.tsx
- Dark theme base styling on body

This story builds on that foundation to create the page shell.

### Anti-Patterns

- Do NOT fetch data in any child component — only in `page.tsx` [Source: architecture.md#State Management Patterns]
- Do NOT use a spinner overlay — skeletons only [Source: ux-design-specification.md]
- Do NOT use `getServerSideProps` or Server Component data fetching — use client-side `useEffect` + `fetch` [Source: architecture.md#Frontend Architecture]
- Do NOT hardcode hex colors — use `var(--color-*)` tokens
- Do NOT add error handling UI (ErrorNotice/NoInstallScreen) — that's Epic 4
- Do NOT import `fs` or any Node.js modules — this is a client component

### References

- [Source: _bmad-output/planning-artifacts/architecture.md#Frontend Architecture] — client-side fetch, useState, no global state
- [Source: _bmad-output/planning-artifacts/architecture.md#State Management Patterns] — root-level fetch, props down
- [Source: _bmad-output/planning-artifacts/architecture.md#Structure Patterns] — page.tsx role
- [Source: _bmad-output/planning-artifacts/ux-design-specification.md#Spacing & Layout Foundation] — 1280px max, padding values
- [Source: _bmad-output/planning-artifacts/ux-design-specification.md#Accessibility Considerations] — skip-to-content link
- [Source: _bmad-output/planning-artifacts/epics.md#Story 2.2] — acceptance criteria

## Dev Agent Record

### Agent Model Used
Claude Opus 4.6

### Debug Log References
N/A

### Completion Notes List
- Rewrote page.tsx as 'use client' with useState/useEffect data fetching
- 4 skeleton pulse placeholders during loading
- Skip-to-content link (#methodology-map) as first focusable element
- Project name displayed from BmadData.projectName
- Max-width 1280px centered layout with responsive padding
- Data fetching only in page.tsx, passed as props to children

### Code Review Fixes (2026-03-03)
- [M1] Response-level parse errors now logged via `console.warn` when `res.errors.length > 0`
- [M2] Project name now renders with `"Project:"` label prefix for semantic context
- [M3] Added `h-5 w-48 animate-pulse` skeleton for project name area during loading — prevents CLS
- [L2] Project name guarded with `data?.projectName &&` to avoid empty `<p>` on empty string
- [C1] All task checkboxes updated to `[x]` (were left unchecked by dev agent)
- [M4] Added code comment marking empty state as intentional deferral to Epic 4

### File List
- src/app/page.tsx (modified)
