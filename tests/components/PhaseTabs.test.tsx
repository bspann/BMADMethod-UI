import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import PhaseTabs, { getTabId, getPanelId } from '@/components/PhaseTabs';
import type { PhaseData, ActiveDocument } from '@/types/bmad';

const mockUseReducedMotion = vi.fn(() => false);

vi.mock('framer-motion', () => ({
  motion: {
    div: ({ style, layoutId, initial, transition, ...props }: Record<string, unknown>) => {
      return <div style={style as Record<string, string>} {...props} />;
    },
  },
  useReducedMotion: () => mockUseReducedMotion(),
}));

const mockPhases: PhaseData[] = [
  {
    id: 'analysis',
    name: 'Analysis',
    isOptional: false,
    workflows: [
      { id: 'w1', name: 'WF1', command: '/cmd1', agent: 'a1', outputDoc: 'doc1.md', isOptional: false, phase: 'analysis' },
    ],
  },
  {
    id: 'planning',
    name: 'Planning',
    isOptional: false,
    workflows: [
      { id: 'w2', name: 'WF2', command: '/cmd2', agent: 'a2', outputDoc: 'doc2.md', isOptional: false, phase: 'planning' },
    ],
  },
  {
    id: 'solutioning',
    name: 'Solutioning',
    isOptional: false,
    workflows: [
      { id: 'w3', name: 'WF3', command: '/cmd3', agent: 'a3', outputDoc: 'doc3.md', isOptional: false, phase: 'solutioning' },
    ],
  },
  {
    id: 'implementation',
    name: 'Implementation',
    isOptional: false,
    workflows: [
      { id: 'w4', name: 'WF4', command: '/cmd4', agent: 'a4', outputDoc: 'doc4.md', isOptional: false, phase: 'implementation' },
    ],
  },
];

const defaultProps = {
  phases: mockPhases,
  selectedPhase: 'analysis',
  onSelectPhase: vi.fn(),
  activeDocuments: [] as ActiveDocument[],
};

describe('PhaseTabs', () => {
  it('renders 4 tabs with correct phase names', () => {
    render(<PhaseTabs {...defaultProps} />);
    expect(screen.getByText('Analysis')).toBeInTheDocument();
    expect(screen.getByText('Planning')).toBeInTheDocument();
    expect(screen.getByText('Solutioning')).toBeInTheDocument();
    expect(screen.getByText('Implementation')).toBeInTheDocument();
  });

  it('renders tablist role on container', () => {
    render(<PhaseTabs {...defaultProps} />);
    expect(screen.getByRole('tablist')).toBeInTheDocument();
  });

  it('renders tab role on each tab button', () => {
    render(<PhaseTabs {...defaultProps} />);
    const tabs = screen.getAllByRole('tab');
    expect(tabs).toHaveLength(4);
  });

  it('marks the selected tab with aria-selected=true', () => {
    render(<PhaseTabs {...defaultProps} selectedPhase="planning" />);
    const tabs = screen.getAllByRole('tab');
    expect(tabs[0]).toHaveAttribute('aria-selected', 'false');
    expect(tabs[1]).toHaveAttribute('aria-selected', 'true');
    expect(tabs[2]).toHaveAttribute('aria-selected', 'false');
    expect(tabs[3]).toHaveAttribute('aria-selected', 'false');
  });

  it('sets tabIndex=0 on selected tab and tabIndex=-1 on others', () => {
    render(<PhaseTabs {...defaultProps} selectedPhase="solutioning" />);
    const tabs = screen.getAllByRole('tab');
    expect(tabs[0]).toHaveAttribute('tabindex', '-1');
    expect(tabs[1]).toHaveAttribute('tabindex', '-1');
    expect(tabs[2]).toHaveAttribute('tabindex', '0');
    expect(tabs[3]).toHaveAttribute('tabindex', '-1');
  });

  it('calls onSelectPhase when a tab is clicked', () => {
    const onSelect = vi.fn();
    render(<PhaseTabs {...defaultProps} onSelectPhase={onSelect} />);
    fireEvent.click(screen.getByText('Solutioning'));
    expect(onSelect).toHaveBeenCalledWith('solutioning');
  });

  it('sets correct aria-controls linking tab to panel', () => {
    render(<PhaseTabs {...defaultProps} />);
    const tabs = screen.getAllByRole('tab');
    expect(tabs[0]).toHaveAttribute('aria-controls', getPanelId('analysis'));
    expect(tabs[1]).toHaveAttribute('aria-controls', getPanelId('planning'));
  });

  it('generates correct tab and panel IDs', () => {
    expect(getTabId('analysis')).toBe('phase-tab-analysis');
    expect(getPanelId('analysis')).toBe('phase-panel-analysis');
  });

  it('shows accent color dot for each tab', () => {
    const { container } = render(<PhaseTabs {...defaultProps} />);
    const dots = container.querySelectorAll('[data-testid="phase-dot"]');
    expect(dots).toHaveLength(4);
    expect((dots[0] as HTMLElement).style.backgroundColor).toBe('var(--color-analysis)');
  });

  describe('stepper connecting lines', () => {
    it('renders connecting lines between tabs', () => {
      const { container } = render(<PhaseTabs {...defaultProps} />);
      const lines = container.querySelectorAll('[data-testid="stepper-line"]');
      expect(lines).toHaveLength(3);
    });

    it('connecting lines have aria-hidden=true', () => {
      const { container } = render(<PhaseTabs {...defaultProps} />);
      const lines = container.querySelectorAll('[data-testid="stepper-line"]');
      lines.forEach(line => {
        expect(line).toHaveAttribute('aria-hidden', 'true');
      });
    });

    it('completed phase shows solid line', () => {
      const activeDocuments: ActiveDocument[] = [
        { file: 'doc1.md', stepsCompleted: ['s1', 's2', 's3'], totalSteps: 3 },
      ];
      const { container } = render(<PhaseTabs {...defaultProps} activeDocuments={activeDocuments} />);
      const lines = container.querySelectorAll('[data-testid="stepper-line"]');
      // First line is after phase[0] (analysis) which is completed
      expect(lines[0].className).not.toContain('border-dashed');
    });

    it('non-completed phase shows dashed line', () => {
      const { container } = render(<PhaseTabs {...defaultProps} activeDocuments={[]} />);
      const lines = container.querySelectorAll('[data-testid="stepper-line"]');
      lines.forEach(line => {
        expect(line.className).toContain('border-dashed');
      });
    });
  });

  it('shows selected tab with bold text class', () => {
    render(<PhaseTabs {...defaultProps} selectedPhase="analysis" />);
    const tab = screen.getAllByRole('tab')[0];
    expect(tab.className).toContain('font-bold');
  });

  it('shows unselected tabs with secondary text class', () => {
    render(<PhaseTabs {...defaultProps} selectedPhase="analysis" />);
    const tab = screen.getAllByRole('tab')[1];
    expect(tab.className).toContain('text-[var(--color-text-secondary)]');
  });

  it('renders underline for selected tab only', () => {
    const { container } = render(<PhaseTabs {...defaultProps} selectedPhase="planning" />);
    const underlines = container.querySelectorAll('[data-testid="tab-underline"]');
    expect(underlines).toHaveLength(1);
    expect((underlines[0] as HTMLElement).style.backgroundColor).toBe('var(--color-planning)');
  });

  describe('active workflow indicator', () => {
    it('shows active indicator when phase has active documents', () => {
      const activeDocuments: ActiveDocument[] = [
        { file: 'doc1.md', stepsCompleted: ['s1'], totalSteps: 3 },
      ];
      render(<PhaseTabs {...defaultProps} activeDocuments={activeDocuments} />);
      expect(screen.getByTestId('active-indicator-analysis')).toBeInTheDocument();
    });

    it('does not show active indicator when phase has no active documents', () => {
      render(<PhaseTabs {...defaultProps} activeDocuments={[]} />);
      expect(screen.queryByTestId('active-indicator-analysis')).not.toBeInTheDocument();
    });

    it('matches activeDocuments by file against workflow outputDoc', () => {
      const activeDocuments: ActiveDocument[] = [
        { file: 'doc3.md', stepsCompleted: ['s1'], totalSteps: 5 },
      ];
      render(<PhaseTabs {...defaultProps} activeDocuments={activeDocuments} />);
      expect(screen.queryByTestId('active-indicator-analysis')).not.toBeInTheDocument();
      expect(screen.getByTestId('active-indicator-solutioning')).toBeInTheDocument();
    });
  });

  describe('keyboard navigation', () => {
    it('ArrowRight moves focus to next tab', () => {
      render(<PhaseTabs {...defaultProps} />);
      const tabs = screen.getAllByRole('tab');
      tabs[0].focus();
      fireEvent.keyDown(tabs[0], { key: 'ArrowRight' });
      expect(document.activeElement).toBe(tabs[1]);
    });

    it('ArrowRight wraps from last to first tab', () => {
      render(<PhaseTabs {...defaultProps} />);
      const tabs = screen.getAllByRole('tab');
      tabs[3].focus();
      fireEvent.keyDown(tabs[3], { key: 'ArrowRight' });
      expect(document.activeElement).toBe(tabs[0]);
    });

    it('ArrowLeft moves focus to previous tab', () => {
      render(<PhaseTabs {...defaultProps} />);
      const tabs = screen.getAllByRole('tab');
      tabs[2].focus();
      fireEvent.keyDown(tabs[2], { key: 'ArrowLeft' });
      expect(document.activeElement).toBe(tabs[1]);
    });

    it('ArrowLeft wraps from first to last tab', () => {
      render(<PhaseTabs {...defaultProps} />);
      const tabs = screen.getAllByRole('tab');
      tabs[0].focus();
      fireEvent.keyDown(tabs[0], { key: 'ArrowLeft' });
      expect(document.activeElement).toBe(tabs[3]);
    });

    it('Home moves focus to first tab', () => {
      render(<PhaseTabs {...defaultProps} />);
      const tabs = screen.getAllByRole('tab');
      tabs[2].focus();
      fireEvent.keyDown(tabs[2], { key: 'Home' });
      expect(document.activeElement).toBe(tabs[0]);
    });

    it('End moves focus to last tab', () => {
      render(<PhaseTabs {...defaultProps} />);
      const tabs = screen.getAllByRole('tab');
      tabs[0].focus();
      fireEvent.keyDown(tabs[0], { key: 'End' });
      expect(document.activeElement).toBe(tabs[3]);
    });

    it('Enter activates the focused tab', () => {
      const onSelect = vi.fn();
      render(<PhaseTabs {...defaultProps} onSelectPhase={onSelect} />);
      const tabs = screen.getAllByRole('tab');
      fireEvent.keyDown(tabs[2], { key: 'Enter' });
      expect(onSelect).toHaveBeenCalledWith('solutioning');
    });

    it('Space activates the focused tab', () => {
      const onSelect = vi.fn();
      render(<PhaseTabs {...defaultProps} onSelectPhase={onSelect} />);
      const tabs = screen.getAllByRole('tab');
      fireEvent.keyDown(tabs[1], { key: ' ' });
      expect(onSelect).toHaveBeenCalledWith('planning');
    });
  });

  it('tablist has accessible label "BMAD Phases"', () => {
    render(<PhaseTabs {...defaultProps} />);
    expect(screen.getByRole('tablist', { name: 'BMAD Phases' })).toBeInTheDocument();
  });

  it('respects prefers-reduced-motion: calls useReducedMotion and still renders underline', () => {
    mockUseReducedMotion.mockReturnValueOnce(true);
    const { container } = render(<PhaseTabs {...defaultProps} selectedPhase="analysis" />);
    expect(mockUseReducedMotion).toHaveBeenCalled();
    expect(screen.getByRole('tablist')).toBeInTheDocument();
    // Underline still renders; animation suppression is handled by framer-motion via initial/transition props
    expect(container.querySelector('[data-testid="tab-underline"]')).toBeInTheDocument();
  });
});
