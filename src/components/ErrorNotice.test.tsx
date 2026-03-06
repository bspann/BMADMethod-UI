import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import ErrorNotice from '@/components/ErrorNotice';
import type { ParseError } from '@/types/bmad';

const mockErrors: ParseError[] = [
  { file: 'bmad-agents/analyst.md', message: 'Invalid YAML frontmatter' },
  { file: 'bmad-workflows/create-prd.md', message: 'Missing required field: command' },
];

describe('ErrorNotice', () => {
  it('renders with role="alert" and aria-live="assertive"', () => {
    render(<ErrorNotice errors={mockErrors} onDismiss={() => {}} />);
    const alert = screen.getByRole('alert');
    expect(alert).toHaveAttribute('aria-live', 'assertive');
  });

  it('displays heading about parse failures', () => {
    render(<ErrorNotice errors={mockErrors} onDismiss={() => {}} />);
    expect(screen.getByText('Some BMAD files could not be parsed')).toBeInTheDocument();
  });

  it('lists each error with file and message', () => {
    render(<ErrorNotice errors={mockErrors} onDismiss={() => {}} />);
    expect(screen.getByText('bmad-agents/analyst.md')).toBeInTheDocument();
    expect(screen.getByText(/Invalid YAML frontmatter/)).toBeInTheDocument();
    expect(screen.getByText('bmad-workflows/create-prd.md')).toBeInTheDocument();
    expect(screen.getByText(/Missing required field/)).toBeInTheDocument();
  });

  it('shows reinstall instructions', () => {
    render(<ErrorNotice errors={mockErrors} onDismiss={() => {}} />);
    expect(screen.getByText(/Re-run the BMAD installer/)).toBeInTheDocument();
  });

  it('dismiss button calls onDismiss', () => {
    const onDismiss = vi.fn();
    render(<ErrorNotice errors={mockErrors} onDismiss={onDismiss} />);
    fireEvent.click(screen.getByLabelText('Dismiss error notice'));
    expect(onDismiss).toHaveBeenCalledOnce();
  });

  it('dismiss button has accessible label', () => {
    render(<ErrorNotice errors={mockErrors} onDismiss={() => {}} />);
    expect(screen.getByLabelText('Dismiss error notice')).toBeInTheDocument();
  });

  it('uses amber/warning color scheme', () => {
    render(<ErrorNotice errors={mockErrors} onDismiss={() => {}} />);
    const alert = screen.getByRole('alert');
    expect(alert.className).toContain('border-[var(--color-warning)]');
  });

  it('dismiss button meets 44px minimum touch target', () => {
    render(<ErrorNotice errors={mockErrors} onDismiss={() => {}} />);
    const btn = screen.getByLabelText('Dismiss error notice');
    expect(btn.className).toContain('min-w-[44px]');
    expect(btn.className).toContain('min-h-[44px]');
  });

  it('dismiss button has visible focus ring for keyboard navigation', () => {
    render(<ErrorNotice errors={mockErrors} onDismiss={() => {}} />);
    const btn = screen.getByLabelText('Dismiss error notice');
    expect(btn.className).toContain('focus-visible:ring-2');
    expect(btn.className).toContain('focus-visible:ring-[var(--color-warning)]');
  });
});
