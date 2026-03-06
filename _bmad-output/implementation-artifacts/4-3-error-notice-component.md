# Story 4.3: ErrorNotice Component

Status: done

## Story

As a user with some malformed BMAD files,
I want to see which files failed alongside the valid content that still works,
so that I know what to fix without losing access to working functionality.

## Acceptance Criteria

1. **Given** the `/api/data` response has errors in the `errors[]` array AND valid data, **When** the ErrorNotice renders, **Then** it appears above the PhaseTabs — below the HeroSection if present (FR21).
2. It displays a warning icon with amber color (`#f59e0b`) — distinct from success green and phase accents.
3. It lists each specific file that failed to parse with its error message (FR21).
4. It includes instructions to re-run the BMAD installer.
5. The notice is dismissible via a close button.
6. Valid content renders alongside the error notice — the methodology map is not replaced (FR22).
7. The component has `role="alert"` and `aria-live="assertive"` on initial render.

## Tasks / Subtasks

- [x] Task 1: Add `--color-warning` token to `globals.css` (AC: #2)
  - [x] Add `--color-warning: #f59e0b` to `:root` in `src/app/globals.css`
- [x] Task 2: Create `src/components/ErrorNotice.tsx` (AC: #1–#7)
  - [x] Accept `errors: ParseError[]` prop
  - [x] Accept `onDismiss: () => void` prop for close button callback
  - [x] Render amber-toned banner with warning icon (⚠️)
  - [x] Render heading: "Some BMAD files could not be parsed"
  - [x] Render list of errors: each showing `error.file` and `error.message`
  - [x] Render instruction text: "Re-run the BMAD installer to restore your configuration."
  - [x] Render close/dismiss button (✕) in top-right corner
  - [x] Add `role="alert"` and `aria-live="assertive"` on container
  - [x] Close button has `aria-label="Dismiss error notice"`
  - [x] Use `var(--color-warning)` for icon and border accent
  - [x] Background: subtle amber-tinted surface (amber at ~10% opacity over bg-surface)
- [x] Task 3: Wire ErrorNotice into `src/app/page.tsx` (AC: #1, #5, #6)
  - [x] Import ErrorNotice
  - [x] Add `const [errorsDismissed, setErrorsDismissed] = useState(false)` state
  - [x] Render ErrorNotice when: `!loading && data && response.errors.length > 0 && !errorsDismissed`
  - [x] Position between HeroSection and PhaseTabs
  - [x] Pass `onDismiss={() => setErrorsDismissed(true)}` callback
  - [x] Methodology map + PhaseTabs + timeline render regardless of errors (FR22)
- [x] Task 4: Write tests for ErrorNotice (AC: #1–#7)
  - [x] Test renders error list from `errors` prop
  - [x] Test calls `onDismiss` when close button clicked
  - [x] Test has `role="alert"` and `aria-live="assertive"`
  - [x] Test close button has correct aria-label
- [x] Task 5: Verify accessibility (AC: #7)
  - [x] `role="alert"` announces error content to screen readers on render
  - [x] Close button is keyboard-focusable with visible focus ring
  - [x] Amber color meets WCAG AA contrast on dark background

## Dev Notes

### Component Architecture

ErrorNotice is a **controlled display component** — receives errors array and dismiss callback.

```tsx
import type { ParseError } from '@/types/bmad';

type ErrorNoticeProps = {
  errors: ParseError[];
  onDismiss: () => void;
};

export default function ErrorNotice({ errors, onDismiss }: ErrorNoticeProps) {
  return (
    <div
      role="alert"
      aria-live="assertive"
      className="relative border border-[var(--color-warning)] bg-[#f59e0b1a] rounded-lg p-4"
    >
      <button
        onClick={onDismiss}
        aria-label="Dismiss error notice"
        className="absolute top-3 right-3 text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-warning)]"
      >
        ✕
      </button>
      <div className="flex items-start gap-3">
        <span className="text-[var(--color-warning)] text-lg flex-shrink-0" aria-hidden="true">⚠️</span>
        <div>
          <h2 className="text-sm font-semibold text-[var(--color-text-primary)] mb-2">
            Some BMAD files could not be parsed
          </h2>
          <ul className="list-disc list-inside text-sm text-[var(--color-text-secondary)] space-y-1 mb-3">
            {errors.map((err, i) => (
              <li key={i}>
                <code className="text-[var(--color-text-primary)] font-mono text-xs">{err.file}</code>
                {' — '}{err.message}
              </li>
            ))}
          </ul>
          <p className="text-xs text-[var(--color-text-secondary)]">
            Re-run the BMAD installer to restore your configuration.
          </p>
        </div>
      </div>
    </div>
  );
}
```

### Page Integration

ErrorNotice renders **alongside** valid content — NOT replacing the methodology map. Critical distinction from NoInstallScreen (Story 4.2):

```
NoInstallScreen: data === null → replaces everything (early return)
ErrorNotice: data !== null AND errors.length > 0 → renders above map, map still visible
```

Position in page.tsx layout:
```
<skip-to-content />
<div container>
  {/* Project name */}
  {/* HeroSection (Story 4.1) */}
  {/* ← ErrorNotice HERE */}
  <PhaseTabs ... />
  <div id="methodology-map" role="tabpanel">
    {/* Timeline + WorkflowCards */}
  </div>
</div>
```

### Dismiss State

Dismiss is **session-only** via `useState`. Page reload shows the notice again. No localStorage persistence — errors should be visible until fixed.

### CSS Token Addition

Add `--color-warning: #f59e0b` to `:root` in `globals.css`. This amber color is distinct from:
- Phase accents (blue, green, orange, purple)
- Success green (#22c55e)
- Solutioning orange (#f97316) — amber #f59e0b is yellower, visually distinct

### Tailwind v4 Opacity Note

For amber-tinted background, use hardcoded `bg-[#f59e0b1a]` (amber at ~10% opacity). Tailwind v4's `bg-[var(--color-warning)]/10` may not work with CSS custom properties. Fallback approach is safe.

### What This Story Does NOT Include

- No mobile-specific responsive changes (deferred to Story 4.4)
- No "retry" or "re-scan" button (user re-runs npx)
- No animation on dismiss
- No persistence of dismiss state across reloads

### Anti-Patterns

- Do NOT replace the methodology map with ErrorNotice — they coexist per FR22
- Do NOT use red/error colors — use amber/warning per AC#2 and UX spec
- Do NOT hardcode colors except for the opacity variant — use `var(--color-*)` tokens
- Do NOT import `fs` — browser-only component
- Do NOT redefine `ParseError` — import from `@/types/bmad`

### Previous Story Learnings

From Story 6.3 (Rich Empty State Cards):
- `var(--color-*)` usage is consistent across all components
- Page.tsx integration is additive

From MEMORY.md code review patterns:
- Comment placeholders instead of implementation — verify error list renders with `.map()`
- Prop threading gaps — ensure `errors` flows correctly from page.tsx response state
- Missing npm test script — verify `"test": "vitest run"` exists in package.json

### Project Structure Notes

- `src/components/ErrorNotice.tsx` — matches architecture spec exactly
- `src/app/globals.css` — add `--color-warning` token
- No conflicts with existing components

### References

- [Source: _bmad-output/planning-artifacts/architecture.md#Structure Patterns] — ErrorNotice.tsx location
- [Source: _bmad-output/planning-artifacts/ux-design-specification.md#ErrorNotice] — amber warning tone, dismissible, renders alongside valid content
- [Source: _bmad-output/planning-artifacts/epics.md#Story 4.3] — acceptance criteria
- [Source: _bmad-output/planning-artifacts/prd.md#Error & Guidance States] — FR21, FR22
- [Source: src/types/bmad.ts] — ParseError type: `{ file: string; message: string }`
- [Source: src/app/page.tsx] — current page structure for integration point
- [Source: src/app/globals.css] — existing CSS tokens (add --color-warning)

## Dev Agent Record

### Agent Model Used

claude-sonnet-4-6

### Debug Log References

N/A

### Completion Notes List

- All ACs implemented. Dismiss state is session-only via useState per spec.
- Code review (2026-03-04) found and fixed: missing focus-visible ring on dismiss button (H1), key={i} index anti-pattern replaced with key={err.file} (M1), redundant optional chaining on response?.errors simplified to response!.errors (M2), added text-[var(--color-warning)] to icon span (L1), added cursor-pointer to dismiss button (L2).
- Test added for focus-visible ring coverage.

### File List

- src/app/globals.css
- src/components/ErrorNotice.tsx
- src/components/ErrorNotice.test.tsx
- src/app/page.tsx
