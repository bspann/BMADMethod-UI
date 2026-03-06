# Story 5.4: WorkflowCard Document Integration

Status: ready-for-dev

## Story

As a user,
I want workflow cards that have generated output documents to show their content sections,
So that I can see my generated work directly in the dashboard.

## Acceptance Criteria

1. When a workflow has `documentSections` with at least one section, WorkflowCard renders DocumentSections below the command badge / progress bar area (FR28)
2. Workflows without `documentSections` continue rendering as before (command badge or progress bar only)
3. DocumentSections receives `documentSections` array as a prop
4. The card visually accommodates expanded sections without layout breakage
5. Integration does not affect active card state logic (StepProgressBar still renders for active cards)

## Tasks / Subtasks

- [ ] Task 1: Update WorkflowCard to render DocumentSections (AC: #1, #2, #3, #5)
  - [ ] 1.1: Import `DocumentSections` component
  - [ ] 1.2: After the command badge / progress bar `<div className="mt-2">` block, conditionally render `<DocumentSections sections={workflow.documentSections} />` when `workflow.documentSections?.length > 0`
  - [ ] 1.3: Ensure StepProgressBar still renders for active cards — document sections appear BELOW the progress bar, not instead of it
  - [ ] 1.4: Add a `mt-3` spacer between the badge/progress area and the DocumentSections
- [ ] Task 2: Visual accommodation (AC: #4)
  - [ ] 2.1: Ensure card container does not have fixed height constraints that would clip expanded sections
  - [ ] 2.2: Verify expanded sections push card height naturally (no overflow hidden on card)
- [ ] Task 3: Write/update tests in `src/components/WorkflowCard.test.tsx` (AC: #1-#5)
  - [ ] 3.1: Test workflow with `documentSections` renders DocumentSections component
  - [ ] 3.2: Test workflow without `documentSections` does NOT render DocumentSections
  - [ ] 3.3: Test active card still shows StepProgressBar AND DocumentSections (both visible)
  - [ ] 3.4: Test inactive card shows CommandBadge AND DocumentSections
  - [ ] 3.5: Test workflow with empty `documentSections` array does NOT render DocumentSections

## Dev Notes

### Architecture Context

From Architecture doc:
> WorkflowCard — FR7–FR8, FR28: workflow name, agent, status, command or progress, document sections

DocumentSections renders below the command/progress area, not replacing it. Active cards show BOTH StepProgressBar AND DocumentSections.

### Implementation Approach

**Minimal change to WorkflowCard.tsx:**

Current structure (lines ~97-107):
```tsx
<div className="mt-2">
  {state === 'active' ? (
    <StepProgressBar ... />
  ) : (
    <CommandBadge ... />
  )}
</div>
```

Add after this div:
```tsx
{workflow.documentSections && workflow.documentSections.length > 0 && (
  <div className="mt-3">
    <DocumentSections sections={workflow.documentSections} />
  </div>
)}
```

**That's it.** This is a small integration story — the heavy lifting is done by DocumentSections (Story 5.3).

### Existing WorkflowCard Code

**Current imports (line 1-7):**
```tsx
import { motion, useReducedMotion } from 'framer-motion';
import type { WorkflowData, PhaseData, ActiveDocument } from '@/types/bmad';
import CommandBadge from './CommandBadge';
import OptionalBadge from './OptionalBadge';
import StepProgressBar from './StepProgressBar';
```
Add: `import DocumentSections from './DocumentSections';`

**WorkflowCard props — no change needed:**
- `workflow: WorkflowData` already has `documentSections?: DocumentSection[]` (added in Story 5.2)
- No new props needed on WorkflowCard

**Card container (`motion.div`):**
- Currently has no fixed height — sections will naturally expand the card
- No `overflow-hidden` on the card container — expanded sections won't be clipped

### Anti-Patterns — DO NOT

- Do NOT replace CommandBadge or StepProgressBar with DocumentSections — document sections are ADDITIVE
- Do NOT add new props to WorkflowCard — `workflow.documentSections` is already on the `WorkflowData` type
- Do NOT modify DocumentSections component — it was completed in Story 5.3
- Do NOT modify the API or parser — that was Stories 5.1 and 5.2
- Do NOT add state management for document sections in WorkflowCard — that's owned by DocumentSections internally

### Dependencies

- **Depends on Story 5.2:** `WorkflowData.documentSections` field must exist on the type
- **Depends on Story 5.3:** `DocumentSections` component must exist

### Testing Standards

- Test file: `src/components/WorkflowCard.test.tsx` (extend existing)
- Mock DocumentSections component: `vi.mock('./DocumentSections', () => ({ default: (props) => <div data-testid="doc-sections" /> }))`
- Provide `workflow` prop with and without `documentSections` to test conditional rendering
- Mock `useReducedMotion` as `vi.fn(() => false)`

### References

- [Source: _bmad-output/planning-artifacts/architecture.md#Project Structure] — WorkflowCard handles FR28
- [Source: _bmad-output/planning-artifacts/epics.md#Story 5.4] — acceptance criteria
- [Source: src/components/WorkflowCard.tsx] — current implementation (110 lines)
- [Source: src/components/WorkflowCard.tsx:97-107] — integration point after badge/progress div

## Dev Agent Record

### Agent Model Used

{{agent_model_name_version}}

### Debug Log References

### Completion Notes List

### File List
