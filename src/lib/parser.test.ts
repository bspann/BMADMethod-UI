import { describe, it, expect, vi, beforeEach } from 'vitest';
import { parseDocumentSections, parseBmadInstallation } from '@/lib/parser';

const mockReadFileSync = vi.fn();
const mockExistsSync = vi.fn();
const mockReaddirSync = vi.fn();

vi.mock('fs', () => ({
  default: {
    readFileSync: (...args: unknown[]) => mockReadFileSync(...args),
    existsSync: (...args: unknown[]) => mockExistsSync(...args),
    readdirSync: (...args: unknown[]) => mockReaddirSync(...args),
  },
}));

describe('parseDocumentSections', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('parses multi-section markdown file', () => {
    mockReadFileSync.mockReturnValue(`---
title: Test
---

## Introduction

This is the intro section.

## Details

More detail here.

### Sub Detail

A sub section.
`);
    const sections = parseDocumentSections('/test/doc.md');
    expect(sections).toHaveLength(3);
    expect(sections[0]).toEqual({
      heading: 'Introduction',
      level: 2,
      summary: 'This is the intro section.',
      content: 'This is the intro section.',
    });
    expect(sections[1].heading).toBe('Details');
    expect(sections[1].level).toBe(2);
    expect(sections[2].heading).toBe('Sub Detail');
    expect(sections[2].level).toBe(3);
  });

  it('strips frontmatter', () => {
    mockReadFileSync.mockReturnValue(`---
title: Test
status: draft
---

## Section One

Content here.
`);
    const sections = parseDocumentSections('/test/doc.md');
    expect(sections).toHaveLength(1);
    expect(sections[0].content).not.toContain('title');
    expect(sections[0].content).not.toContain('status');
  });

  it('captures heading levels correctly', () => {
    mockReadFileSync.mockReturnValue(`---
title: Test
---

## Level Two

Content.

### Level Three

Content.

#### Level Four

Content.
`);
    const sections = parseDocumentSections('/test/doc.md');
    expect(sections[0].level).toBe(2);
    expect(sections[1].level).toBe(3);
    expect(sections[2].level).toBe(4);
  });

  it('generates summary from first sentence', () => {
    mockReadFileSync.mockReturnValue(`---
title: Test
---

## Section

This is the first sentence. This is the second sentence.
`);
    const sections = parseDocumentSections('/test/doc.md');
    expect(sections[0].summary).toBe('This is the first sentence.');
  });

  it('truncates summary at 150 chars', () => {
    const longText = 'A'.repeat(200);
    mockReadFileSync.mockReturnValue(`---
title: Test
---

## Section

${longText}
`);
    const sections = parseDocumentSections('/test/doc.md');
    expect(sections[0].summary.length).toBeLessThanOrEqual(151); // 150 + ellipsis char
    expect(sections[0].summary).toContain('…');
  });

  it('returns empty array for missing file', () => {
    mockReadFileSync.mockImplementation(() => { throw new Error('ENOENT'); });
    const sections = parseDocumentSections('/nonexistent/doc.md');
    expect(sections).toEqual([]);
  });

  it('returns empty array for file with no headings', () => {
    mockReadFileSync.mockReturnValue(`---
title: Test
---

Just some text with no headings.
`);
    const sections = parseDocumentSections('/test/doc.md');
    expect(sections).toEqual([]);
  });

  it('returns empty array for file with only frontmatter', () => {
    mockReadFileSync.mockReturnValue(`---
title: Test
status: draft
---
`);
    const sections = parseDocumentSections('/test/doc.md');
    expect(sections).toEqual([]);
  });
});

describe('parseBmadInstallation - document sections', () => {
  const cwd = '/project';

  // Minimal valid config yaml
  const configYaml = `project_name: Test Project\nplanning_artifacts: _bmad-output/planning-artifacts\n`;

  // Minimal valid workflow yaml with an output_doc
  const workflowYamlWithDoc = `name: create-prd\nagent: analyst\noutput_doc: "{project-root}/_bmad-output/planning-artifacts/prd.md"\n`;

  // Workflow yaml without an output_doc
  const workflowYamlNoDoc = `name: create-product-brief\nagent: analyst\n`;

  // Markdown content with sections
  const docWithSections = `---
title: PRD
---

## Overview

This is the overview section.

## Requirements

Key requirements here.
`;

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('populates documentSections when outputDoc file exists and has headings', () => {
    const bmadDir = `${cwd}/_bmad`;
    const workflowsDir = `${bmadDir}/bmm/workflows`;
    const workflowFile = `${workflowsDir}/2-planning/create-prd/workflow.yaml`;

    mockExistsSync.mockImplementation((p: string) => {
      // _bmad dir exists
      if (p === bmadDir) return true;
      // outputDoc exists
      if (p.includes('prd.md')) return true;
      return false;
    });

    mockReaddirSync.mockImplementation((dir: string) => {
      if (dir === workflowsDir) return ['2-planning/create-prd/workflow.yaml'];
      return [];
    });

    mockReadFileSync.mockImplementation((p: string) => {
      if (p.includes('config.yaml')) return configYaml;
      if (p.includes('workflow.yaml')) return workflowYamlWithDoc;
      if (p.includes('prd.md')) return docWithSections;
      if (p.includes('instructions.xml')) throw new Error('ENOENT');
      throw new Error(`Unexpected read: ${p}`);
    });

    const result = parseBmadInstallation(cwd);
    const wf = result.workflows.find((w) => w.id === 'create-prd');
    expect(wf).toBeDefined();
    expect(wf!.documentSections).toBeDefined();
    expect(wf!.documentSections!.length).toBe(2);
    expect(wf!.documentSections![0].heading).toBe('Overview');
    expect(wf!.documentSections![1].heading).toBe('Requirements');
  });

  it('leaves documentSections undefined when outputDoc file does not exist', () => {
    const bmadDir = `${cwd}/_bmad`;
    const workflowsDir = `${bmadDir}/bmm/workflows`;

    mockExistsSync.mockImplementation((p: string) => {
      if (p === bmadDir) return true;
      // outputDoc does NOT exist
      if (p.includes('prd.md')) return false;
      return false;
    });

    mockReaddirSync.mockImplementation((dir: string) => {
      if (dir === workflowsDir) return ['2-planning/create-prd/workflow.yaml'];
      return [];
    });

    mockReadFileSync.mockImplementation((p: string) => {
      if (p.includes('config.yaml')) return configYaml;
      if (p.includes('workflow.yaml')) return workflowYamlWithDoc;
      if (p.includes('instructions.xml')) throw new Error('ENOENT');
      throw new Error(`Unexpected read: ${p}`);
    });

    const result = parseBmadInstallation(cwd);
    const wf = result.workflows.find((w) => w.id === 'create-prd');
    expect(wf).toBeDefined();
    expect(wf!.documentSections).toBeUndefined();
  });

  it('leaves documentSections undefined when outputDoc is empty string', () => {
    const bmadDir = `${cwd}/_bmad`;
    const workflowsDir = `${bmadDir}/bmm/workflows`;

    mockExistsSync.mockImplementation((p: string) => {
      if (p === bmadDir) return true;
      return false;
    });

    mockReaddirSync.mockImplementation((dir: string) => {
      if (dir === workflowsDir) return ['1-analysis/create-product-brief/workflow.yaml'];
      return [];
    });

    mockReadFileSync.mockImplementation((p: string) => {
      if (p.includes('config.yaml')) return configYaml;
      if (p.includes('workflow.yaml')) return workflowYamlNoDoc;
      if (p.includes('instructions.xml')) throw new Error('ENOENT');
      throw new Error(`Unexpected read: ${p}`);
    });

    const result = parseBmadInstallation(cwd);
    const wf = result.workflows.find((w) => w.id === 'create-product-brief');
    expect(wf).toBeDefined();
    expect(wf!.documentSections).toBeUndefined();
  });
});
