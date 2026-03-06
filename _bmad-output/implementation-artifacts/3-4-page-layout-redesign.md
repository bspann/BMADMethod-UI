# Story 3.4: Page Layout Redesign

Status: done

<!-- Note: Validation is optional. Run validate-create-story for quality check before dev-story. -->

## Story

As a user,
I want the page layout to use phase tabs as primary navigation with workflow cards displayed below,
so that the dashboard shows one phase at a time with a clean, focused view.

## Acceptance Criteria

1. **Given** PhaseTabs (Story 3.3) and all Epic 2 components exist, **When** `page.tsx` is updated for the tab-based layout, **Then** the layout renders: HeroSection → PhaseTabs → filtered workflow cards for selected phase.
2. `page.tsx` owns `selectedPhase` state via `useState`, defaulting to `'analysis'`.
3. Only workflows belonging to the selected phase are rendered as WorkflowCards.
4. The ProgressStrip component is removed from the page and its file deleted from the codebase.
5. The PhaseAccordion component is removed from the page and its file deleted from the codebase.
6. Skeleton loading placeholders update to match tab + card layout (not accordion blocks).
7. The `#methodology-map` anchor target is updated to the tab content area.
8. All existing tests are updated to reflect the new layout structure.

## Tasks / Subtasks

- [x] Task 1: Update `page.tsx` layout structure (AC: #1, #2, #3, #7)
  - [x] Add `selectedPhase` state: `useState<string>('analysis')`, defaulting to Analysis
  - [x] Import and render `PhaseTabs` with `phases`, `selectedPhase`, `onSelectPhase`, `activeDocuments`
  - [x] Filter workflows: `selectedPhaseData = data.phases.find(p => p.id === selectedPhase)`
  - [x] Render `WorkflowCard` components only for `selectedPhaseData.workflows`
  - [x] Add `role="tabpanel"` wrapper with `aria-labelledby={getTabId(selectedPhase)}`
  - [x] Set `id="methodology-map"` on the tabpanel div
- [x] Task 2: Remove ProgressStrip from page and codebase (AC: #4)
  - [x] Remove ProgressStrip import and rendering from `page.tsx`
  - [x] Delete `src/components/ProgressStrip.tsx`
  - [x] Delete `tests/components/ProgressStrip.test.tsx`
  - [x] Remove ProgressStrip skeleton placeholder
- [x] Task 3: Remove PhaseAccordion from page and codebase (AC: #5)
  - [x] Remove PhaseAccordion import and rendering from `page.tsx`
  - [x] Delete `src/components/PhaseAccordion.tsx` (if exists)
  - [x] Delete any PhaseAccordion tests
- [x] Task 4: Update skeleton loading states (AC: #6)
  - [x] Tab skeleton: 4 flex-1 blocks in a row matching tab bar dimensions
  - [x] Card skeleton: 3 rounded-lg blocks matching workflow card dimensions
  - [x] Project name skeleton: h-5 w-48 bar
  - [x] All skeletons use `bg-[var(--color-bg-surface)] animate-pulse`
- [x] Task 5: Add AnimatePresence for tab content transitions (AC: #3)
  - [x] Wrap workflow cards in `AnimatePresence mode="wait"`
  - [x] `motion.div` with `key={selectedPhase}` for exit/enter animation
  - [x] Fade transition: `initial={{ opacity: 0 }}`, `animate={{ opacity: 1 }}`, 150ms
  - [x] Respect `useReducedMotion`
- [x] Task 6: Update page tests (AC: #8)
  - [x] Test: renders PhaseTabs after data loads
  - [x] Test: defaults to analysis phase, shows its cards
  - [x] Test: switching phase shows different cards
  - [x] Test: tabpanel has correct aria-labelledby
  - [x] Test: does NOT render ProgressStrip (role="status" absent)
  - [x] Test: skeleton placeholders during loading
  - [x] Test: skip-to link targets #methodology-map
  - [x] Test: renders project name

## Dev Notes

### Implementation Status

**This redesign is already complete in the codebase.** `page.tsx` uses PhaseTabs with `selectedPhase` state, renders filtered WorkflowCards per phase, and has AnimatePresence transitions. ProgressStrip and PhaseAccordion have been removed. 8 page-level tests are passing.

### Current page.tsx Architecture

```
page.tsx (113 lines):
  - Line 12: selectedPhase = useState('analysis')
  - Line 29: selectedPhaseData = data.phases.find(p => p.id === selectedPhase)
  - Lines 53-68: PhaseTabs rendering with skeleton fallback
  - Lines 71-109: tabpanel with AnimatePresence wrapping WorkflowCards
  - Line 101: data.activeDocuments passed to each WorkflowCard
```

### Layout Structure (Current)

```
<>
  <a href="#methodology-map">Skip to methodology map</a>        ← skip link
  <div className="max-w-[1280px] mx-auto px-6 md:px-12 py-8">
    {loading ? <skeleton/> : <ProjectName />}                   ← project name
    {loading ? <tab-skeleton/> : <PhaseTabs />}                 ← phase tabs
    <div id="methodology-map" role="tabpanel"                   ← tabpanel
         aria-labelledby="phase-tab-{selectedPhase}">
      {loading ? <card-skeletons/> : (
        <AnimatePresence mode="wait">
          <motion.div key={selectedPhase}>
            {selectedPhaseData.workflows.map(wf =>
              <WorkflowCard ... />
            )}
          </motion.div>
        </AnimatePresence>
      )}
    </div>
  </div>
</>
```

### Removed Components

- **ProgressStrip** — was sticky top bar showing step indicators; superseded by PhaseTabs + StepProgressBar on cards
- **PhaseAccordion** — was expandable accordion per phase; superseded by PhaseTabs

Both component files and their test files have been removed. Neither is imported anywhere.

### What This Story Creates/Modifies

```
src/
└── app/
    └── page.tsx                   ← EXISTS (113 lines, redesigned layout)
tests/
└── app/
    └── page.test.tsx              ← EXISTS (8 tests for tab layout)
```

### Files Deleted

```
src/components/ProgressStrip.tsx   ← DELETED (was 3.1, superseded)
src/components/PhaseAccordion.tsx  ← DELETED (was 2.3, superseded)
tests/components/ProgressStrip.test.tsx  ← DELETED
```

### What This Story Does NOT Include

- No HeroSection rendering — deferred to Story 4.1 (AC#1 mentions it but HeroSection component doesn't exist yet)
- No ErrorNotice or NoInstallScreen — deferred to Epic 4
- No mobile-specific responsive changes — deferred to Story 4.4
- No document sections in layout — already handled by WorkflowCard (Epic 5)

### Dependencies

- Story 3.3 (PhaseTabs) must exist — it's the primary navigation
- Epic 2 complete (WorkflowCard, CommandBadge, OptionalBadge, design system)
- Story 3.2 (StepProgressBar) — integrated into WorkflowCard

### Anti-Patterns

- Do NOT fetch `/api/data` in multiple places — only in `page.tsx` `useEffect`
- Do NOT use global state for `selectedPhase` — `useState` in page.tsx per architecture
- Do NOT hardcode phase IDs — derive from `data.phases`
- Do NOT render all phases' cards — only `selectedPhaseData.workflows`
- Do NOT keep ProgressStrip or PhaseAccordion imports — remove completely
- Do NOT use spinner overlays — skeleton `animate-pulse` blocks only

### Previous Story Learnings

From Story 3.3 (PhaseTabs):
- `getTabId()`/`getPanelId()` exported for page.tsx tabpanel `aria-labelledby`
- `onSelectPhase` callback matches `setSelectedPhase` directly
- `activeDocuments` prop threading from page.tsx through PhaseTabs

From Story 3.2 (StepProgressBar):
- WorkflowCard already conditionally renders StepProgressBar vs CommandBadge
- `activeDocuments` are passed to each WorkflowCard for state determination

From Story 3.1 (ProgressStrip):
- ProgressStrip was rendered outside the max-width container — removal simplifies layout
- Its skeleton was a 56px-height bar — no longer needed

From Epic 5 (DocumentSections):
- WorkflowCard already renders `DocumentSections` when `workflow.documentSections` exists
- No layout changes needed for document content — it's self-contained in WorkflowCard

### Project Structure Notes

- Only `page.tsx` modified — all component files remain unchanged
- Deleted files confirmed absent from filesystem
- Test file at `tests/app/page.test.tsx` covers the new layout

### References

- [Source: _bmad-output/planning-artifacts/architecture.md#Frontend Architecture] — page.tsx owns selectedPhase state, props-down pattern
- [Source: _bmad-output/planning-artifacts/architecture.md#State Management Patterns] — useState for selectedPhase, fetch in page.tsx only
- [Source: _bmad-output/planning-artifacts/ux-design-specification.md#PhaseTabs] — tab-based primary navigation
- [Source: _bmad-output/planning-artifacts/ux-design-specification.md#Loading States] — skeleton animate-pulse blocks
- [Source: _bmad-output/planning-artifacts/ux-design-specification.md#Animation System] — AnimatePresence, tab content fade 150ms
- [Source: _bmad-output/planning-artifacts/epics.md#Story 3.4] — acceptance criteria, removal of ProgressStrip and PhaseAccordion
- [Source: _bmad-output/planning-artifacts/prd.md#FR6] — 4 selectable phase tabs
- [Source: _bmad-output/planning-artifacts/prd.md#FR9] — navigate without page reload
- [Source: src/app/page.tsx] — full implementation (113 lines)
- [Source: tests/app/page.test.tsx] — 8 integration tests

## Dev Agent Record

### Agent Model Used
claude-sonnet-4-6 (code-review agent, 2026-03-04)

### Debug Log References
N/A — implementation was pre-existing in codebase prior to formal dev-story execution.

### Completion Notes List
- Implementation was complete in codebase before story was formally reviewed
- H1 fix: Added `panelId` prop to PhaseTabs; page.tsx passes `panelId="methodology-map"` so `aria-controls` resolves correctly
- M1/M2 fix: `useReducedMotion` mock changed to `vi.fn(() => false)`; reduced motion test added (9th test)
- Story status updated from `ready-for-dev` → `done`; sprint-status.yaml synced

### File List
- src/app/page.tsx
- src/components/PhaseTabs.tsx
- tests/app/page.test.tsx
