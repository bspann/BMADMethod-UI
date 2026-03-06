# Story 1.3: BMAD File Parser

Status: done

## Story

As a developer,
I want a file parser that reads and parses a local BMAD installation,
so that all BMAD data is available as typed objects for the API to serve.

## Acceptance Criteria

1. **Given** a directory containing a valid BMAD installation (`_bmad/` directory exists), **When** `parseBmadInstallation(cwd)` is called from `src/lib/parser.ts`, **Then** it detects whether `_bmad/` exists and sets `installationFound` accordingly (FR1).
2. It parses `_bmad/bmm/config.yaml` to extract `projectName` and configured paths (FR2).
3. It discovers all workflow definition files from `_bmad/bmm/workflows/**` (FR3).
4. It reads `stepsCompleted` frontmatter from planning documents in `_bmad-output/planning-artifacts/`.
5. Each file read returns `ParseResult<T>` — errors are accumulated, never thrown (FR4).
6. Partial installations return valid data alongside errors in the `ParseError[]` array (FR5).
7. All file paths use `normalizePath()` from `@/lib/pathUtils` — no raw `path.join()`.
8. No `fs` imports exist outside of `src/lib/`.

## Tasks / Subtasks

- [x] Task 1: Create `src/lib/parser.ts` with main entry function (AC: #1, #5, #6)
  - [x] Export `parseBmadInstallation(cwd: string): BmadData`
  - [x] Check for `_bmad/` directory existence → set `installationFound`
  - [x] If not found, return early with `installationFound: false`, empty arrays, empty errors
  - [x] Accumulate all `ParseError` items in a single array — never throw
- [x] Task 2: Parse config.yaml (AC: #2)
  - [x] Read `_bmad/bmm/config.yaml` using `js-yaml`
  - [x] Extract `project_name` → map to `projectName` (camelCase)
  - [x] Extract configured paths (planning_artifacts, implementation_artifacts)
  - [x] On parse failure, add to errors array and use fallback defaults
- [x] Task 3: Discover and parse workflow files (AC: #3)
  - [x] Glob `_bmad/bmm/workflows/**` for `workflow.yaml` files
  - [x] For each workflow.yaml, parse with `js-yaml` and map to `WorkflowData`
  - [x] Extract: name, description → name, command from workflow name or config, agent, output doc, isOptional, phase from directory path
  - [x] Determine phase from directory path structure (e.g., `workflows/1-analysis/...` → `analysis`)
  - [x] Group workflows into `PhaseData[]` with correct phase IDs
- [x] Task 4: Read planning document frontmatter (AC: #4)
  - [x] Glob `_bmad-output/planning-artifacts/*.md` for planning docs
  - [x] Use `gray-matter` to extract frontmatter from each
  - [x] Extract `stepsCompleted` array from frontmatter
  - [x] Compute `totalSteps` by cross-referencing workflow definition step count
  - [x] Map to `ActiveDocument[]` — only include docs that have `stepsCompleted` in frontmatter
- [x] Task 5: Assemble and return BmadData (AC: #1, #5, #6)
  - [x] Combine all parsed data into `BmadData` object
  - [x] Ensure `errors` array contains all accumulated parse errors
  - [x] Ensure partial data is returned even when some files fail
- [x] Task 6: Verify all paths use normalizePath (AC: #7, #8)
  - [x] Audit all `path.join` usage — must use `normalizePath` from `@/lib/pathUtils`
  - [x] Confirm no `fs` imports leak outside `src/lib/`
- [x] Task 7: Verify build passes
  - [x] Run `next build` — must complete without errors

### Review Follow-ups (AI)
- [ ] [AI-Review][LOW] `WorkflowData.phase` fallback uses raw directory name for unknown phases — workflows from future phase dirs won't appear in any `PhaseData.workflows[]` array [parser.ts:76]
- [ ] [AI-Review][LOW] `agent` and `outputDoc` are always empty string since current workflow YAMLs don't include those fields — verify once UI components consume them [parser.ts:73-74]

## Dev Notes

### Architecture — Function Signature and Return Type

```typescript
// src/lib/parser.ts
import fs from 'fs';
import yaml from 'js-yaml';
import matter from 'gray-matter';
import { normalizePath } from '@/lib/pathUtils';
import type { BmadData, PhaseData, WorkflowData, ActiveDocument, ParseError, ParseResult } from '@/types/bmad';

export function parseBmadInstallation(cwd: string): BmadData {
  // ... implementation
}
```

**Return type is `BmadData` directly** — not `ParseResult<BmadData>`. The function itself never throws. Errors go into `BmadData.errors[]`.

### Error Handling Pattern — CRITICAL

Every individual file read must be wrapped in try/catch and return `ParseResult<T>`. The orchestrator (`parseBmadInstallation`) collects all errors:

```typescript
function readConfigFile(configPath: string): ParseResult<ConfigData> {
  try {
    const content = fs.readFileSync(configPath, 'utf-8');
    const parsed = yaml.load(content) as Record<string, unknown>;
    return { data: { projectName: String(parsed.project_name || ''), /* ... */ }, error: null };
  } catch (e) {
    return { data: null, error: { file: configPath, message: (e as Error).message } };
  }
}
```

**Never throw from any function in parser.ts.** Accumulate errors and continue.

### BMAD Directory Structure the Parser Must Understand

```
{cwd}/
├── _bmad/
│   └── bmm/
│       ├── config.yaml              ← project_name, planning_artifacts, etc.
│       └── workflows/
│           ├── 1-analysis/          ← phase directory
│           │   ├── brainstorming/
│           │   │   └── workflow.yaml
│           │   ├── market-research/
│           │   │   └── workflow.yaml
│           │   └── ...
│           ├── 2-planning/
│           │   ├── create-prd/
│           │   │   └── workflow.yaml
│           │   └── ...
│           ├── 3-solutioning/
│           │   ├── create-architecture/
│           │   │   └── workflow.yaml
│           │   └── ...
│           └── 4-implementation/
│               ├── create-story/
│               │   └── workflow.yaml
│               └── ...
└── _bmad-output/
    └── planning-artifacts/
        ├── product-brief.md         ← may have stepsCompleted frontmatter
        ├── prd.md                   ← may have stepsCompleted frontmatter
        ├── architecture.md          ← may have stepsCompleted frontmatter
        └── ...
```

### Phase Mapping from Directory Names

The phase directories follow a numbered convention. Map them to `PhaseData.id`:

| Directory Pattern | PhaseData.id | PhaseData.name | isOptional |
|---|---|---|---|
| `1-analysis` | `analysis` | `Analysis` | `false` |
| `2-planning` | `planning` | `Planning` | `false` |
| `3-solutioning` | `solutioning` | `Solutioning` | `false` |
| `4-implementation` | `implementation` | `Implementation` | `false` |

Extract phase from the workflow file path: `workflows/{phase-dir}/{workflow-name}/workflow.yaml`.

### Workflow YAML Structure

Each `workflow.yaml` contains fields like:
```yaml
name: create-prd
description: 'Create a PRD from scratch...'
# ... other fields
```

Map to `WorkflowData`:
- `id`: derive from directory name (e.g., `create-prd`)
- `name`: from YAML `name` field or `description`
- `command`: construct as `/bmad-bmm-{workflow-name}` (the slash command pattern)
- `agent`: from YAML if present, otherwise infer from workflow context
- `outputDoc`: from YAML if present (template output file pattern)
- `isOptional`: check YAML for optional flag, default `false`
- `phase`: from parent directory mapping above

### Computing totalSteps for ActiveDocument

`stepsCompleted` is a string/number array from frontmatter. `totalSteps` must come from the corresponding workflow definition. The parser must:

1. Read the planning doc frontmatter to get `stepsCompleted` and `workflowType`
2. Find the matching workflow definition by `workflowType`
3. Count steps in that workflow's instructions to determine `totalSteps`
4. If workflow not found, estimate `totalSteps` from the highest step number in `stepsCompleted`

This is the **two-source lookup** mentioned in the architecture gap analysis.

### File Discovery — Use Node.js fs, Not Glob Libraries

Use `fs.readdirSync` with recursive option (Node.js 22+ supports this) or manual recursion. Do NOT add a glob dependency — it's not in the architecture dependencies list.

```typescript
// Discover workflow files recursively
function findWorkflowFiles(dir: string): string[] {
  const results: string[] = [];
  // Use fs.readdirSync with { recursive: true } (Node.js 22+)
  // or walk directories manually
  // Look for files named 'workflow.yaml'
  return results;
}
```

### Config YAML Field Mapping

The `_bmad/bmm/config.yaml` uses `snake_case`. Map to `camelCase`:

| YAML field | Maps to |
|---|---|
| `project_name` | `projectName` in BmadData |
| `planning_artifacts` | internal use for doc discovery path |
| `implementation_artifacts` | internal use |

### Previous Story Context (Story 1.2)

Story 1.2 created:
- `src/types/bmad.ts` — all shared types (`BmadData`, `ParseError`, `ParseResult<T>`, etc.)
- `src/lib/pathUtils.ts` — `normalizePath()` utility

You MUST import from these. Do NOT redefine any types.

### What This Story Creates

```
src/
├── lib/
│   ├── parser.ts         ← NEW: parseBmadInstallation() + helper functions
│   └── pathUtils.ts      ← EXISTS from Story 1.2
├── types/
│   └── bmad.ts           ← EXISTS from Story 1.2
└── app/                  ← EXISTS from Story 1.1
```

### What This Story Does NOT Include

- No API route (`src/app/api/data/route.ts`) — that's Story 1.4
- No module-level caching — that's Story 1.4's responsibility
- No CLI entry point — that's Story 1.5
- No components — those are Epic 2+

### Anti-Patterns

- Do NOT throw exceptions from any function — use `ParseResult<T>` pattern
- Do NOT use raw `path.join()` — use `normalizePath()` from `@/lib/pathUtils`
- Do NOT import `fs` in any file outside `src/lib/`
- Do NOT add glob or fast-glob as a dependency — use native `fs` recursive reads
- Do NOT define types locally — import everything from `@/types/bmad`
- Do NOT use `snake_case` in returned data — all output is `camelCase`
- Do NOT make the function async — synchronous reads are fine per architecture (startup read, < 1s)
- Do NOT hardcode the BMAD directory path — accept `cwd` as parameter

### References

- [Source: _bmad-output/planning-artifacts/architecture.md#Data Architecture] — file system as sole data source, single read at startup
- [Source: _bmad-output/planning-artifacts/architecture.md#API & Communication Patterns] — BmadData type contract
- [Source: _bmad-output/planning-artifacts/architecture.md#Process Patterns] — ParseResult error handling pattern
- [Source: _bmad-output/planning-artifacts/architecture.md#Implementation Patterns & Consistency Rules] — normalizePath, anti-patterns
- [Source: _bmad-output/planning-artifacts/architecture.md#Gap Analysis Results] — totalSteps two-source lookup
- [Source: _bmad-output/planning-artifacts/prd.md#BMAD File Discovery] — detection logic, config parsing, workflow discovery
- [Source: _bmad-output/planning-artifacts/epics.md#Story 1.3] — acceptance criteria
- [Source: _bmad-output/implementation-artifacts/1-2-shared-types-and-path-utilities.md] — previous story, types and pathUtils established

## Dev Agent Record

### Agent Model Used
claude-sonnet-4-6 (implementation) / claude-sonnet-4-6 (code review)

### Debug Log References
N/A

### Completion Notes List
- Implemented `parseBmadInstallation(cwd)` in `src/lib/parser.ts` per story spec
- **H1 fix (code review):** Added `stripTemplatePrefix()` to strip `{project-root}/` template vars from YAML path values before joining with cwd — without this, planning docs were never discovered
- **M2 fix (code review):** Implemented two-source `totalSteps` lookup — `countWorkflowSteps()` reads each workflow's `instructions.xml` and counts `<step n="` occurrences; `buildStepCountMap()` builds a workflowId→count map passed into `readActiveDocuments()`; estimation fallback retained when workflowType not found
- **L1 fix (code review):** Removed no-op `normalizePath(filePath)` single-arg call in `parseWorkflowFile`; path already normalized at call site
- **Structural fix (code review):** Introduced `WorkflowEntry` type to co-locate filePath+WorkflowData, eliminating index-alignment risk between `workflowFiles[]` and `allWorkflows[]`
- `fs` confined to `src/lib/` only; all paths use `normalizePath()`; no exceptions thrown

### File List
- `src/lib/parser.ts` — created (main deliverable)
- `src/lib/pathUtils.ts` — read-only dependency (Story 1.2)
- `src/types/bmad.ts` — read-only dependency (Story 1.2)
