export type ParseError = {
  file: string;
  message: string;
};

export type ParseResult<T> = {
  data: T | null;
  error: ParseError | null;
};

export type DocumentSection = {
  heading: string;
  level: number;
  summary: string;
  content: string;
  children?: DocumentSection[];
};

export type WorkflowData = {
  id: string;
  name: string;
  command: string;
  agent: string;
  outputDoc: string;
  isOptional: boolean;
  phase: string;
  documentSections?: DocumentSection[];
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

export type StoryStatus = 'backlog' | 'ready-for-dev' | 'in-progress' | 'review' | 'done';

export type KanbanColumnId = 'backlog' | 'implement' | 'review' | 'done';

export type StoryTask = {
  label: string;
  done: boolean;
  indent: number;
};

export type StoryCard = {
  id: string;
  storyId: string;
  title: string;
  epicNumber: number;
  epicName: string;
  status: StoryStatus;
  columnId: KanbanColumnId;
  tasks: StoryTask[];
};

export type KanbanColumn = {
  id: KanbanColumnId;
  label: string;
  command: string | null;
  cards: StoryCard[];
};

export type KanbanData = {
  columns: KanbanColumn[];
};

export type BmadData = {
  projectName: string;
  phases: PhaseData[];
  workflows: WorkflowData[];
  activeDocuments: ActiveDocument[];
  errors: ParseError[];
  installationFound: boolean;
  kanban: KanbanData | null;
};
