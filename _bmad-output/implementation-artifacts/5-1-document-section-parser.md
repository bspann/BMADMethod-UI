# Story 5.1: Document Section Parser

Status: ready-for-dev

## Story

As a developer,
I want the BMAD file parser to extract markdown document sections from generated output files,
So that document content can be served through the API and displayed in workflow cards.

## Acceptance Criteria

1. `parseDocumentSections(filePath)` exists in `src/lib/parser.ts` and reads a markdown file, splitting the body (after frontmatter) into sections based on headings (FR29)
2. Each section has: `heading` (string), `level` (number — 2 for ##, 3 for ###), `content` (full markdown of that section), `summary` (first ~150 chars or first sentence)
3. Function returns `DocumentSection[]` matching the Architecture type contract
4. If the output file doesn't exist or fails to parse, returns empty array `[]` (not an error)
5. Uses `normalizePath()` for all file paths
6. No `fs` imports outside `src/lib/`
7. `DocumentSection` type is exported from `@/types/bmad.ts`

## Tasks / Subtasks

- [ ] Task 1: Add `DocumentSection` type to `src/types/bmad.ts` (AC: #7, #2)
  - [ ] 1.1: Add `DocumentSection` type: `{ heading: string; level: number; summary: string; content: string }`
  - [ ] 1.2: Verify type matches Architecture data contract exactly
- [ ] Task 2: Implement `parseDocumentSections()` in `src/lib/parser.ts` (AC: #1, #2, #3, #4, #5)
  - [ ] 2.1: Use `gray-matter` to strip frontmatter, get body content
  - [ ] 2.2: Split body on heading regex (`/^(#{2,6})\s+(.+)$/gm`) to extract sections
  - [ ] 2.3: For each section, extract `heading`, `level`, `content` (everything until next heading or EOF)
  - [ ] 2.4: Generate `summary`: first sentence (up to first `. ` or `.\n`) or first 150 chars, whichever is shorter
  - [ ] 2.5: Return empty array on any error (file not found, parse failure) — no throw
  - [ ] 2.6: Use `normalizePath()` for the file path parameter
- [ ] Task 3: Write tests in `src/lib/parser.test.ts` (AC: #1-#5)
  - [ ] 3.1: Test parsing a multi-section markdown file returns correct `DocumentSection[]`
  - [ ] 3.2: Test frontmatter is stripped (not included in sections)
  - [ ] 3.3: Test heading levels are correctly captured (##=2, ###=3, etc.)
  - [ ] 3.4: Test summary generation: truncation at 150 chars and at first sentence boundary
  - [ ] 3.5: Test missing file returns empty array
  - [ ] 3.6: Test file with no headings returns empty array
  - [ ] 3.7: Test file with only frontmatter (no body) returns empty array

## Dev Notes

### Architecture & Type Contract

The `DocumentSection` type is defined in the Architecture doc:
```typescript
type DocumentSection = { heading: string; level: number; summary: string; content: string }
```
[Source: _bmad-output/planning-artifacts/architecture.md#API & Communication Patterns]

This type MUST be added to `src/types/bmad.ts` — the single source of truth for all shared types. Never define locally.

### Implementation Approach

**Parser logic — heading-based splitting:**
1. Read file with `fs.readFileSync`
2. Strip frontmatter with `gray-matter` (already a dependency, already imported in parser.ts)
3. Split on heading regex: content between consecutive headings becomes a section
4. Pre-heading content (before first heading) can be ignored or treated as intro — the Architecture says "splits on headings" so only heading-based sections are returned

**Summary generation:**
- First sentence: scan for `. ` (period+space) or `.\n` (period+newline) — take content up to that point
- If first sentence > 150 chars, truncate at 150 chars and append `…`
- If no sentence boundary found, take first 150 chars and append `…`
- Strip markdown formatting from summary (bold, italic, links) for clean display

**Error handling:**
- `parseDocumentSections` is NOT a `ParseResult<T>` function — it returns `DocumentSection[]` directly
- On any error: return `[]` — no `ParseError` generated, no throw
- This matches the epic AC: "if the output file doesn't exist or fails to parse, it returns an empty array (not an error)"

### Existing Code Context

**`parser.ts` current state:**
- Already imports: `fs`, `yaml`, `matter` (gray-matter), `normalizePath`, all types from `@/types/bmad`
- Already has: `parseBmadInstallation()`, `parseWorkflowFile()`, `readConfigFile()`, `readActiveDocuments()`
- The new `parseDocumentSections()` should be a standalone exported function — it will be called from `parseBmadInstallation()` in Story 5.2

**`bmad.ts` current state:**
- Exports: `ParseError`, `ParseResult<T>`, `WorkflowData`, `ActiveDocument`, `PhaseData`, `BmadData`
- Does NOT have `DocumentSection` — must be added
- `WorkflowData` does NOT have `documentSections` field — that's Story 5.2's job, not this story

### Anti-Patterns — DO NOT

- Do NOT add `documentSections` to `WorkflowData` type — that's Story 5.2
- Do NOT modify `parseBmadInstallation()` to call `parseDocumentSections()` — that's Story 5.2
- Do NOT create a new file for the parser — add `parseDocumentSections()` to existing `src/lib/parser.ts`
- Do NOT throw errors — always return `[]`
- Do NOT import `fs` in any file outside `src/lib/`

### Testing Standards

- Test file: `src/lib/parser.test.ts` (co-located)
- Use vitest (check `package.json` for test script — if missing, add `"test": "vitest run"`)
- Mock `fs.readFileSync` for file content tests
- Mock `fs.existsSync` if used for file existence checks
- No real filesystem access in tests

### Project Structure Notes

- Aligns with unified project structure: function in `src/lib/parser.ts`, type in `src/types/bmad.ts`
- No new files created except test file (if not already existing)

### References

- [Source: _bmad-output/planning-artifacts/architecture.md#API & Communication Patterns] — `DocumentSection` type definition
- [Source: _bmad-output/planning-artifacts/architecture.md#Implementation Patterns] — error handling, path normalization rules
- [Source: _bmad-output/planning-artifacts/epics.md#Story 5.1] — acceptance criteria
- [Source: _bmad-output/planning-artifacts/prd.md#FR29] — parse markdown document body into sections
- [Source: src/types/bmad.ts] — current type definitions (no `DocumentSection` yet)
- [Source: src/lib/parser.ts] — current parser implementation (no `parseDocumentSections` yet)

## Dev Agent Record

### Agent Model Used

{{agent_model_name_version}}

### Debug Log References

### Completion Notes List

### File List
