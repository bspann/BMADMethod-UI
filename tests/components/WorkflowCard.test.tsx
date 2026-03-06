import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { useReducedMotion } from 'framer-motion';
import WorkflowCard from '@/components/WorkflowCard';
import type { WorkflowData, ActiveDocument } from '@/types/bmad';

/* ── Framer Motion mock ────────────────────────────────────────────── */
vi.mock('framer-motion', () => ({
  motion: {
    div: ({ children, ...props }: React.PropsWithChildren<Record<string, unknown>>) => {
      const safe = { ...props };
      for (const k of ['initial', 'animate', 'exit', 'transition', 'layoutId', 'whileHover']) {
        delete safe[k];
      }
      return <div {...(safe as React.HTMLAttributes<HTMLDivElement>)}>{children}</div>;
    },
  },
  AnimatePresence: ({ children }: React.PropsWithChildren) => <>{children}</>,
  useReducedMotion: vi.fn(() => false),
}));

/* ── Test data ─────────────────────────────────────────────────────── */
const baseWorkflow: WorkflowData = {
  id: 'wf-test',
  name: 'Analyst Chat',
  command: '/analyst',
  agent: 'Analyst',
  outputDoc: 'brief.md',
  isOptional: false,
  phase: 'analysis',
};

const activeDoc: ActiveDocument = {
  file: 'brief.md',
  stepsCompleted: ['1'],
  totalSteps: 3,
};

const completedDoc: ActiveDocument = {
  file: 'brief.md',
  stepsCompleted: ['1', '2', '3'],
  totalSteps: 3,
};

/* ── Inactive card tests ───────────────────────────────────────────── */
describe('WorkflowCard — inactive state', () => {
  it('renders centered layout with document icon', () => {
    render(<WorkflowCard workflow={baseWorkflow} phaseId="analysis" index={0} activeDocuments={[]} />);
    // Icon container present
    const icon = document.querySelector('svg');
    expect(icon).toBeInTheDocument();
  });

  it('renders workflow name as headline', () => {
    render(<WorkflowCard workflow={baseWorkflow} phaseId="analysis" index={0} activeDocuments={[]} />);
    expect(screen.getByRole('heading', { name: 'Analyst Chat' })).toBeInTheDocument();
  });

  it('renders agent name as subtitle', () => {
    render(<WorkflowCard workflow={baseWorkflow} phaseId="analysis" index={0} activeDocuments={[]} />);
    expect(screen.getByText('Analyst')).toBeInTheDocument();
  });

  it('renders "Run in Claude Code:" label with command', () => {
    render(<WorkflowCard workflow={baseWorkflow} phaseId="analysis" index={0} activeDocuments={[]} />);
    expect(screen.getByText('Run in Claude Code:')).toBeInTheDocument();
    expect(screen.getByText('/analyst')).toBeInTheDocument();
  });

  it('has dashed border class on the card', () => {
    render(<WorkflowCard workflow={baseWorkflow} phaseId="analysis" index={0} activeDocuments={[]} />);
    const card = screen.getByRole('article');
    expect(card.className).toContain('border-dashed');
  });

  it('has generous padding (py-8 px-6)', () => {
    render(<WorkflowCard workflow={baseWorkflow} phaseId="analysis" index={0} activeDocuments={[]} />);
    const card = screen.getByRole('article');
    expect(card.className).toContain('md:py-8');
    expect(card.className).toContain('md:px-6');
  });

  it('has role="article" and aria-label with inactive suffix', () => {
    render(<WorkflowCard workflow={baseWorkflow} phaseId="analysis" index={0} activeDocuments={[]} />);
    const card = screen.getByRole('article');
    expect(card).toHaveAttribute('aria-label', 'Analyst Chat workflow — inactive');
  });

  it('renders DocumentSections when documentSections present', () => {
    const withSections: WorkflowData = {
      ...baseWorkflow,
      documentSections: [{ heading: 'Overview', level: 2, summary: 'Intro', content: 'Details here' }],
    };
    render(<WorkflowCard workflow={withSections} phaseId="analysis" index={0} activeDocuments={[]} />);
    expect(screen.getByText('Overview')).toBeInTheDocument();
  });

  it('does NOT render DocumentSections when documentSections absent', () => {
    render(<WorkflowCard workflow={baseWorkflow} phaseId="analysis" index={0} activeDocuments={[]} />);
    // No heading for sections — only the workflow name heading exists
    expect(screen.getAllByRole('heading')).toHaveLength(1);
  });

  it('respects prefers-reduced-motion', () => {
    (useReducedMotion as ReturnType<typeof vi.fn>).mockReturnValueOnce(true);
    render(<WorkflowCard workflow={baseWorkflow} phaseId="analysis" index={0} activeDocuments={[]} />);
    expect(screen.getByRole('article')).toBeInTheDocument();
  });
});

/* ── Active card tests ─────────────────────────────────────────────── */
describe('WorkflowCard — active state', () => {
  it('renders compact row layout (not centered)', () => {
    render(<WorkflowCard workflow={baseWorkflow} phaseId="analysis" index={0} activeDocuments={[activeDoc]} />);
    const card = screen.getByRole('article');
    // Active card does NOT have dashed border or centered padding
    expect(card.className).not.toContain('border-dashed');
    expect(card.className).not.toContain('py-8');
  });

  it('renders workflow name and agent in compact row', () => {
    render(<WorkflowCard workflow={baseWorkflow} phaseId="analysis" index={0} activeDocuments={[activeDoc]} />);
    expect(screen.getByText('Analyst Chat')).toBeInTheDocument();
    expect(screen.getByText('Analyst')).toBeInTheDocument();
  });

  it('has role="article" and aria-label with active suffix', () => {
    render(<WorkflowCard workflow={baseWorkflow} phaseId="analysis" index={0} activeDocuments={[activeDoc]} />);
    expect(screen.getByRole('article')).toHaveAttribute('aria-label', 'Analyst Chat workflow — active');
  });

  it('does NOT render "Run in Claude Code:" label', () => {
    render(<WorkflowCard workflow={baseWorkflow} phaseId="analysis" index={0} activeDocuments={[activeDoc]} />);
    expect(screen.queryByText('Run in Claude Code:')).not.toBeInTheDocument();
  });
});

/* ── Completed card tests ──────────────────────────────────────────── */
describe('WorkflowCard — completed state', () => {
  it('renders compact row layout (not centered)', () => {
    render(<WorkflowCard workflow={baseWorkflow} phaseId="analysis" index={0} activeDocuments={[completedDoc]} />);
    const card = screen.getByRole('article');
    expect(card.className).not.toContain('border-dashed');
    expect(card.className).not.toContain('py-8');
  });

  it('renders workflow name and agent in compact row', () => {
    render(<WorkflowCard workflow={baseWorkflow} phaseId="analysis" index={0} activeDocuments={[completedDoc]} />);
    expect(screen.getByText('Analyst Chat')).toBeInTheDocument();
    expect(screen.getByText('Analyst')).toBeInTheDocument();
  });

  it('has role="article" and aria-label with completed suffix', () => {
    render(<WorkflowCard workflow={baseWorkflow} phaseId="analysis" index={0} activeDocuments={[completedDoc]} />);
    expect(screen.getByRole('article')).toHaveAttribute('aria-label', 'Analyst Chat workflow — completed');
  });

  it('does NOT render "Run in Claude Code:" label', () => {
    render(<WorkflowCard workflow={baseWorkflow} phaseId="analysis" index={0} activeDocuments={[completedDoc]} />);
    expect(screen.queryByText('Run in Claude Code:')).not.toBeInTheDocument();
  });
});
