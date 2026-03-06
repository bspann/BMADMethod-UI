# Story 4.1: HeroSection Component

Status: done

## Story

As a user,
I want a landing section that communicates BMAD's value proposition and guides me to the workflow map,
so that I understand the tool's purpose and know where to start.

## Acceptance Criteria

1. **Given** the page loads with valid BMAD data, **When** the HeroSection renders above the PhaseTabs, **Then** it displays a headline (`<h1>`, `text-4xl`, `font-bold`) communicating BMAD's value proposition (FR23).
2. It displays a subtitle (`text-base`, `text-secondary`) with supporting context.
3. It displays a CTA button ("Explore the Methodology") that smooth-scrolls to `#methodology-map` (FR24).
4. The CTA uses a `<button>` element with a descriptive accessible label.
5. The section is full-width with `padding-y: 80px`.
6. The hero sits above the PhaseTabs without obscuring them.

## Tasks / Subtasks

- [x] Task 1: Create `src/components/HeroSection.tsx` (AC: #1, #2, #3, #4, #5)
  - [x] Create pure display component — no props needed (static content)
  - [x] Render `<section>` wrapper with full-width, `py-20` (80px), centered content
  - [x] Render `<h1>` with `text-4xl font-bold text-[var(--color-text-primary)]`
  - [x] Render subtitle `<p>` with `text-base text-[var(--color-text-secondary)]`
  - [x] Render CTA `<button>` that calls `document.getElementById('methodology-map')?.scrollIntoView({ behavior: 'smooth' })`
  - [x] Style CTA: pill shape, accent color background, hover state, focus-visible ring
  - [x] Add `aria-label="Scroll to methodology map"` on CTA button
- [x] Task 2: Wire HeroSection into `src/app/page.tsx` (AC: #5, #6)
  - [x] Import HeroSection
  - [x] Render ABOVE the PhaseTabs, INSIDE the `max-w-[1280px] mx-auto px-6 md:px-12 py-8` container
  - [x] Render between the project name `<p>` and the PhaseTabs component
  - [x] Add skeleton placeholder during loading (animate-pulse; height corrected to h-52 to match real rendered height)
  - [x] Only render when `data` is non-null (no hero on error/no-install states)
- [x] Task 3: Write tests for HeroSection (AC: #1–#5)
  - [x] Test headline renders with correct text and classes
  - [x] Test CTA button has correct aria-label
  - [x] Test scrollIntoView is called on CTA click
- [x] Task 4: Verify accessibility (AC: #4)
  - [x] `<h1>` is the first heading on the page
  - [x] CTA button is keyboard-focusable with visible focus ring
  - [x] Smooth scroll respects `prefers-reduced-motion` (already handled by `globals.css`)

## Dev Notes

### Component Architecture

HeroSection is a **static display component** — no props, no state. It renders fixed marketing content.

```tsx
export default function HeroSection() {
  const handleCTA = () => {
    document.getElementById('methodology-map')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section className="py-20 text-center">
      <h1 className="text-4xl font-bold text-[var(--color-text-primary)]">
        Your BMAD Methodology, Visualized
      </h1>
      <p className="mt-4 text-base text-[var(--color-text-secondary)] max-w-2xl mx-auto">
        Navigate all phases, workflows, and progress in one interactive dashboard.
      </p>
      <button
        onClick={handleCTA}
        aria-label="Scroll to methodology map"
        className="mt-8 px-6 py-3 rounded-full bg-[var(--color-analysis)] text-white font-medium hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-analysis)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--color-bg-base)] cursor-pointer"
      >
        Explore the Methodology
      </button>
    </section>
  );
}
```

### Current Page Layout (as of Epic 6 completion)

Current `page.tsx` structure — insert HeroSection between project name and PhaseTabs:

```
<a skip-to-content />
<div max-w-[1280px] container>
  {/* Project name */}
  {/* ← INSERT HeroSection HERE */}
  <PhaseTabs ... />
  <div id="methodology-map" role="tabpanel">
    {/* Timeline + WorkflowCards */}
  </div>
</div>
```

Key facts about current page.tsx:
- No ProgressStrip (removed in Story 3.4)
- No PhaseAccordion (removed in Story 3.4)
- Uses PhaseTabs with stepper connector lines between tabs
- Timeline gutter with numbered circles alongside WorkflowCards (Story 6.2)
- Rich empty state cards with dashed borders for inactive workflows (Story 6.3)
- `selectedPhase` state via `useState`, defaulting to `'analysis'`

### CTA Scroll Behavior

`scroll-behavior: smooth` is already set on `<html>` in `globals.css`. The `scrollIntoView` call will smooth-scroll by default. `prefers-reduced-motion: reduce` already overrides this to `auto` in globals.css — no additional work needed.

### What This Story Does NOT Include

- No mobile-specific responsive changes (deferred to Story 4.4 — hero will use `text-4xl` on all viewports until then)
- No animation/entrance effects on the hero (keep it simple — static render)
- No project name in the hero (project name is already shown below in the content area)
- No conditional hero content based on BMAD data

### Anti-Patterns

- Do NOT add Framer Motion animations to the hero — keep it static and fast
- Do NOT fetch data inside HeroSection — it's a static component
- Do NOT hardcode colors — use `var(--color-*)` tokens
- Do NOT use `<a href="#methodology-map">` — use `<button>` with `scrollIntoView` per AC#4
- Do NOT render HeroSection when `data` is null (no-install/error states handle their own UI)
- Do NOT reference ProgressStrip or PhaseAccordion — these were removed in Story 3.4

### Previous Story Learnings

From Story 6.3 (Rich Empty State Cards):
- Static display components work well with no props
- `var(--color-*)` usage is consistent across all components
- Skeleton bg should use `bg-[var(--color-bg-surface)]` with animate-pulse

From MEMORY.md code review patterns:
- Dev agents sometimes leave comment placeholders instead of real implementations — verify actual content renders
- Always check that npm test script exists in package.json (`"test": "vitest run"`)
- Skeleton bg token must match component bg token — skeleton uses `bg-[var(--color-bg-surface)]`

### Project Structure Notes

- `src/components/HeroSection.tsx` — matches architecture spec exactly
- No conflicts with existing components
- `page.tsx` modification is additive — insert between project name and PhaseTabs

### References

- [Source: _bmad-output/planning-artifacts/architecture.md#Structure Patterns] — HeroSection.tsx file location
- [Source: _bmad-output/planning-artifacts/ux-design-specification.md#HeroSection] — text-4xl, py-80, CTA scroll
- [Source: _bmad-output/planning-artifacts/epics.md#Story 4.1] — acceptance criteria
- [Source: _bmad-output/planning-artifacts/prd.md#Landing & Navigation] — FR23, FR24
- [Source: src/app/globals.css] — scroll-behavior: smooth already set, prefers-reduced-motion handled
- [Source: src/app/page.tsx] — current tab-based page structure with timeline gutter

## Dev Agent Record

### Agent Model Used

claude-sonnet-4-6 (code-review 2026-03-04)

### Debug Log References

None

### Completion Notes List

- Implemented as a static 'use client' component (scrollIntoView requires browser API)
- H2/H4: Removed premature responsive classes (`text-2xl md:text-4xl` → `text-4xl`, `py-12 md:py-20` → `py-20`) per story constraint — mobile-responsive changes deferred to Story 4.4
- H3: Added missing focus-visible ring classes (`focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-analysis)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--color-bg-base)]`) to satisfy AC#4 keyboard accessibility
- H4: Corrected button shape from `rounded-lg` to `rounded-full` (pill shape per spec)
- M1: Strengthened aria-label assertion in test to check exact value
- M2: Added `cursor-pointer` to button className
- M3: Corrected hero skeleton height from `h-20` (80px) to `h-52` (208px) to reduce CLS
- L1: Aligned aria-label to story spec: `"Scroll to methodology map"`

### File List

- src/components/HeroSection.tsx
- src/components/HeroSection.test.tsx
- src/app/page.tsx
