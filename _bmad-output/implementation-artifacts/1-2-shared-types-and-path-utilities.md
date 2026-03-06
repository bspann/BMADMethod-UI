# Story 1.2: Shared Types and Path Utilities

Status: done

## Story

As a developer,
I want shared TypeScript types and cross-platform path utilities established,
so that all subsequent file-reading and data-passing code has a consistent, typed foundation.

## Acceptance Criteria

1. **Given** the initialized project from Story 1.1, **When** `src/types/bmad.ts` is created, **Then** it exports `BmadData`, `PhaseData`, `WorkflowData`, `ActiveDocument`, `ParseError`, and `ParseResult<T>` types matching the Architecture data contract exactly.
2. `src/lib/pathUtils.ts` exports `normalizePath()` that joins path segments and normalizes to forward slashes.
3. `normalizePath()` correctly handles both Windows (`\`) and POSIX (`/`) path separators.
4. No other file in the project defines duplicate types — all imports come from `@/types/bmad`.

## Tasks / Subtasks

- [x] Task 1: Create `src/types/bmad.ts` with all shared types (AC: #1, #4)
  - [x] Define `ParseError` type
  - [x] Define `ParseResult<T>` generic type
  - [x] Define `WorkflowData` type
  - [x] Define `ActiveDocument` type
  - [x] Define `PhaseData` type
  - [x] Define `BmadData` type
  - [x] Verify all types are exported
- [x] Task 2: Create `src/lib/pathUtils.ts` (AC: #2, #3)
  - [x] Implement `normalizePath(...parts: string[]): string`
  - [x] Use `path.join()` internally then replace all `\` with `/`
  - [x] Export as named export
- [x] Task 3: Verify no duplicate types exist (AC: #4)
  - [x] Confirm no other file defines `BmadData`, `ParseError`, etc.
- [x] Task 4: Verify build passes
  - [x] Run `next build` — must complete without errors

## Dev Notes

### Exact Type Definitions — Architecture Data Contract

These types are the **single source of truth** for the entire project. Every story from 1.3 onwards imports from `@/types/bmad`. Copy these exactly:

```typescript
// src/types/bmad.ts

export type ParseError = {
  file: string;
  message: string;
};

export type ParseResult<T> = {
  data: T | null;
  error: ParseError | null;
};

export type WorkflowData = {
  id: string;
  name: string;
  command: string;
  agent: string;
  outputDoc: string;
  isOptional: boolean;
  phase: string;
};

export type ActiveDocument = {
  file: string;
  stepsCompleted: string[];
  totalSteps: number;
};

export type PhaseData = {
  id: 'analysis' | 'planning' | 'solutioning' | 'implementation';
  name: string;
  isOptional: boolean;
  workflows: WorkflowData[];
};

export type BmadData = {
  projectName: string;
  phases: PhaseData[];
  workflows: WorkflowData[];
  activeDocuments: ActiveDocument[];
  errors: ParseError[];
  installationFound: boolean;
};
```

### normalizePath Implementation

```typescript
// src/lib/pathUtils.ts
import path from 'path';

export function normalizePath(...parts: string[]): string {
  return path.join(...parts).replace(/\\/g, '/');
}
```

**Why this pattern:**
- `path.join()` handles OS-specific joining correctly
- The `replace(/\\/g, '/')` normalizes Windows backslashes to forward slashes
- Forward slashes work on all platforms in Node.js
- This is the ONLY place in the codebase that should call `path.join()` for BMAD file paths

### Architecture Enforcement Rules

- **NEVER** define types locally in other files — always `import { ... } from '@/types/bmad'`
- **NEVER** use raw `path.join()` for BMAD file paths — always `import { normalizePath } from '@/lib/pathUtils'`
- `src/lib/` files may import Node.js built-ins (`path`, `fs`) — components and pages must NOT
- All field names use `camelCase` — never `snake_case`

### Previous Story Context (Story 1.1)

Story 1.1 scaffolded the project with:
- `src/app/` directory with default Next.js files
- `@/*` import alias configured in `tsconfig.json`
- TypeScript strict mode enabled
- No `src/types/` or `src/lib/` directories exist yet — you must create them

### What This Story Creates

```
src/
├── types/
│   └── bmad.ts           ← NEW: All shared types
├── lib/
│   └── pathUtils.ts      ← NEW: normalizePath() utility
└── app/                  ← EXISTS from Story 1.1
```

### What This Story Does NOT Include

- No file parser (`src/lib/parser.ts`) — that's Story 1.3
- No API route — that's Story 1.4
- No tests — testing is not in MVP scope per architecture
- No components — those are Epic 2+

### Anti-Patterns

- Do NOT add `fs` imports to `pathUtils.ts` — it only needs `path`
- Do NOT make `ParseResult<T>` use `{ success: boolean }` pattern — use `{ data, error }` as specified
- Do NOT add optional fields to types — match the architecture exactly
- Do NOT add a barrel export (`index.ts`) in `src/types/` or `src/lib/` — import from specific files
- Do NOT create any other files beyond `src/types/bmad.ts` and `src/lib/pathUtils.ts`

### References

- [Source: _bmad-output/planning-artifacts/architecture.md#API & Communication Patterns] — exact type definitions for BmadData, WorkflowData, etc.
- [Source: _bmad-output/planning-artifacts/architecture.md#Implementation Patterns & Consistency Rules] — normalizePath pattern, anti-patterns
- [Source: _bmad-output/planning-artifacts/architecture.md#Gap Analysis Results] — PhaseData type definition
- [Source: _bmad-output/planning-artifacts/epics.md#Story 1.2] — acceptance criteria
- [Source: _bmad-output/implementation-artifacts/1-1-initialize-nextjs-project-with-architecture-configuration.md] — previous story context

## Dev Agent Record

### Agent Model Used

claude-sonnet-4-6

### Debug Log References

None — implementation was straightforward, no debugging required.

### Completion Notes List

- `src/types/bmad.ts` created with all 6 required types matching architecture data contract exactly
- `src/lib/pathUtils.ts` created with `normalizePath()` utility using `path.join` + backslash replacement
- All types verified as single-source-of-truth; no duplicates in codebase
- Code Review (2026-03-03): Fixed `PhaseId` type in `src/lib/parser.ts` — was redeclaring the union literal, now correctly uses `PhaseData['id']` to avoid AC#4 violation

### File List

- `src/types/bmad.ts` — created: all shared TypeScript types
- `src/lib/pathUtils.ts` — created: `normalizePath()` utility
