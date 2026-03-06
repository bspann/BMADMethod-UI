import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import { useReducedMotion } from 'framer-motion';
import Home from '@/app/page';
import type { BmadData } from '@/types/bmad';

/* ── Framer Motion mock ────────────────────────────────────────────── */
vi.mock('framer-motion', () => ({
  motion: {
    div: ({ children, ...props }: React.PropsWithChildren<Record<string, unknown>>) => {
      const safe = { ...props };
      // strip framer-specific props so React doesn't warn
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
const mockData: BmadData = {
  projectName: 'Test Project',
  installationFound: true,
  errors: [],
  activeDocuments: [],
  workflows: [],
  phases: [
    {
      id: 'analysis',
      name: 'Analysis',
      isOptional: false,
      workflows: [
        { id: 'wf-a1', name: 'Analyst Chat', command: '/analyst', agent: 'Analyst', outputDoc: 'brief.md', isOptional: false, phase: 'analysis' },
        { id: 'wf-a2', name: 'Research', command: '/research', agent: 'Researcher', outputDoc: 'research.md', isOptional: true, phase: 'analysis' },
      ],
    },
    {
      id: 'planning',
      name: 'Planning',
      isOptional: false,
      workflows: [
        { id: 'wf-p1', name: 'Create PRD', command: '/prd', agent: 'PM', outputDoc: 'prd.md', isOptional: false, phase: 'planning' },
      ],
    },
    {
      id: 'solutioning',
      name: 'Solutioning',
      isOptional: false,
      workflows: [],
    },
    {
      id: 'implementation',
      name: 'Implementation',
      isOptional: false,
      workflows: [],
    },
  ],
  kanban: null,
};

/* ── Helpers ───────────────────────────────────────────────────────── */
function mockFetchSuccess(data: BmadData) {
  global.fetch = vi.fn().mockResolvedValue({
    json: () => Promise.resolve({ data, errors: [] }),
  });
}

function mockFetchEmpty() {
  global.fetch = vi.fn().mockResolvedValue({
    json: () => Promise.resolve({ data: null, errors: [] }),
  });
}

beforeEach(() => {
  vi.restoreAllMocks();
});

/* ── Tests ─────────────────────────────────────────────────────────── */
describe('Home page (tab layout)', () => {
  it('renders PhaseTabs after data loads', async () => {
    mockFetchSuccess(mockData);
    render(<Home />);
    await waitFor(() => {
      expect(screen.getByRole('tablist')).toBeInTheDocument();
    });
  });

  it('defaults to analysis phase and shows its workflow cards', async () => {
    mockFetchSuccess(mockData);
    render(<Home />);
    await waitFor(() => {
      expect(screen.getByText('Analyst Chat')).toBeInTheDocument();
      expect(screen.getByText('Research')).toBeInTheDocument();
    });
    // Planning workflow should NOT be visible
    expect(screen.queryByText('Create PRD')).not.toBeInTheDocument();
  });

  it('switching phase shows different workflow cards', async () => {
    mockFetchSuccess(mockData);
    render(<Home />);
    await waitFor(() => {
      expect(screen.getByRole('tablist')).toBeInTheDocument();
    });

    // Click on planning tab
    const planningTab = screen.getByRole('tab', { name: /Planning/i });
    fireEvent.click(planningTab);

    await waitFor(() => {
      expect(screen.getByText('Create PRD')).toBeInTheDocument();
    });
    // Analysis workflows should no longer show
    expect(screen.queryByText('Analyst Chat')).not.toBeInTheDocument();
  });

  it('renders tabpanel with correct aria-labelledby', async () => {
    mockFetchSuccess(mockData);
    render(<Home />);
    await waitFor(() => {
      const panel = screen.getByRole('tabpanel');
      expect(panel).toHaveAttribute('aria-labelledby', 'phase-tab-analysis');
    });
  });

  it('does NOT render ProgressStrip', async () => {
    mockFetchSuccess(mockData);
    render(<Home />);
    await waitFor(() => {
      expect(screen.getByRole('tablist')).toBeInTheDocument();
    });
    // ProgressStrip had role="status"
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('shows skeleton placeholders while loading', () => {
    // Don't resolve fetch
    global.fetch = vi.fn().mockReturnValue(new Promise(() => {}));
    render(<Home />);
    // Tab skeleton: 4 segments
    const skeletonContainer = document.querySelectorAll('.animate-pulse');
    // Should have: 1 project name skeleton + 4 tab skeletons + 3 card skeletons = 8
    expect(skeletonContainer.length).toBeGreaterThanOrEqual(7);
  });

  it('renders skip-to link targeting #methodology-map', async () => {
    mockFetchSuccess(mockData);
    render(<Home />);
    const skipLink = screen.getByText('Skip to methodology map');
    expect(skipLink).toHaveAttribute('href', '#methodology-map');
  });

  it('renders project name when available', async () => {
    mockFetchSuccess(mockData);
    render(<Home />);
    await waitFor(() => {
      expect(screen.getByText('Test Project')).toBeInTheDocument();
    });
  });

  it('respects prefers-reduced-motion: skips animation when reduced motion is on', async () => {
    (useReducedMotion as ReturnType<typeof vi.fn>).mockReturnValueOnce(true);
    mockFetchSuccess(mockData);
    render(<Home />);
    await waitFor(() => {
      // Component still renders cards — motion is suppressed, not content
      expect(screen.getByText('Analyst Chat')).toBeInTheDocument();
    });
  });
});

describe('timeline connector', () => {
  it('renders numbered circles for each workflow card', async () => {
    mockFetchSuccess(mockData);
    render(<Home />);
    await waitFor(() => {
      const circles = screen.getAllByTestId('timeline-circle');
      expect(circles).toHaveLength(2); // analysis phase has 2 workflows
      expect(circles[0]).toHaveTextContent('1');
      expect(circles[1]).toHaveTextContent('2');
    });
  });

  it('renders timeline circles as aria-hidden', async () => {
    mockFetchSuccess(mockData);
    render(<Home />);
    await waitFor(() => {
      const circles = screen.getAllByTestId('timeline-circle');
      // Parent gutter div has aria-hidden
      expect(circles[0].parentElement).toHaveAttribute('aria-hidden', 'true');
    });
  });

  it('renders connecting line between workflow cards', async () => {
    mockFetchSuccess(mockData);
    render(<Home />);
    await waitFor(() => {
      const lines = screen.getAllByTestId('timeline-line');
      // 2 workflows = 1 line between them
      expect(lines).toHaveLength(1);
    });
  });

  it('completed workflow shows checkmark instead of number', async () => {
    const dataWithCompleted = {
      ...mockData,
      activeDocuments: [{ file: 'brief.md', stepsCompleted: ['1', '2', '3'], totalSteps: 3 }],
    };
    mockFetchSuccess(dataWithCompleted);
    render(<Home />);
    await waitFor(() => {
      const circles = screen.getAllByTestId('timeline-circle');
      expect(circles[0]).toHaveTextContent('✓');
      expect(circles[1]).toHaveTextContent('2');
    });
  });

  it('inactive workflow circle has muted styling', async () => {
    mockFetchSuccess(mockData); // activeDocuments: [] — all circles inactive
    render(<Home />);
    await waitFor(() => {
      const circles = screen.getAllByTestId('timeline-circle');
      expect(circles[0].className).toContain('bg-[var(--color-bg-elevated)]');
      expect(circles[0].className).toContain('border');
    });
  });

  it('active workflow circle has phase accent color', async () => {
    const dataWithActive = {
      ...mockData,
      activeDocuments: [{ file: 'brief.md', stepsCompleted: ['1'], totalSteps: 3 }],
    };
    mockFetchSuccess(dataWithActive);
    render(<Home />);
    await waitFor(() => {
      const circles = screen.getAllByTestId('timeline-circle');
      expect(circles[0].style.backgroundColor).toBe('var(--color-analysis)');
    });
  });
});
