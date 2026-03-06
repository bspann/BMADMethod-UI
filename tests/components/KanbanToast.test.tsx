import { describe, it, expect, vi } from 'vitest';
import { render, screen, act } from '@testing-library/react';
import KanbanToast from '@/components/KanbanToast';

vi.mock('framer-motion', () => ({
  motion: {
    div: ({ children, ...props }: React.PropsWithChildren<Record<string, unknown>>) => {
      const safe = { ...props };
      for (const k of ['initial', 'animate', 'exit', 'transition']) delete safe[k];
      return <div {...(safe as React.HTMLAttributes<HTMLDivElement>)}>{children}</div>;
    },
  },
  AnimatePresence: ({ children }: React.PropsWithChildren) => <>{children}</>,
  useReducedMotion: vi.fn(() => false),
}));

describe('KanbanToast', () => {
  it('renders message with role="status"', () => {
    render(<KanbanToast message="Copied: /bmad-bmm-dev-story --story 1.2" onDismiss={() => {}} />);
    const el = screen.getByRole('status');
    expect(el).toHaveTextContent('Copied: /bmad-bmm-dev-story --story 1.2');
  });

  it('renders nothing when message is null', () => {
    const { container } = render(<KanbanToast message={null} onDismiss={() => {}} />);
    expect(container.textContent).toBe('');
  });

  it('auto-dismisses after 3 seconds', () => {
    vi.useFakeTimers();
    const onDismiss = vi.fn();
    render(<KanbanToast message="test" onDismiss={onDismiss} />);
    expect(onDismiss).not.toHaveBeenCalled();
    act(() => { vi.advanceTimersByTime(3000); });
    expect(onDismiss).toHaveBeenCalledOnce();
    vi.useRealTimers();
  });
});
