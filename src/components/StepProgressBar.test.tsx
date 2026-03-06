import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import StepProgressBar from '@/components/StepProgressBar';
import { useReducedMotion } from 'framer-motion';

vi.mock('framer-motion', () => ({
  motion: {
    div: ({ children, ...props }: React.PropsWithChildren<Record<string, unknown>>) => {
      const { initial, animate, exit, transition, ...domProps } = props;
      return <div {...domProps}>{children}</div>;
    },
  },
  useReducedMotion: vi.fn(() => false),
}));

describe('StepProgressBar', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders correct number of step circles based on totalSteps', () => {
    render(
      <StepProgressBar stepsCompleted={2} totalSteps={5} phaseId="phase-1" />
    );
    const items = screen.getAllByRole('listitem');
    expect(items).toHaveLength(5);
  });

  it('completed steps show checkmark SVG and no number text', () => {
    const { container } = render(
      <StepProgressBar
        stepsCompleted={2}
        totalSteps={4}
        phaseId="phase-1"
        completedSteps={['1', '2']}
      />
    );
    // Steps 1 and 2 are completed — they should contain an svg, not the number text
    const step1 = screen.getByRole('listitem', { name: 'Step 1 — completed' });
    const step2 = screen.getByRole('listitem', { name: 'Step 2 — completed' });
    expect(step1.querySelector('svg')).not.toBeNull();
    expect(step2.querySelector('svg')).not.toBeNull();
    // The number text should not be present inside those items
    expect(step1.textContent).toBe('');
    expect(step2.textContent).toBe('');
  });

  it('incomplete steps show their number as text', () => {
    render(
      <StepProgressBar
        stepsCompleted={1}
        totalSteps={3}
        phaseId="phase-1"
        completedSteps={['1']}
      />
    );
    const step2 = screen.getByRole('listitem', { name: 'Step 2' });
    const step3 = screen.getByRole('listitem', { name: 'Step 3' });
    expect(step2.textContent).toBe('2');
    expect(step3.textContent).toBe('3');
    expect(step2.querySelector('svg')).toBeNull();
    expect(step3.querySelector('svg')).toBeNull();
  });

  it('step circles have correct aria-labels with "completed" suffix for done steps', () => {
    render(
      <StepProgressBar
        stepsCompleted={2}
        totalSteps={3}
        phaseId="phase-1"
        completedSteps={['1', '2']}
      />
    );
    expect(screen.getByRole('listitem', { name: 'Step 1 — completed' })).toBeInTheDocument();
    expect(screen.getByRole('listitem', { name: 'Step 2 — completed' })).toBeInTheDocument();
    expect(screen.getByRole('listitem', { name: 'Step 3' })).toBeInTheDocument();
  });

  it('progress bar renders with correct aria attributes', () => {
    render(
      <StepProgressBar stepsCompleted={3} totalSteps={5} phaseId="phase-2" />
    );
    const bar = screen.getByRole('progressbar');
    expect(bar).toBeInTheDocument();
    expect(bar).toHaveAttribute('aria-valuenow', '3');
    expect(bar).toHaveAttribute('aria-valuemin', '0');
    expect(bar).toHaveAttribute('aria-valuemax', '5');
    expect(bar).toHaveAttribute('aria-label', 'Step 3 of 5');
  });

  it('empty completedSteps array shows all numbers and no checkmarks', () => {
    const { container } = render(
      <StepProgressBar
        stepsCompleted={0}
        totalSteps={3}
        phaseId="phase-1"
        completedSteps={[]}
      />
    );
    const items = screen.getAllByRole('listitem');
    expect(items).toHaveLength(3);
    items.forEach((item, i) => {
      expect(item.textContent).toBe(String(i + 1));
      expect(item.querySelector('svg')).toBeNull();
    });
  });

  it('all steps completed shows all checkmarks and no number text', () => {
    render(
      <StepProgressBar
        stepsCompleted={3}
        totalSteps={3}
        phaseId="phase-1"
        completedSteps={['1', '2', '3']}
      />
    );
    const items = screen.getAllByRole('listitem');
    expect(items).toHaveLength(3);
    items.forEach((item) => {
      expect(item.querySelector('svg')).not.toBeNull();
      expect(item.textContent).toBe('');
    });
  });

  it('renders "Step X of Y" text label correctly', () => {
    render(
      <StepProgressBar stepsCompleted={2} totalSteps={6} phaseId="phase-1" />
    );
    expect(screen.getByText('Step 2 of 6')).toBeInTheDocument();
  });

  it('respects useReducedMotion hook', () => {
    vi.mocked(useReducedMotion).mockReturnValueOnce(true);
    render(
      <StepProgressBar stepsCompleted={1} totalSteps={3} phaseId="phase-1" />
    );
    // Component still renders correctly under reduced motion
    expect(screen.getAllByRole('listitem')).toHaveLength(3);
    expect(screen.getByRole('progressbar')).toBeInTheDocument();
  });
});
