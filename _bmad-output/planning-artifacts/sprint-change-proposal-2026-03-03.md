# Sprint Change Proposal — Phase-Tab Dashboard Redesign

**Date:** 2026-03-03
**Triggered By:** Visual review of running application after Epic 3 completion
**Author:** Brian (with AI SM facilitation)
**Scope Classification:** Moderate

---

## Section 1: Issue Summary

### Problem Statement

After running the application and seeing the current UI (ProgressStrip with 46 checkmark indicators across 5 completed documents, plus phase accordions), Brian identified a fundamental UX vision gap: the current layout model (all-phases-as-accordions with a progress strip) doesn't match his intended interaction model.

### Intended Vision

1. **Top bar:** 4 phase tabs (Analysis, Planning, Solutioning, Implementation) as primary navigation — NOT a progress strip
2. **Main content:** Shows workflow cards for the selected phase — NOT all phases stacked as accordions
3. **Workflow cards:** When a document has been generated, the card displays its **content in collapsible sections** with short summaries expandable to full content — NOT just a command badge

### Evidence

- Screenshot: ProgressStrip showed 5 fully-completed documents with full file paths and 46 individual checkmark icons — cluttered and uninformative
- Brian's quote: "I would expect the top to have the four stages and when in stage 1 (Analysis) the card beneath would show the commands for that stage. When ran, the results would create the contents of the card."
- The collapsible document section display is a new requirement not present in any existing artifact

### Root Cause

The PRD describes "navigable visual map" and "expandable phases" which was interpreted as accordion-based layout. Brian's mental model was always tab-based phase navigation with document content rendering — a dashboard, not a reference map.

---

## Section 2: Impact Analysis

### Epic Impact

| Epic | Status | Impact | Action |
|------|--------|--------|--------|
| Epic 1 (Foundation) | done | **None** — Parser, API, types, CLI all unchanged | Keep as-is |
| Epic 2 (Visualization) | done | **Major rework** — Accordion → Tabs, WorkflowCard enhanced | Modify stories |
| Epic 3 (Progress) | done | **ProgressStrip removed**, StepProgressBar retained | Remove/modify stories |
| Epic 4 (Polish) | backlog | **Moderate** — HeroSection redesigned, ErrorNotice/NoInstall still needed | Modify stories |
| **NEW Epic 5** | — | **New** — Document content parsing and display | Create new epic |

### Story Impact

**Stories to Remove/Replace:**
- Story 3.1 (ProgressStrip) — Component replaced by PhaseTabs; code removed
- Story 2.3 (PhaseAccordion) — Replaced by PhaseTabs component

**Stories to Modify:**
- Story 2.2 (Page Shell) — Layout changes from accordion stack to tab + content area
- Story 2.4 (WorkflowCard) — Enhanced to conditionally show document content sections
- Story 4.1 (HeroSection) — Must work within tab-based layout

**New Stories Needed:**
- PhaseTabs component (replaces PhaseAccordion and ProgressStrip)
- Document content parser (parse markdown body into sections)
- API enhancement (serve document sections in response)
- DocumentSections component (collapsible section renderer inside WorkflowCard)
- Updated types for document sections

### Artifact Conflicts

**PRD:**
- FR6 ("navigable visual map") — still valid, mechanism changes from accordion to tabs
- FR7 ("expand any phase") — becomes "select phase tab"
- FR11-FR14 (progress tracking) — still relevant, presentation changes
- **NEW FRs needed:** Document content display, section parsing, collapsible section UI

**Architecture:**
- `BmadData` type needs new fields for document content/sections
- `parser.ts` needs markdown body parsing capability (not just frontmatter)
- `/api/data` response shape expands
- Component architecture: PhaseAccordion → PhaseTabs; ProgressStrip removed
- State: selected phase tab state at page level

**UX Design:**
- Complete layout model change (accordion → tabs)
- ProgressStrip (56px sticky bar) → PhaseTabs bar
- WorkflowCard → enhanced with collapsible document sections
- New interaction pattern: collapsible sections within cards

---

## Section 3: Recommended Approach

### Selected Path: Phased Direct Adjustment (Hybrid)

**Phase A — Layout Redesign (modify existing epics):**
1. Replace PhaseAccordion with PhaseTabs navigation
2. Remove ProgressStrip component
3. Update page.tsx layout for tab-based phase selection
4. Retain StepProgressBar on active workflow cards
5. Update PRD, architecture, and UX spec

**Phase B — Document Content Display (new epic):**
1. Enhance parser to extract markdown document sections (headings → content blocks)
2. Extend API contract with document section data
3. Add new types for document sections
4. Build DocumentSections component (collapsible sections with summaries)
5. Integrate into WorkflowCard for workflows that have generated output documents

### Rationale

- **Minimal waste:** Epic 1 (entire data pipeline) is untouched
- **Phased risk:** Layout redesign can ship independently before document content
- **Clear scope:** Phase A is rework of existing code; Phase B is net-new capability
- **Preserves value:** StepProgressBar and card state logic from Epic 2/3 survive
- **User-aligned:** Matches Brian's stated mental model exactly

### Effort & Risk

| Phase | Effort | Risk | Timeline Impact |
|-------|--------|------|-----------------|
| Phase A (Layout Redesign) | Medium | Low | ~3-4 stories |
| Phase B (Document Content) | Medium-High | Medium | ~3-4 stories |
| **Total** | **Medium-High** | **Medium** | **~6-8 new/modified stories** |

---

## Section 4: Detailed Change Proposals

### 4.1 PRD Changes

**OLD (FR6):**
> FR6: Users view all 4 BMAD phases as a navigable visual map

**NEW (FR6):**
> FR6: Users view all 4 BMAD phases as selectable tabs, with the selected phase's workflows displayed in the main content area

**OLD (FR7):**
> FR7: Users expand any phase to see its contained workflows

**NEW (FR7):**
> FR7: Users select a phase tab to see its contained workflows displayed as cards below

**NEW FRs to ADD:**
> FR28: Users view generated document content inside workflow cards as collapsible sections with summaries
> FR29: The system parses markdown document body into sections (heading + content blocks) for display
> FR30: Users expand a document section to see its full content, or view a short summary in collapsed state

### 4.2 Architecture Changes

**Data Contract Addition:**
```typescript
type DocumentSection = {
  heading: string;
  level: number;       // h2, h3, etc.
  summary: string;     // first ~150 chars or first sentence
  content: string;     // full markdown content
};

type WorkflowData = {
  // ... existing fields ...
  documentSections?: DocumentSection[];  // populated when output doc exists
};
```

**Parser Enhancement:**
- `lib/parser.ts` gains `parseDocumentSections(filePath: string): DocumentSection[]`
- For each workflow with an `outputDoc`, if the output file exists, parse its markdown into sections
- Summary generation: first sentence or first 150 characters of each section

**Component Changes:**
- Remove: `ProgressStrip.tsx`
- Add: `PhaseTabs.tsx` — horizontal tab bar with 4 phase tabs, selected state, phase accent colors
- Add: `DocumentSections.tsx` — collapsible accordion of document sections inside WorkflowCard
- Modify: `WorkflowCard.tsx` — conditionally render DocumentSections when `documentSections` exists
- Modify: `page.tsx` — selected phase state, render PhaseTabs + filtered workflow cards

### 4.3 UX Design Changes

**Layout Model:**
```
BEFORE:                          AFTER:
┌─────────────────────┐         ┌─────────────────────┐
│ ProgressStrip       │         │ Analysis | Planning  │
│ (checkmarks)        │         │ | Solutioning | Impl │
├─────────────────────┤         ├─────────────────────┤
│ Project: Name       │         │ Project: Name       │
├─────────────────────┤         ├─────────────────────┤
│ ▸ Analysis          │         │ ┌─────────────────┐ │
│ ▸ Planning          │         │ │ Workflow Card    │ │
│ ▸ Solutioning       │         │ │ ▸ Section 1     │ │
│ ▸ Implementation    │         │ │ ▸ Section 2     │ │
│                     │         │ └─────────────────┘ │
│                     │         │ ┌─────────────────┐ │
│                     │         │ │ Workflow Card 2  │ │
│                     │         │ └─────────────────┘ │
└─────────────────────┘         └─────────────────────┘
```

### 4.4 Epic/Story Structure Changes

**Remove from sprint-status:**
- Story 3.1 (ProgressStrip) — component to be deleted

**Modify Epic 3 → Rename to "Phase Navigation & Progress Tracking":**
- Story 3.1: PhaseTabs Component (replaces ProgressStrip)
- Story 3.2: StepProgressBar Component (keep as-is, already done)

**Add New Epic 5: Document Content Display:**
- Story 5.1: Document Section Parser
- Story 5.2: API Enhancement for Document Sections
- Story 5.3: DocumentSections Component
- Story 5.4: WorkflowCard Document Integration

---

## Section 5: Implementation Handoff

### Scope Classification: Moderate

Requires backlog reorganization and artifact updates before implementation can continue.

### Handoff Plan

| Role | Responsibility |
|------|---------------|
| **PM (Product Manager)** | Update PRD with new FRs (FR28-FR30), modify FR6/FR7 |
| **UX Designer** | Update UX spec with tab-based layout, document section patterns |
| **Architect** | Update architecture doc with new types, parser changes, component changes |
| **SM (Scrum Master)** | Update epics, create new stories, update sprint-status.yaml |
| **Dev** | Implement modified/new stories after artifacts are updated |

### Recommended Execution Order

1. Update PRD (add FR28-30, modify FR6-7)
2. Update UX Design Specification (tab layout, document sections)
3. Update Architecture (new types, parser changes, component map)
4. Update Epics (modify Epic 3, add Epic 5)
5. Create stories for Epic 3 rework and Epic 5
6. Run implementation-readiness check
7. Begin development

### Success Criteria

- Phase tabs render as primary navigation with 4 phases
- Selecting a phase shows only that phase's workflow cards
- Workflow cards with generated output documents show collapsible content sections
- Each section has a summary (collapsed) and full content (expanded)
- ProgressStrip is removed from the codebase
- All existing tests updated to reflect new component structure
- All acceptance criteria from modified FRs are satisfied
