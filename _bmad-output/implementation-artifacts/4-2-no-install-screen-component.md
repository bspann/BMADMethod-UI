# Story 4.2: NoInstallScreen Component

Status: done

## Story

As a user who runs `npx bmad-method-ui` without a BMAD installation,
I want a clear guidance screen telling me what to do,
so that I'm not confused and know exactly how to get started.

## Acceptance Criteria

1. **Given** the `/api/data` response has `installationFound: false` (data is null), **When** the NoInstallScreen renders, **Then** it replaces the entire page content (no methodology map, no hero, no PhaseTabs).
2. It displays an icon, a headline (`<h1>`) with positive framing ("Get started with BMAD" — not "Error") (FR20).
3. It provides install instructions and a direct link (`<a>`) to the BMAD GitHub repository (FR20).
4. The screen presents a single clear action — no multiple competing choices.
5. The component meets WCAG AA accessibility standards.

## Tasks / Subtasks

- [x] Task 1: Create `src/components/NoInstallScreen.tsx` (AC: #1–#5)
  - [x] Accept no props — static guidance component
  - [x] Render full-page centered layout: `min-h-screen flex items-center justify-center`
  - [x] Render decorative icon/emoji at top (rocket — not a warning icon)
  - [x] Render `<h1>` with positive framing: "Get Started with BMAD"
  - [x] Render brief description paragraph explaining what BMAD is
  - [x] Render `<a href="https://github.com/bmad-method/BMAD-METHOD" target="_blank" rel="noopener noreferrer">` link to BMAD GitHub
  - [x] Style link as primary CTA button (pill shape, accent color)
  - [x] Use `var(--color-*)` tokens for all colors
  - [x] Add `aria-label` on external link indicating new tab
- [x] Task 2: Wire NoInstallScreen into `src/app/page.tsx` (AC: #1)
  - [x] Import NoInstallScreen
  - [x] After loading completes, check: if `response` exists but `data` is null → render NoInstallScreen
  - [x] NoInstallScreen replaces ALL other content (no HeroSection, no PhaseTabs, no timeline, no cards)
  - [x] Replace the existing `{/* Empty state: no data after load — error/no-install UI deferred to Epic 4 */}` comment at line ~152
  - [x] Use early return pattern:
    ```tsx
    if (!loading && response && !response.data) {
      return <NoInstallScreen />;
    }
    ```
- [x] Task 3: Write tests for NoInstallScreen (AC: #1–#5)
  - [x] Test headline renders with positive framing text
  - [x] Test GitHub link has correct href and target attributes
  - [x] Test aria-label on external link
- [x] Task 4: Verify accessibility (AC: #5)
  - [x] `<h1>` is the page heading
  - [x] External link has accessible label indicating new tab
  - [x] All text meets WCAG AA contrast on dark background

## Dev Notes

### Component Architecture

NoInstallScreen is a **static display component** — no props, no state.

```tsx
export default function NoInstallScreen() {
  return (
    <div className="min-h-screen flex items-center justify-center px-6">
      <div className="text-center max-w-md">
        <div className="text-5xl mb-6" aria-hidden="true">🚀</div>
        <h1 className="text-2xl font-bold text-[var(--color-text-primary)] mb-4">
          Get Started with BMAD
        </h1>
        <p className="text-base text-[var(--color-text-secondary)] mb-6">
          No BMAD installation found in this directory. Install BMAD in your project to use the visual dashboard.
        </p>
        <a
          href="https://github.com/bmad-method/BMAD-METHOD"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Visit BMAD GitHub repository (opens in new tab)"
          className="inline-block px-6 py-3 rounded-full bg-[var(--color-analysis)] text-white font-medium hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-analysis)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--color-bg-base)]"
        >
          Visit BMAD on GitHub
        </a>
      </div>
    </div>
  );
}
```

### Page Integration Logic

Current `page.tsx` has this comment at the bottom of the tabpanel div:
```tsx
{/* Empty state: no data after load — error/no-install UI deferred to Epic 4 */}
```

Replace with early return before the main JSX:
```tsx
if (!loading && response && !response.data) {
  return <NoInstallScreen />;
}
```

**Critical:** NoInstallScreen replaces the ENTIRE page — no skip-to-content link needed (no methodology map to skip to), no PhaseTabs, no timeline, no HeroSection.

### API Response Contract

From `src/app/api/data/route.ts`:
- `{ data: null, errors: [] }` when `installationFound: false`
- `data` is null ONLY when no BMAD installation exists

### What This Story Does NOT Include

- No mobile-specific responsive changes (deferred to Story 4.4)
- No install command copy-to-clipboard
- No detection of which package manager the user is using
- No BMAD version compatibility information

### Anti-Patterns

- Do NOT use negative framing ("Error", "Missing", "Failed") — use positive framing per AC#2
- Do NOT show methodology map alongside NoInstallScreen — it fully replaces content per AC#1
- Do NOT hardcode colors — use `var(--color-*)` tokens
- Do NOT use warning/error icons — use positive icons (🚀)
- Do NOT import `fs` — browser-only component
- Do NOT present multiple competing actions — single clear CTA per AC#4

### Previous Story Learnings

From Story 6.3 (Rich Empty State Cards):
- Static display components with no props work well
- `var(--color-*)` usage is consistent

From MEMORY.md code review patterns:
- Dev agents sometimes leave comment placeholders instead of real implementations — verify actual content renders
- Always check that npm test script exists (`"test": "vitest run"`)

### Project Structure Notes

- `src/components/NoInstallScreen.tsx` — matches architecture spec exactly
- `page.tsx` modification replaces the Epic 4 deferred comment

### References

- [Source: _bmad-output/planning-artifacts/architecture.md#Structure Patterns] — NoInstallScreen.tsx location
- [Source: _bmad-output/planning-artifacts/ux-design-specification.md#NoInstallScreen] — positive framing, full-page, GitHub link
- [Source: _bmad-output/planning-artifacts/epics.md#Story 4.2] — acceptance criteria
- [Source: _bmad-output/planning-artifacts/prd.md#Error & Guidance States] — FR20
- [Source: src/app/page.tsx:152] — existing deferred comment for integration point
- [Source: src/types/bmad.ts] — BmadData.installationFound field

## Dev Agent Record

### Agent Model Used

claude-sonnet-4-6

### Debug Log References

### Completion Notes List

- All ACs implemented. Focus-visible ring added to CTA link (WCAG AA keyboard nav). Install instructions added as inline code block (`npx bmad-method@latest`). Link shape corrected to pill (`rounded-full`). Stale deferred comment removed from page.tsx. Story file and sprint-status synced to `done` during code review.

### File List

- src/components/NoInstallScreen.tsx
- src/components/NoInstallScreen.test.tsx
- src/app/page.tsx
