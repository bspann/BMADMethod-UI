import { describe, it, expect, vi, beforeEach } from 'vitest';
import { deriveColumnId, buildKanbanData, parseStoryTasks } from '@/lib/parser';
import type { StoryCard } from '@/types/bmad';
import fs from 'fs';

// For parseSprintStatus and parseEpicsFile, we test via the exported pure functions
// (deriveColumnId, buildKanbanData) since the file-reading functions depend on fs
// which is already tested in parser.test.ts

describe('deriveColumnId', () => {
  it('maps statuses to columns', () => {
    expect(deriveColumnId('backlog')).toBe('backlog');
    expect(deriveColumnId('ready-for-dev')).toBe('backlog');
    expect(deriveColumnId('in-progress')).toBe('implement');
    expect(deriveColumnId('review')).toBe('review');
    expect(deriveColumnId('done')).toBe('done');
  });
});

describe('buildKanbanData', () => {
  it('groups stories into 4 columns', () => {
    const stories: StoryCard[] = [
      { id: 's1', storyId: '1.1', title: 'A', epicNumber: 1, epicName: 'E1', status: 'backlog', columnId: 'backlog', tasks: [] },
      { id: 's2', storyId: '1.2', title: 'B', epicNumber: 1, epicName: 'E1', status: 'done', columnId: 'done', tasks: [] },
      { id: 's3', storyId: '2.1', title: 'C', epicNumber: 2, epicName: 'E2', status: 'in-progress', columnId: 'implement', tasks: [] },
    ];
    const result = buildKanbanData(stories);
    expect(result.columns).toHaveLength(4);
    expect(result.columns[0].id).toBe('backlog');
    expect(result.columns[0].cards).toHaveLength(1);
    expect(result.columns[1].id).toBe('implement');
    expect(result.columns[1].cards).toHaveLength(1);
    expect(result.columns[2].id).toBe('review');
    expect(result.columns[2].cards).toHaveLength(0);
    expect(result.columns[3].id).toBe('done');
    expect(result.columns[3].cards).toHaveLength(1);
  });

  it('sets correct labels and commands', () => {
    const result = buildKanbanData([]);
    expect(result.columns[0]).toMatchObject({ label: 'Backlog', command: '/bmad-bmm-create-story' });
    expect(result.columns[1]).toMatchObject({ label: 'Implement', command: '/bmad-bmm-dev-story' });
    expect(result.columns[2]).toMatchObject({ label: 'Review', command: '/bmad-bmm-code-review' });
    expect(result.columns[3]).toMatchObject({ label: 'Done', command: null });
  });
});

describe('parseStoryTasks', () => {
  it('parses checked and unchecked tasks with indentation', () => {
    const spy = vi.spyOn(fs, 'readFileSync').mockReturnValue(`
# Story 1.2: Shared Types

## Tasks / Subtasks

- [x] Task 1: Create types file
  - [x] Define ParseError
  - [ ] Define BmadData
- [ ] Task 2: Create pathUtils

## Dev Notes
Some notes here
`);
    const tasks = parseStoryTasks('/fake/story.md');
    spy.mockRestore();

    expect(tasks).toHaveLength(4);
    expect(tasks[0]).toEqual({ label: 'Task 1: Create types file', done: true, indent: 0 });
    expect(tasks[1]).toEqual({ label: 'Define ParseError', done: true, indent: 1 });
    expect(tasks[2]).toEqual({ label: 'Define BmadData', done: false, indent: 1 });
    expect(tasks[3]).toEqual({ label: 'Task 2: Create pathUtils', done: false, indent: 0 });
  });

  it('returns empty array if file not found', () => {
    const tasks = parseStoryTasks('/nonexistent/story.md');
    expect(tasks).toEqual([]);
  });

  it('stops at next ## heading after tasks section', () => {
    const spy = vi.spyOn(fs, 'readFileSync').mockReturnValue(`
## Tasks / Subtasks

- [x] Task 1: Done task

## Dev Notes

- [ ] Not a task
`);
    const tasks = parseStoryTasks('/fake/story.md');
    spy.mockRestore();

    expect(tasks).toHaveLength(1);
    expect(tasks[0].label).toBe('Task 1: Done task');
  });
});
