import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import WorkflowCard from '@/components/WorkflowCard';
import type { WorkflowData } from '@/types/bmad';

vi.mock('framer-motion', () => ({
  motion: {
    div: ({ children, ...props }: React.PropsWithChildren<Record<string, unknown>>) => {
      const { initial, animate, exit, transition, whileHover, whileTap, ...domProps } = props;
      return <div {...domProps}>{children}</div>;
    },
  },
  AnimatePresence: ({ children }: React.PropsWithChildren) => <>{children}</>,
  useReducedMotion: vi.fn(() => false),
}));

vi.mock('./DocumentSections', () => ({
  default: ({ sections }: { sections: unknown[] }) => (
    <div data-testid="doc-sections">{sections.length} sections</div>
  ),
}));

vi.mock('./CommandBadge', () => ({
  default: ({ command }: { command: string }) => <span data-testid="command-badge">{command}</span>,
}));

vi.mock('./OptionalBadge', () => ({
  default: () => <span data-testid="optional-badge">Optional</span>,
}));

vi.mock('./StepProgressBar', () => ({
  default: () => <div data-testid="step-progress" />,
}));

const baseWorkflow: WorkflowData = {
  id: 'test-workflow',
  name: 'Test Workflow',
  command: '/bmad-test',
  agent: 'test-agent',
  outputDoc: 'output.md',
  isOptional: false,
  phase: 'planning',
};

const sectionsData = [
  { heading: 'Intro', level: 2, summary: 'Intro summary.', content: 'Full intro.' },
  { heading: 'Details', level: 2, summary: 'Detail summary.', content: 'Full details.' },
];

describe('WorkflowCard - document sections integration', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders DocumentSections when workflow has documentSections', () => {
    const workflow = { ...baseWorkflow, documentSections: sectionsData };
    render(<WorkflowCard workflow={workflow} phaseId="planning" index={0} />);
    expect(screen.getByTestId('doc-sections')).toBeInTheDocument();
    expect(screen.getByText('2 sections')).toBeInTheDocument();
  });

  it('does not render DocumentSections when workflow has no documentSections', () => {
    render(<WorkflowCard workflow={baseWorkflow} phaseId="planning" index={0} />);
    expect(screen.queryByTestId('doc-sections')).not.toBeInTheDocument();
  });

  it('does not render DocumentSections when documentSections is empty array', () => {
    const workflow = { ...baseWorkflow, documentSections: [] };
    render(<WorkflowCard workflow={workflow} phaseId="planning" index={0} />);
    expect(screen.queryByTestId('doc-sections')).not.toBeInTheDocument();
  });

  it('active card shows StepProgressBar AND DocumentSections', () => {
    const workflow = { ...baseWorkflow, documentSections: sectionsData };
    const activeDocuments = [{ file: 'output.md', stepsCompleted: ['1'], totalSteps: 3 }];
    render(<WorkflowCard workflow={workflow} phaseId="planning" index={0} activeDocuments={activeDocuments} />);
    expect(screen.getByTestId('step-progress')).toBeInTheDocument();
    expect(screen.getByTestId('doc-sections')).toBeInTheDocument();
  });

  it('inactive card shows command CTA AND DocumentSections', () => {
    const workflow = { ...baseWorkflow, documentSections: sectionsData };
    render(<WorkflowCard workflow={workflow} phaseId="planning" index={0} />);
    expect(screen.getByTestId('command-cta')).toBeInTheDocument();
    expect(screen.getByTestId('doc-sections')).toBeInTheDocument();
  });
});

describe('WorkflowCard - inactive empty state', () => {
  it('renders centered layout with document icon for inactive card', () => {
    render(<WorkflowCard workflow={baseWorkflow} phaseId="planning" index={0} />);
    const article = screen.getByRole('article');
    expect(article).toHaveAttribute('aria-label', 'Test Workflow workflow — inactive');
    expect(article.className).toContain('text-center');
    expect(article.className).toContain('border-dashed');
  });

  it('renders "Run in Claude Code:" label with command', () => {
    render(<WorkflowCard workflow={baseWorkflow} phaseId="planning" index={0} />);
    expect(screen.getByText('Run in Claude Code:')).toBeInTheDocument();
    expect(screen.getByText('/bmad-test')).toBeInTheDocument();
    expect(screen.getByTestId('command-cta')).toBeInTheDocument();
  });

  it('inactive card has generous padding (py-8)', () => {
    render(<WorkflowCard workflow={baseWorkflow} phaseId="planning" index={0} />);
    const article = screen.getByRole('article');
    expect(article.className).toContain('md:py-8');
  });

  it('inactive card does NOT render CommandBadge', () => {
    render(<WorkflowCard workflow={baseWorkflow} phaseId="planning" index={0} />);
    expect(screen.queryByTestId('command-badge')).not.toBeInTheDocument();
  });

  it('active card layout unchanged - shows StepProgressBar', () => {
    const activeDocuments = [{ file: 'output.md', stepsCompleted: ['1'], totalSteps: 3 }];
    render(<WorkflowCard workflow={baseWorkflow} phaseId="planning" index={0} activeDocuments={activeDocuments} />);
    expect(screen.getByTestId('step-progress')).toBeInTheDocument();
    // Should NOT have command-cta
    expect(screen.queryByTestId('command-cta')).not.toBeInTheDocument();
  });

  it('completed card does NOT show CommandBadge - shows output container with DocumentSections instead', () => {
    const workflow = { ...baseWorkflow, documentSections: sectionsData };
    const activeDocuments = [{ file: 'output.md', stepsCompleted: ['1', '2', '3'], totalSteps: 3 }];
    render(<WorkflowCard workflow={workflow} phaseId="planning" index={0} activeDocuments={activeDocuments} />);
    expect(screen.queryByTestId('command-badge')).not.toBeInTheDocument();
    expect(screen.queryByTestId('command-cta')).not.toBeInTheDocument();
    expect(screen.getByText('Output')).toBeInTheDocument();
    expect(screen.getByTestId('doc-sections')).toBeInTheDocument();
  });

  it('completed card with documentSections shows "Output" label and section count', () => {
    const workflow = { ...baseWorkflow, documentSections: sectionsData };
    const activeDocuments = [{ file: 'output.md', stepsCompleted: ['1', '2', '3'], totalSteps: 3 }];
    render(<WorkflowCard workflow={workflow} phaseId="planning" index={0} activeDocuments={activeDocuments} />);
    expect(screen.getByText('Output')).toBeInTheDocument();
    expect(screen.getAllByText('2 sections').length).toBeGreaterThanOrEqual(1);
    expect(screen.getByTestId('doc-sections')).toBeInTheDocument();
  });

  it('completed card WITHOUT documentSections shows neither CommandBadge nor output container', () => {
    const activeDocuments = [{ file: 'output.md', stepsCompleted: ['1', '2', '3'], totalSteps: 3 }];
    render(<WorkflowCard workflow={baseWorkflow} phaseId="planning" index={0} activeDocuments={activeDocuments} />);
    expect(screen.queryByTestId('command-badge')).not.toBeInTheDocument();
    expect(screen.queryByText('Output')).not.toBeInTheDocument();
    expect(screen.queryByTestId('doc-sections')).not.toBeInTheDocument();
  });

  it('active card still shows StepProgressBar and does NOT show CommandBadge', () => {
    const activeDocuments = [{ file: 'output.md', stepsCompleted: ['1'], totalSteps: 3 }];
    render(<WorkflowCard workflow={baseWorkflow} phaseId="planning" index={0} activeDocuments={activeDocuments} />);
    expect(screen.getByTestId('step-progress')).toBeInTheDocument();
    expect(screen.queryByTestId('command-badge')).not.toBeInTheDocument();
  });

  it('inactive card with documentSections renders them', () => {
    const workflow = { ...baseWorkflow, documentSections: sectionsData };
    render(<WorkflowCard workflow={workflow} phaseId="planning" index={0} />);
    expect(screen.getByTestId('doc-sections')).toBeInTheDocument();
    expect(screen.getByTestId('command-cta')).toBeInTheDocument();
  });
});
