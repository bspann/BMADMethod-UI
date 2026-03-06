import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import StepProgressBar from '@/components/StepProgressBar';

// Mock framer-motion to render plain divs, applying animate.width to style
vi.mock('framer-motion', () => ({
  motion: {
    div: ({ children, initial, animate, transition, ...props }: React.PropsWithChildren<Record<string, unknown>>) => {
      const animateObj = animate as Record<string, string> | undefined;
      const mergedStyle = { ...(props.style as Record<string, string> | undefined) };
      if (animateObj?.width) mergedStyle.width = animateObj.width;
      return <div {...props} style={mergedStyle}>{children}</div>;
    },
  },
  useReducedMotion: vi.fn(() => false),
}));

describe('StepProgressBar', () => {
  it('renders "Step X of Y" text', () => {
    render(<StepProgressBar stepsCompleted={3} totalSteps={7} phaseId="analysis" />);
    expect(screen.getByText('Step 3 of 7')).toBeInTheDocument();
  });

  it('has role="progressbar" with correct ARIA attributes', () => {
    render(<StepProgressBar stepsCompleted={2} totalSteps={5} phaseId="planning" />);
    const bar = screen.getByRole('progressbar');
    expect(bar).toHaveAttribute('aria-valuenow', '2');
    expect(bar).toHaveAttribute('aria-valuemin', '0');
    expect(bar).toHaveAttribute('aria-valuemax', '5');
  });

  it('calculates correct fill width percentage', () => {
    render(<StepProgressBar stepsCompleted={3} totalSteps={6} phaseId="solutioning" />);
    const bar = screen.getByRole('progressbar');
    const fill = bar.firstElementChild as HTMLElement;
    expect(fill.style.width).toBe('50%');
  });

  it('uses phase accent color for fill bar', () => {
    render(<StepProgressBar stepsCompleted={1} totalSteps={4} phaseId="implementation" />);
    const bar = screen.getByRole('progressbar');
    const fill = bar.firstElementChild as HTMLElement;
    expect(fill.style.backgroundColor).toBe('var(--color-implementation)');
  });

  it('handles 0 totalSteps without error', () => {
    render(<StepProgressBar stepsCompleted={0} totalSteps={0} phaseId="analysis" />);
    const bar = screen.getByRole('progressbar');
    const fill = bar.firstElementChild as HTMLElement;
    expect(fill.style.width).toBe('0%');
  });

  it('handles 100% completion', () => {
    render(<StepProgressBar stepsCompleted={5} totalSteps={5} phaseId="planning" />);
    const bar = screen.getByRole('progressbar');
    const fill = bar.firstElementChild as HTMLElement;
    expect(fill.style.width).toBe('100%');
  });

  it('renders track with inactive background color class', () => {
    render(<StepProgressBar stepsCompleted={1} totalSteps={3} phaseId="analysis" />);
    const bar = screen.getByRole('progressbar');
    expect(bar.className).toContain('bg-[var(--color-inactive)]');
  });

  it('clamps fill width to 100% when stepsCompleted exceeds totalSteps', () => {
    render(<StepProgressBar stepsCompleted={7} totalSteps={5} phaseId="analysis" />);
    const bar = screen.getByRole('progressbar');
    const fill = bar.firstElementChild as HTMLElement;
    expect(fill.style.width).toBe('100%');
  });

  it('has aria-label describing step position', () => {
    render(<StepProgressBar stepsCompleted={3} totalSteps={7} phaseId="analysis" />);
    const bar = screen.getByRole('progressbar');
    expect(bar).toHaveAttribute('aria-label', 'Step 3 of 7');
  });

  it('respects prefers-reduced-motion by rendering at target width instantly', async () => {
    const { useReducedMotion } = await import('framer-motion');
    vi.mocked(useReducedMotion).mockReturnValueOnce(true);
    render(<StepProgressBar stepsCompleted={3} totalSteps={6} phaseId="solutioning" />);
    const bar = screen.getByRole('progressbar');
    const fill = bar.firstElementChild as HTMLElement;
    expect(fill.style.width).toBe('50%');
  });
});
