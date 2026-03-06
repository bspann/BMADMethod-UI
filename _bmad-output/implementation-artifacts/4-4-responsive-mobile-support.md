# Story 4.4: Responsive Mobile Support

Status: done

## Story

As a user on a mobile device,
I want all core functionality to work on my phone,
so that I can reference the methodology map from any device.

## Acceptance Criteria

1. **Given** the UI is accessed on a mobile viewport (320px–767px), **When** all components render, **Then** page padding reduces to 16px (FR27).
2. The hero headline drops from `text-4xl` to `text-2xl`.
3. CTA buttons stack vertically on mobile.
4. Phase tabs remain accessible tap targets with minimum 44px height.
5. Workflow cards stack vertically — single-column, no reflow needed.
6. Phase tabs may scroll horizontally or wrap on very narrow viewports.
7. All interactive elements meet 44px minimum touch target size.
8. Tailwind responsive classes are written mobile-first (`text-2xl md:text-4xl`).
9. Tablet (768px–1023px) uses 32px padding with no structural layout changes.

## Tasks / Subtasks

- [x] Task 1: Update `src/components/HeroSection.tsx` for responsive (AC: #2, #3, #8)
  - [x] Change headline from `text-4xl` to `text-2xl md:text-4xl` (mobile-first)
  - [x] Ensure CTA button is full-width on mobile: `w-full md:w-auto`
  - [x] Reduce hero padding: `py-12 md:py-20`
- [x] Task 2: Update `src/app/page.tsx` container padding (AC: #1, #8, #9)
  - [x] Change `px-6 md:px-12` to `px-4 md:px-8 lg:px-12` (16px mobile, 32px tablet, 48px desktop)
  - [x] Verify all content containers use consistent responsive padding
- [x] Task 3: Update `src/components/PhaseTabs.tsx` for mobile (AC: #4, #6, #7)
  - [x] Verify tab buttons have minimum 44px touch target height (current `py-3` + text ≈ 44px — check)
  - [x] Add `overflow-x-auto` on the tablist container for narrow viewports
  - [x] Tab text: `text-xs sm:text-sm` to fit on small screens
  - [x] Consider `flex-shrink-0` on each tab to prevent text clipping
- [x] Task 4: Update `src/components/WorkflowCard.tsx` for mobile (AC: #5, #7)
  - [x] Cards already stack vertically ✓
  - [x] Reduce card padding on mobile: `p-3 px-4 md:p-4 md:px-5` (active/completed cards)
  - [x] Inactive empty-state cards: `py-6 px-4 md:py-8 md:px-6`
  - [x] Workflow name: `text-base md:text-lg`
  - [x] Command CTA block in inactive cards: `px-4 py-2 md:px-6 md:py-3`
  - [x] Ensure card minimum height meets 44px touch target
- [x] Task 5: Update timeline gutter in `src/app/page.tsx` for mobile (AC: #5)
  - [x] Timeline gutter already responsive: `w-6 sm:w-8` ✓
  - [x] Circle already responsive: `w-6 h-6 sm:w-8 sm:h-8` ✓
  - [x] Verify gap between timeline and card is adequate on 320px
- [x] Task 6: Update `src/components/NoInstallScreen.tsx` for mobile (AC: #1, #7)
  - [x] Reduce heading size: `text-xl md:text-2xl`
  - [x] Make CTA link full-width on mobile: `w-full md:w-auto inline-block text-center`
  - [x] Ensure adequate padding: `px-4 md:px-6`
- [x] Task 7: Update `src/components/ErrorNotice.tsx` for mobile (AC: #1)
  - [x] Ensure banner works within responsive container padding
  - [x] Close button touch target: add `min-w-[44px] min-h-[44px]` or adequate padding
  - [x] Error text readability: file paths may need `break-all` on narrow screens
- [x] Task 8: Verify all touch targets and mobile experience
  - [x] All buttons/links ≥ 44px tap target
  - [x] No horizontal scrolling on 320px viewport (except phase tabs if needed)
  - [x] Text remains readable at all breakpoints
  - [x] Timeline circles and cards align properly on narrow screens

## Dev Notes

### Responsive Strategy

This story retrofits responsive classes across ALL existing components. It's a **cross-cutting modification** — touching many files with small, targeted changes. No new files created.

**Breakpoint strategy (mobile-first per AC#8):**
- Default (no prefix): 320px–639px (mobile)
- `sm:` prefix: 640px+ (small)
- `md:` prefix: 768px–1023px (tablet)
- `lg:` prefix: 1024px+ (desktop)

### Current Component State (post-Epic 6)

**page.tsx:**
- Container: `max-w-[1280px] mx-auto px-6 md:px-12 py-8`
- Timeline gutter: already responsive `w-6 sm:w-8`
- Cards + timeline: `flex gap-3`

**PhaseTabs.tsx:**
- Stepper tabs with connecting lines between them
- Tab buttons: `px-4 py-3 text-sm`
- No overflow handling for narrow viewports

**WorkflowCard.tsx (3 states):**
- Inactive (empty state): `py-8 px-6`, dashed border, centered layout with icon + command CTA
- Active: `p-4 px-5`, solid accent border-left, ▶ caret, StepProgressBar
- Completed: `p-4 px-5`, green border-left, ✓ checkmark, CommandBadge

**Components NOT in codebase (removed):**
- ProgressStrip — removed in Story 3.4
- PhaseAccordion — removed in Story 3.4

### Key Changes Per Component

**page.tsx:** Container padding `px-6 md:px-12` → `px-4 md:px-8 lg:px-12`

**HeroSection.tsx:** Headline `text-2xl md:text-4xl`, CTA `w-full md:w-auto`, section `py-12 md:py-20`

**PhaseTabs.tsx:** Add `overflow-x-auto` on tablist, tab text `text-xs sm:text-sm`, ensure min-h-[44px]

**WorkflowCard.tsx:** Active/completed padding `p-3 px-4 md:p-4 md:px-5`, inactive padding `py-6 px-4 md:py-8 md:px-6`, name `text-base md:text-lg`

**NoInstallScreen.tsx:** Heading `text-xl md:text-2xl`, CTA `w-full md:w-auto`

**ErrorNotice.tsx:** Close button touch target `min-w-[44px] min-h-[44px]`

### Touch Target Compliance

44px minimum touch target. Current state:
- PhaseTabs buttons: `py-3` + text ≈ 40-44px — may need `min-h-[44px]`
- WorkflowCard: padding ensures >44px ✓
- CTA buttons: `py-3` + text ≈ 44px ✓
- ErrorNotice close button: needs explicit `min-w-[44px] min-h-[44px]`
- Timeline circles: 24-32px but are decorative (`aria-hidden`), not interactive — no touch target requirement

### Mobile-First Conversion

Current code uses desktop-first in some places. AC#8 requires mobile-first:
- `px-6 md:px-12` → `px-4 md:px-8 lg:px-12` (base = mobile)
- `text-4xl` → `text-2xl md:text-4xl`

### What This Story Does NOT Include

- No landscape-specific optimizations
- No hamburger menu (single page, no nav needed)
- No touch gestures (swipe between tabs, etc.)
- No viewport-specific feature removal — all features available at all sizes
- No CSS container queries

### Anti-Patterns

- Do NOT use `@media` queries — use Tailwind responsive prefixes (`md:`, `lg:`)
- Do NOT hide content on mobile — all content must be available per FR27
- Do NOT create separate mobile components — responsive classes on existing components
- Do NOT reduce touch targets below 44px on any interactive element
- Do NOT reference ProgressStrip or PhaseAccordion — these no longer exist in the codebase

### Dependencies

- Story 4.1 (HeroSection) must exist before responsive modifications
- Story 4.2 (NoInstallScreen) must exist before responsive modifications
- Story 4.3 (ErrorNotice) must exist before responsive modifications
- This story should be the LAST in Epic 4

### Previous Story Learnings

From Story 6.2 (Workflow Timeline):
- Timeline gutter is already responsive (`w-6 sm:w-8`) — minimal mobile changes needed
- `gap-3` between timeline and cards works well on narrow viewports

From Story 6.3 (Rich Empty State Cards):
- Inactive card centered layout may need reduced padding on mobile
- Command CTA block is `max-w-xs` — this works well on mobile already

From MEMORY.md code review patterns:
- Task checkboxes often left unchecked even when code exists — verify against filesystem
- Dev agents sometimes implement future-story features early — check that only responsive changes are made

### Project Structure Notes

- No new files — only modifications to existing components
- All changes are additive Tailwind responsive classes
- No structural changes to component architecture

### References

- [Source: _bmad-output/planning-artifacts/epics.md#Story 4.4] — acceptance criteria
- [Source: _bmad-output/planning-artifacts/prd.md#Responsive Experience] — FR27
- [Source: _bmad-output/planning-artifacts/ux-design-specification.md#Spacing & Layout] — padding values
- [Source: _bmad-output/planning-artifacts/ux-design-specification.md#Accessibility] — 44px minimum touch target
- [Source: _bmad-output/planning-artifacts/architecture.md#FR26-FR27] — Tailwind responsive classes
- [Source: src/components/PhaseTabs.tsx] — current stepper tab implementation
- [Source: src/components/WorkflowCard.tsx] — current card with 3 states (inactive/active/completed)
- [Source: src/app/page.tsx] — current page with timeline gutter + tab layout

## Dev Agent Record

### Agent Model Used

claude-sonnet-4-6 (code-review pass 2026-03-04)

### Debug Log References

N/A

### Completion Notes List

- Tasks 2–7 were pre-implemented by prior story dev agents (scope bleed from Epic 3/6 work). All responsive classes were verified present in source before marking complete.
- Task 1 (HeroSection.tsx) was the only genuinely missing implementation: fixed headline `text-2xl md:text-4xl`, section padding `py-12 md:py-20`, CTA button `w-full md:w-auto`.
- Story references "Story 6.2" and "Story 6.3" in Dev Notes — these refer to older epic numbering; no functional impact.

### File List

- src/components/HeroSection.tsx (modified — headline, section padding, CTA button responsive classes)
- src/app/page.tsx (pre-existing responsive padding — verified)
- src/components/PhaseTabs.tsx (pre-existing overflow-x-auto, min-h-[44px], text-xs sm:text-sm — verified)
- src/components/WorkflowCard.tsx (pre-existing responsive padding and text sizing — verified)
- src/components/NoInstallScreen.tsx (pre-existing responsive heading and CTA — verified)
- src/components/ErrorNotice.tsx (pre-existing touch target and break-all — verified)
