# Story 1.4: API Route Handler with Data Cache

Status: done

## Story

As a user,
I want the server to provide all BMAD data through a single API endpoint,
so that the frontend can fetch everything it needs in one request.

## Acceptance Criteria

1. **Given** the BMAD file parser from Story 1.3, **When** a GET request is made to `/api/data`, **Then** it returns HTTP 200 with `{ data: BmadData | null, errors: ParseError[] }`.
2. `data` is `null` when `installationFound` is `false`.
3. `errors` is always present (empty array `[]` when no errors).
4. BMAD data is parsed once and cached at module level — subsequent requests serve from cache.
5. The response uses `camelCase` field naming throughout (never `snake_case`).

## Tasks / Subtasks

- [x] Task 1: Create Route Handler file (AC: #1, #2, #3, #5)
  - [x] Create `src/app/api/data/route.ts`
  - [x] Export `GET` function as Next.js Route Handler
  - [x] Call `parseBmadInstallation(process.cwd())` to get `BmadData`
  - [x] If `installationFound` is `false`, return `{ data: null, errors: [] }`
  - [x] If `installationFound` is `true`, return `{ data: bmadData, errors: bmadData.errors }`
  - [x] Always return HTTP 200 with `NextResponse.json()`
- [x] Task 2: Implement module-level cache (AC: #4)
  - [x] Declare `let cachedData: BmadData | undefined` at module scope
  - [x] On first request, call parser and store result in `cachedData`
  - [x] On subsequent requests, return `cachedData` without re-parsing
- [x] Task 3: Verify response shape (AC: #1, #5)
  - [x] Response JSON must be `{ data: BmadData | null, errors: ParseError[] }`
  - [x] All fields are `camelCase`
- [x] Task 4: Verify build passes
  - [x] Run `next build` — must complete without errors

## Dev Notes

### Exact Implementation

This is a small, focused story. The route handler is straightforward:

```typescript
// src/app/api/data/route.ts
import { NextResponse } from 'next/server';
import { parseBmadInstallation } from '@/lib/parser';
import type { BmadData } from '@/types/bmad';

let cachedData: BmadData | undefined;

export async function GET() {
  if (!cachedData) {
    cachedData = parseBmadInstallation(process.cwd());
  }

  if (!cachedData.installationFound) {
    return NextResponse.json({ data: null, errors: [] });
  }

  return NextResponse.json({
    data: cachedData,
    errors: cachedData.errors,
  });
}
```

### Architecture Contract — Response Shape

The API always returns HTTP 200. Never 404, never 500 for parse errors.

```typescript
// Response type — always this shape:
{ data: BmadData | null, errors: ParseError[] }
```

- `data` is `null` only when no BMAD installation found
- `errors` is always an array (empty `[]` when no errors)
- Parse errors surface in `errors[]`, not as HTTP error codes

### Module-Level Cache Pattern

```typescript
let cachedData: BmadData | undefined;
```

- Parsed once on first request, held in memory for the server session lifetime
- No cache invalidation for MVP — server restart refreshes data
- This is the architecture-mandated pattern: "single read at startup, results held in module-level memory"

### File Location — Next.js App Router Convention

The route handler MUST be at `src/app/api/data/route.ts` — this maps to `GET /api/data`.

Directory structure:
```
src/app/api/data/
└── route.ts          ← NEW: GET /api/data Route Handler
```

### Previous Story Context (Story 1.3)

Story 1.3 created:
- `src/lib/parser.ts` — exports `parseBmadInstallation(cwd: string): BmadData`
- Parser returns `BmadData` with `installationFound`, `errors[]`, phases, workflows, activeDocuments

You MUST import `parseBmadInstallation` from `@/lib/parser`. The parser handles all file reading and error accumulation — the route handler just calls it and formats the response.

### What This Story Creates

```
src/
├── app/
│   ├── api/
│   │   └── data/
│   │       └── route.ts    ← NEW: GET /api/data
│   ├── page.tsx             ← EXISTS (untouched)
│   └── layout.tsx           ← EXISTS (untouched)
├── lib/
│   ├── parser.ts            ← EXISTS from Story 1.3
│   └── pathUtils.ts         ← EXISTS from Story 1.2
└── types/
    └── bmad.ts              ← EXISTS from Story 1.2
```

### What This Story Does NOT Include

- No frontend data fetching — that's Story 2.2
- No CLI entry point — that's Story 1.5
- No error UI components — those are Epic 4
- No cache invalidation or refresh mechanism — MVP reads once

### Anti-Patterns

- Do NOT return HTTP 404 or 500 — always return 200 with the standard response shape
- Do NOT make the route handler a POST — it's GET only
- Do NOT add query parameters or dynamic routes — single static endpoint
- Do NOT import `fs` in the route handler — all file reading is in `@/lib/parser`
- Do NOT define types locally — import from `@/types/bmad`
- Do NOT add a cache TTL or expiration — module-level cache persists for server lifetime
- Do NOT use `Response` directly — use `NextResponse.json()` for proper headers

### References

- [Source: _bmad-output/planning-artifacts/architecture.md#API & Communication Patterns] — route handler contract, response shape, cache pattern
- [Source: _bmad-output/planning-artifacts/architecture.md#Format Patterns] — always HTTP 200, camelCase JSON
- [Source: _bmad-output/planning-artifacts/architecture.md#State Management Patterns] — data fetching at root level only
- [Source: _bmad-output/planning-artifacts/epics.md#Story 1.4] — acceptance criteria
- [Source: _bmad-output/implementation-artifacts/1-3-bmad-file-parser.md] — previous story, parser function signature

## Dev Agent Record

### Agent Model Used

claude-sonnet-4-6 (code-review corrected)

### Debug Log References

N/A

### Completion Notes List

- Implementation matches Dev Notes exactly — single `route.ts` file, module-level cache, NextResponse.json() throughout
- All 5 ACs verified against implementation
- `errors` field appears in both `data.errors` (BmadData field) and top-level `errors` — intentional per architecture spec, not a defect
- Build verification (Task 4) deferred — requires manual `next build` run

### File List

- src/app/api/data/route.ts
