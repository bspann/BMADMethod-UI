import fs from 'fs';
import yaml from 'js-yaml';
import matter from 'gray-matter';
import { normalizePath } from '@/lib/pathUtils';
import type {
  BmadData,
  PhaseData,
  WorkflowData,
  ActiveDocument,
  ParseError,
  ParseResult,
  DocumentSection,
  StoryStatus,
  StoryCard,
  StoryTask,
  KanbanColumnId,
  KanbanData,
} from '@/types/bmad';

type ConfigData = {
  projectName: string;
  planningArtifacts: string;
};

type PhaseId = PhaseData['id'];

type WorkflowEntry = { filePath: string; data: WorkflowData };

const PHASE_MAP: Record<string, { id: PhaseId; name: string }> = {
  '1-analysis': { id: 'analysis', name: 'Analysis' },
  '2-planning': { id: 'planning', name: 'Planning' },
  '2-plan-workflows': { id: 'planning', name: 'Planning' },
  '3-solutioning': { id: 'solutioning', name: 'Solutioning' },
  '4-implementation': { id: 'implementation', name: 'Implementation' },
};

// Workflow execution order and optional status per phase.
// Workflows not listed here sort to the end alphabetically.
const WORKFLOW_META: Record<string, { order: number; optional?: boolean }> = {
  // Analysis — product brief first, research is optional
  'create-product-brief':        { order: 1 },
  'domain-research':             { order: 2, optional: true },
  'market-research':             { order: 3, optional: true },
  'technical-research':          { order: 4, optional: true },
  // Planning — PRD first, then optional edits/validation, then UX
  'create-prd':                  { order: 1 },
  'edit-prd':                    { order: 2, optional: true },
  'validate-prd':                { order: 3, optional: true },
  'create-ux-design':            { order: 4 },
  // Solutioning — architecture → epics → readiness check
  'create-architecture':         { order: 1 },
  'create-epics-and-stories':    { order: 2 },
  'check-implementation-readiness': { order: 3 },
  // Implementation — plan → create → dev → review → course-correct → retro
  'sprint-planning':             { order: 1 },
  'create-story':                { order: 2 },
  'dev-story':                   { order: 3 },
  'code-review':                 { order: 4 },
  'sprint-status':               { order: 5, optional: true },
  'correct-course':              { order: 6, optional: true },
  'retrospective':               { order: 7, optional: true },
};

// Strip template variable prefixes like {project-root}/ from YAML path values
function stripTemplatePrefix(rawPath: string): string {
  return rawPath.replace(/^\{[^}]+\}[/\\]?/, '');
}

function readConfigFile(configPath: string): ParseResult<ConfigData> {
  try {
    const content = fs.readFileSync(configPath, 'utf-8');
    const parsed = yaml.load(content) as Record<string, unknown>;
    return {
      data: {
        projectName: String(parsed?.project_name || ''),
        planningArtifacts: stripTemplatePrefix(
          String(parsed?.planning_artifacts || '_bmad-output/planning-artifacts'),
        ),
      },
      error: null,
    };
  } catch (e) {
    return { data: null, error: { file: configPath, message: (e as Error).message } };
  }
}

function findWorkflowFiles(workflowsDir: string): string[] {
  try {
    const entries = fs.readdirSync(workflowsDir, { recursive: true, encoding: 'utf-8' });
    return entries
      .filter((entry) => {
        if (typeof entry !== 'string') return false;
        const name = entry.split('/').pop() || '';
        return name === 'workflow.yaml' || (name.startsWith('workflow') && name.endsWith('.md'));
      })
      .map((entry) => normalizePath(workflowsDir, entry));
  } catch {
    return [];
  }
}

function countWorkflowSteps(workflowFilePath: string): number {
  const workflowDir = workflowFilePath.replace(/\/workflow[^/]*$/, '');
  const instructionsPath = normalizePath(workflowDir, 'instructions.xml');
  try {
    const content = fs.readFileSync(instructionsPath, 'utf-8');
    const matches = content.match(/<step\s+n="/g);
    return matches ? matches.length : 0;
  } catch {
    return 0;
  }
}

function parseWorkflowFile(filePath: string): ParseResult<WorkflowData> {
  try {
    const content = fs.readFileSync(filePath, 'utf-8');
    const isYaml = filePath.endsWith('.yaml');

    let parsed: Record<string, unknown>;
    if (isYaml) {
      parsed = yaml.load(content) as Record<string, unknown>;
    } else {
      const { data: frontmatter } = matter(content);
      parsed = frontmatter as Record<string, unknown>;
    }

    // Extract phase and workflow id from path: .../workflows/{phase-dir}/{workflow-name}/workflow*
    const parts = filePath.split('/');
    const fileName = parts[parts.length - 1];
    const workflowDirName = parts[parts.length - 2] || '';
    const phaseDir = parts[parts.length - 3] || '';
    const phaseInfo = PHASE_MAP[phaseDir];

    // Derive workflow id from frontmatter name or directory name
    const workflowId = String(parsed?.name || workflowDirName);
    // For named variant files like workflow-create-prd.md, extract the suffix
    // For plain workflow.yaml / workflow.md, fall back to workflowId
    const strippedName = fileName.replace(/\.(yaml|md)$/, '');
    const isVariant = strippedName !== 'workflow';
    const commandSuffix = isVariant
      ? strippedName.replace(/^workflow-/, '')
      : workflowId;

    return {
      data: {
        id: workflowId,
        name: String(parsed?.name || parsed?.description || workflowId),
        command: `/bmad-bmm-${commandSuffix}`,
        agent: String(parsed?.agent || ''),
        outputDoc: String(parsed?.output_doc || parsed?.output || ''),
        isOptional: Boolean(parsed?.optional) || (WORKFLOW_META[workflowId]?.optional ?? false),
        phase: phaseInfo?.id || phaseDir,
      },
      error: null,
    };
  } catch (e) {
    return { data: null, error: { file: filePath, message: (e as Error).message } };
  }
}

function buildStepCountMap(entries: WorkflowEntry[]): Record<string, number> {
  const map: Record<string, number> = {};
  for (const { filePath, data } of entries) {
    const count = countWorkflowSteps(filePath);
    if (count > 0) {
      map[data.id] = count;
    }
  }
  return map;
}

function readActiveDocuments(
  docsDir: string,
  stepCountMap: Record<string, number>,
): { docs: ActiveDocument[]; errors: ParseError[] } {
  const docs: ActiveDocument[] = [];
  const errors: ParseError[] = [];

  let files: string[];
  try {
    files = fs.readdirSync(docsDir, { encoding: 'utf-8' })
      .filter((f) => f.endsWith('.md'))
      .map((f) => normalizePath(docsDir, f));
  } catch {
    return { docs, errors };
  }

  for (const filePath of files) {
    try {
      const content = fs.readFileSync(filePath, 'utf-8');
      const { data: frontmatter } = matter(content);

      if (frontmatter.stepsCompleted && Array.isArray(frontmatter.stepsCompleted)) {
        const stepsCompleted = frontmatter.stepsCompleted.map(String);

        // Two-source lookup: prefer workflow step count by workflowType, fall back to estimation
        const workflowType = String(frontmatter.workflowType || '');
        const totalSteps = frontmatter.totalSteps
          ? Number(frontmatter.totalSteps)
          : stepCountMap[workflowType] || (
              stepsCompleted.length > 0
                ? Math.max(...stepsCompleted.map(Number).filter((n) => !isNaN(n)), stepsCompleted.length)
                : 0
            );

        docs.push({
          file: normalizePath(filePath),
          stepsCompleted,
          totalSteps,
        });
      }
    } catch (e) {
      errors.push({ file: filePath, message: (e as Error).message });
    }
  }

  return { docs, errors };
}

export function parseDocumentSections(filePath: string): DocumentSection[] {
  try {
    const content = fs.readFileSync(normalizePath(filePath), 'utf-8');
    const { content: body } = matter(content);

    if (!body.trim()) return [];

    const headingRegex = /^(#{2,6})\s+(.+)$/gm;
    const sections: DocumentSection[] = [];
    let match: RegExpExecArray | null;
    const matches: { level: number; heading: string; start: number }[] = [];

    while ((match = headingRegex.exec(body)) !== null) {
      matches.push({
        level: match[1].length,
        heading: match[2].trim(),
        start: match.index,
      });
    }

    if (matches.length === 0) return [];

    // Build flat list first
    const flat: DocumentSection[] = [];
    for (let i = 0; i < matches.length; i++) {
      const { level, heading, start } = matches[i];
      const end = i + 1 < matches.length ? matches[i + 1].start : body.length;
      const headingLine = body.substring(start, body.indexOf('\n', start) + 1 || end);
      // "own content" = text between this heading and the next heading at same or higher level
      // For tree building, just grab text until the very next heading
      const sectionContent = body.substring(start + headingLine.length, end).trim();
      const summary = generateSummary(sectionContent);
      flat.push({ heading, level, summary, content: sectionContent });
    }

    // Build tree: nest child sections (higher level number) under their parent
    const roots: DocumentSection[] = [];
    const stack: DocumentSection[] = [];

    for (const section of flat) {
      // Pop stack until we find a parent (lower level number)
      while (stack.length > 0 && stack[stack.length - 1].level >= section.level) {
        stack.pop();
      }

      if (stack.length > 0) {
        const parent = stack[stack.length - 1];
        if (!parent.children) parent.children = [];
        parent.children.push(section);
        // Recompute parent's own content: strip child content from it
        // Parent "content" currently includes children — replace with empty if it only has children
        if (!parent.content.trim() || parent.content === parent.summary) {
          // already empty own content
        }
      } else {
        roots.push(section);
      }

      stack.push(section);
    }

    // For parent sections that have children, strip child headings/content from parent.content
    // so parent.content only has its own introductory text
    function trimParentContent(node: DocumentSection) {
      if (node.children && node.children.length > 0) {
        // Own content is everything before the first child's heading appears
        const firstChildHeading = node.children[0].heading;
        const idx = node.content.indexOf(firstChildHeading);
        if (idx > 0) {
          // Find the # prefix before the child heading
          const hashIdx = node.content.lastIndexOf('#', idx);
          node.content = node.content.substring(0, hashIdx > 0 ? hashIdx : idx).trim();
        } else if (idx === 0) {
          node.content = '';
        }
        node.summary = generateSummary(node.content);
        for (const child of node.children) trimParentContent(child);
      }
    }
    for (const root of roots) trimParentContent(root);

    return roots;
  } catch {
    return [];
  }
}

function generateSummary(content: string): string {
  if (!content) return '';
  // Strip markdown formatting for summary
  const plain = content
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1') // links
    .replace(/[*_]{1,3}([^*_]+)[*_]{1,3}/g, '$1') // bold/italic
    .replace(/`([^`]+)`/g, '$1'); // inline code

  // Find first sentence boundary
  const sentenceMatch = plain.match(/^(.+?\.)\s/);
  if (sentenceMatch && sentenceMatch[1].length <= 150) {
    return sentenceMatch[1];
  }

  // Truncate at 150 chars
  if (plain.length <= 150) return plain;
  return plain.substring(0, 150) + '…';
}

// ── Kanban helpers ──────────────────────────────────────────────────

const VALID_STORY_STATUSES = new Set<StoryStatus>([
  'backlog', 'ready-for-dev', 'in-progress', 'review', 'done',
]);

export function parseSprintStatus(filePath: string): ParseResult<Record<string, StoryStatus>> {
  try {
    const content = fs.readFileSync(filePath, 'utf-8');
    const parsed = yaml.load(content) as Record<string, unknown>;
    const devStatus = (parsed?.development_status ?? parsed) as Record<string, unknown>;
    const result: Record<string, StoryStatus> = {};
    for (const [key, value] of Object.entries(devStatus)) {
      if (/^\d+-\d+-/.test(key)) {
        const status = String(value).toLowerCase() as StoryStatus;
        if (VALID_STORY_STATUSES.has(status)) {
          result[key] = status;
        } else {
          result[key] = 'backlog';
        }
      }
    }
    return { data: result, error: null };
  } catch (e) {
    return { data: null, error: { file: filePath, message: (e as Error).message } };
  }
}

export function parseEpicsFile(filePath: string): ParseResult<StoryCard[]> {
  try {
    const content = fs.readFileSync(filePath, 'utf-8');
    const cards: StoryCard[] = [];
    let currentEpicNumber = 0;
    let currentEpicName = '';

    for (const line of content.split('\n')) {
      const epicMatch = line.match(/^##\s+Epic\s+(\d+):\s*(.+)/i);
      if (epicMatch) {
        currentEpicNumber = parseInt(epicMatch[1], 10);
        currentEpicName = epicMatch[2].trim();
        continue;
      }
      const storyMatch = line.match(/^###\s+Story\s+(\d+)\.(\d+):\s*(.+)/i);
      if (storyMatch) {
        const title = storyMatch[3].trim();
        if (/SUPERSEDED/i.test(title)) continue;
        const storyId = `${storyMatch[1]}.${storyMatch[2]}`;
        cards.push({
          id: `story-${storyId}`,
          storyId,
          title,
          epicNumber: currentEpicNumber,
          epicName: currentEpicName,
          status: 'backlog',
          columnId: 'backlog',
          tasks: [],
        });
      }
    }
    return { data: cards, error: null };
  } catch (e) {
    return { data: null, error: { file: filePath, message: (e as Error).message } };
  }
}

export function parseStoryTasks(filePath: string): StoryTask[] {
  try {
    const content = fs.readFileSync(filePath, 'utf-8');
    const tasks: StoryTask[] = [];
    let inTasksSection = false;

    for (const line of content.split('\n')) {
      if (/^##\s+Tasks\s*\/?\s*Subtasks/i.test(line)) {
        inTasksSection = true;
        continue;
      }
      if (inTasksSection && /^##\s/.test(line)) break;
      if (!inTasksSection) continue;

      const taskMatch = line.match(/^(\s*)- \[(x| )\]\s+(.+)/i);
      if (taskMatch) {
        const indent = Math.floor(taskMatch[1].length / 2);
        tasks.push({
          label: taskMatch[3].trim(),
          done: taskMatch[2].toLowerCase() === 'x',
          indent,
        });
      }
    }
    return tasks;
  } catch {
    return [];
  }
}

export function deriveColumnId(status: StoryStatus): KanbanColumnId {
  switch (status) {
    case 'backlog':
    case 'ready-for-dev':
      return 'backlog';
    case 'in-progress':
      return 'implement';
    case 'review':
      return 'review';
    case 'done':
      return 'done';
  }
}

export function buildKanbanData(stories: StoryCard[]): KanbanData {
  const columnDefs: { id: KanbanColumnId; label: string; command: string | null }[] = [
    { id: 'backlog', label: 'Backlog', command: '/bmad-bmm-create-story' },
    { id: 'implement', label: 'Implement', command: '/bmad-bmm-dev-story' },
    { id: 'review', label: 'Review', command: '/bmad-bmm-code-review' },
    { id: 'done', label: 'Done', command: null },
  ];
  const grouped = new Map<KanbanColumnId, StoryCard[]>();
  for (const def of columnDefs) grouped.set(def.id, []);
  for (const story of stories) {
    grouped.get(story.columnId)!.push(story);
  }
  return {
    columns: columnDefs.map(def => ({
      ...def,
      cards: grouped.get(def.id)!,
    })),
  };
}

export function parseBmadInstallation(cwd: string): BmadData {
  const bmadDir = normalizePath(cwd, '_bmad');
  const errors: ParseError[] = [];

  // Check installation exists
  if (!fs.existsSync(bmadDir)) {
    return {
      projectName: '',
      phases: [],
      workflows: [],
      activeDocuments: [],
      errors: [],
      installationFound: false,
      kanban: null,
    };
  }

  // Parse config
  const configPath = normalizePath(bmadDir, 'bmm', 'config.yaml');
  const configResult = readConfigFile(configPath);
  if (configResult.error) errors.push(configResult.error);
  const projectName = configResult.data?.projectName || '';
  const planningArtifactsPath = normalizePath(
    cwd,
    configResult.data?.planningArtifacts || '_bmad-output/planning-artifacts',
  );

  // Discover and parse workflows
  const workflowsDir = normalizePath(bmadDir, 'bmm', 'workflows');
  const workflowFiles = findWorkflowFiles(workflowsDir);
  const workflowEntries: WorkflowEntry[] = [];

  for (const wf of workflowFiles) {
    const result = parseWorkflowFile(wf);
    if (result.error) errors.push(result.error);
    if (result.data) workflowEntries.push({ filePath: wf, data: result.data });
  }

  // Infer outputDoc from planning artifacts when not set in workflow YAML
  const artifactFiles = (() => {
    try {
      return fs.readdirSync(planningArtifactsPath, { encoding: 'utf-8' }).filter(f => f.endsWith('.md'));
    } catch { return []; }
  })();

  for (const entry of workflowEntries) {
    const { data: wf } = entry;
    if (!wf.outputDoc && artifactFiles.length > 0) {
      // Convention: workflow "create-X" → X.md, or workflow id → id.md
      const baseName = wf.id.replace(/^create-/, '').replace(/^check-/, '');
      // Generate candidate stems: full baseName, first segment, and workflow id
      const candidates = [baseName, baseName.split('-')[0], wf.id];
      const match = artifactFiles.find(f => {
        const stem = f.replace(/\.md$/, '');
        return candidates.some(c => stem === c || stem.startsWith(c));
      });
      if (match) {
        wf.outputDoc = normalizePath(planningArtifactsPath, match);
      }
    }
  }

  // Populate document sections for workflows with output docs
  for (const entry of workflowEntries) {
    const { data: wf } = entry;
    if (wf.outputDoc) {
      const resolvedPath = wf.outputDoc.startsWith('/')
        ? wf.outputDoc
        : normalizePath(cwd, stripTemplatePrefix(wf.outputDoc));
      if (fs.existsSync(resolvedPath)) {
        const sections = parseDocumentSections(resolvedPath);
        if (sections.length > 0) {
          wf.documentSections = sections;
        }
      }
    }
  }

  const allWorkflows = workflowEntries.map((e) => e.data);

  // Build phases
  const phaseGroups = new Map<string, WorkflowData[]>();
  for (const wf of allWorkflows) {
    const group = phaseGroups.get(wf.phase) || [];
    group.push(wf);
    phaseGroups.set(wf.phase, group);
  }

  const seenPhaseIds = new Set<string>();
  const phases: PhaseData[] = Object.entries(PHASE_MAP)
    .filter(([, info]) => {
      if (seenPhaseIds.has(info.id)) return false;
      seenPhaseIds.add(info.id);
      return true;
    })
    .map(([, info]) => ({
      id: info.id,
      name: info.name,
      isOptional: false,
      workflows: (phaseGroups.get(info.id) || []).sort((a, b) => {
        const orderA = WORKFLOW_META[a.id]?.order ?? 999;
        const orderB = WORKFLOW_META[b.id]?.order ?? 999;
        return orderA - orderB || a.id.localeCompare(b.id);
      }),
    }));

  // Build step count map for two-source totalSteps lookup
  const stepCountMap = buildStepCountMap(workflowEntries);

  // Read active documents
  const { docs: activeDocuments, errors: docErrors } = readActiveDocuments(planningArtifactsPath, stepCountMap);
  errors.push(...docErrors);

  // ── Kanban: parse epics + sprint status if available ──
  let kanban: KanbanData | null = null;
  const epicsPath = normalizePath(planningArtifactsPath, 'epics.md');
  const sprintStatusPath = normalizePath(cwd, '_bmad-output', 'implementation-artifacts', 'sprint-status.yaml');

  if (fs.existsSync(epicsPath)) {
    const epicsResult = parseEpicsFile(epicsPath);
    if (epicsResult.error) errors.push(epicsResult.error);
    if (epicsResult.data && epicsResult.data.length > 0) {
      const stories = epicsResult.data;

      // Merge sprint status if available
      if (fs.existsSync(sprintStatusPath)) {
        const statusResult = parseSprintStatus(sprintStatusPath);
        if (statusResult.error) errors.push(statusResult.error);
        if (statusResult.data) {
          for (const story of stories) {
            // Match story 1.2 to sprint-status key prefix "1-2-"
            const prefix = story.storyId.replace('.', '-') + '-';
            const matchingKey = Object.keys(statusResult.data).find(k => k.startsWith(prefix));
            if (matchingKey) {
              story.status = statusResult.data[matchingKey];
              story.columnId = deriveColumnId(story.status);
            }
          }
        }
      }

      // Load tasks from story implementation files
      const implDir = normalizePath(cwd, '_bmad-output', 'implementation-artifacts');
      try {
        const implFiles = fs.readdirSync(implDir, { encoding: 'utf-8' }).filter(f => f.endsWith('.md'));
        for (const story of stories) {
          // Story 1.2 → match file starting with "1-2-"
          const prefix = story.storyId.replace('.', '-') + '-';
          const match = implFiles.find(f => f.startsWith(prefix));
          if (match) {
            story.tasks = parseStoryTasks(normalizePath(implDir, match));
          }
        }
      } catch {
        // implementation-artifacts dir may not exist yet
      }

      kanban = buildKanbanData(stories);
    }
  }

  return {
    projectName,
    phases,
    workflows: allWorkflows,
    activeDocuments,
    errors,
    installationFound: true,
    kanban,
  };
}
