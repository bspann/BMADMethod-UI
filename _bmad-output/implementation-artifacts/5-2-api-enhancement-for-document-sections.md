# Story 5.2: API Enhancement for Document Sections

Status: ready-for-dev

## Story

As a developer,
I want the `/api/data` response to include document sections for workflows that have generated output,
So that the frontend can display document content without additional API calls.

## Acceptance Criteria

1. For each workflow with an `outputDoc`, if the output file exists on disk, `parseBmadInstallation()` calls `parseDocumentSections()` and populates `WorkflowData.documentSections`
2. Workflows without output documents or with missing output files have `documentSections` as `undefined`
3. `DocumentSection` type is already exported from `@/types/bmad.ts` (done in Story 5.1)
4. The `/api/data` response includes `documentSections` in the `WorkflowData` objects
5. The API response shape remains backward-compatible (new field is optional)

## Tasks / Subtasks

- [ ] Task 1: Add `documentSections` to `WorkflowData` type in `src/types/bmad.ts` (AC: #5)
  - [ ] 1.1: Add `documentSections?: DocumentSection[]` as optional field to `WorkflowData`
- [ ] Task 2: Integrate `parseDocumentSections()` into `parseBmadInstallation()` in `src/lib/parser.ts` (AC: #1, #2)
  - [ ] 2.1: After workflow parsing, for each workflow with non-empty `outputDoc`, resolve the output file path relative to `cwd`
  - [ ] 2.2: Check if resolved file exists with `fs.existsSync()`
  - [ ] 2.3: If exists, call `parseDocumentSections(resolvedPath)` and set `workflow.documentSections = result` (only if result has length > 0)
  - [ ] 2.4: If file doesn't exist or `parseDocumentSections` returns empty, leave `documentSections` as `undefined`
- [ ] Task 3: Write/update tests (AC: #1-#5)
  - [ ] 3.1: Test workflow with existing outputDoc file gets `documentSections` populated
  - [ ] 3.2: Test workflow with missing outputDoc file has `documentSections` undefined
  - [ ] 3.3: Test workflow with empty `outputDoc` string has `documentSections` undefined
  - [ ] 3.4: Test API response shape includes `documentSections` field

## Dev Notes

### Architecture Context

The Architecture doc specifies `documentSections?: DocumentSection[]` as an optional field on `WorkflowData`:
```typescript
type WorkflowData = { id: string; name: string; command: string; agent: string; outputDoc: string; isOptional: boolean; phase: string; documentSections?: DocumentSection[] }
```
[Source: _bmad-output/planning-artifacts/architecture.md#API & Communication Patterns]

### Implementation Approach

**Output file path resolution:**
- `workflow.outputDoc` contains the output doc path from the workflow YAML (e.g., `{project-root}/_bmad-output/planning-artifacts/prd.md`)
- The parser already has `stripTemplatePrefix()` to remove `{project-root}/` prefixes
- Resolve: `normalizePath(cwd, stripTemplatePrefix(workflow.outputDoc))`
- Check existence with `fs.existsSync()` before calling `parseDocumentSections()`

**Integration point in `parseBmadInstallation()`:**
- After `workflowEntries` are built (line ~250 in current parser.ts), iterate and populate `documentSections`
- This happens BEFORE building `allWorkflows` and phases, so the data flows through to the API response automatically

**Backward compatibility:**
- `documentSections` is optional (`?`) — existing consumers that don't use it are unaffected
- The Route Handler (`src/app/api/data/route.ts`) needs NO changes — it already serializes the full `BmadData` object

### Existing Code Context

**`parser.ts` — key variables at integration point:**
- `cwd`: the project root directory
- `workflowEntries`: array of `{ filePath, data: WorkflowData }`
- `stripTemplatePrefix()`: already exists, removes `{project-root}/` from paths
- `parseDocumentSections()`: added in Story 5.1

**`WorkflowData.outputDoc` current values:**
- Populated from `parsed.output_doc || parsed.output || ''` in `parseWorkflowFile()`
- Contains raw YAML value, may have template prefix like `{project-root}/`
- Many workflows have empty string `''` for outputDoc (no output file)

### Anti-Patterns — DO NOT

- Do NOT modify the Route Handler (`src/app/api/data/route.ts`) — it already passes through `BmadData`
- Do NOT create a separate API endpoint for document sections
- Do NOT make `documentSections` a required field — it MUST be optional
- Do NOT call `parseDocumentSections()` for workflows with empty `outputDoc`
- Do NOT throw errors if output file doesn't exist — just leave `documentSections` undefined

### Dependencies

- **Depends on Story 5.1:** `DocumentSection` type and `parseDocumentSections()` function must exist

### Testing Standards

- Test file: `src/lib/parser.test.ts` (extend existing tests)
- Mock filesystem for output file existence checks
- Verify backward compatibility: existing test cases should still pass unchanged

### References

- [Source: _bmad-output/planning-artifacts/architecture.md#API & Communication Patterns] — `WorkflowData` type with `documentSections`
- [Source: _bmad-output/planning-artifacts/epics.md#Story 5.2] — acceptance criteria
- [Source: src/lib/parser.ts:108-153] — `parseWorkflowFile()` where `outputDoc` is set
- [Source: src/lib/parser.ts:214-294] — `parseBmadInstallation()` integration point
- [Source: src/types/bmad.ts:11-19] — current `WorkflowData` type (no `documentSections` yet)

## Dev Agent Record

### Agent Model Used

{{agent_model_name_version}}

### Debug Log References

### Completion Notes List

### File List
