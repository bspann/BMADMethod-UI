import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import DocumentSections from '@/components/DocumentSections';
import type { DocumentSection } from '@/types/bmad';
import { useReducedMotion } from 'framer-motion';

vi.mock('framer-motion', () => ({
  motion: {
    div: ({ children, ...props }: React.PropsWithChildren<Record<string, unknown>>) => {
      const { initial, animate, exit, transition, ...domProps } = props;
      return <div {...domProps}>{children}</div>;
    },
  },
  AnimatePresence: ({ children }: React.PropsWithChildren) => <>{children}</>,
  useReducedMotion: vi.fn(() => false),
}));

const mockSections: DocumentSection[] = [
  { heading: 'Introduction', level: 2, summary: 'This is the intro.', content: 'Full intro content here with more details.' },
  { heading: 'Details', level: 2, summary: 'Detail summary.', content: 'Full detail content.' },
  { heading: 'Sub Section', level: 3, summary: 'Sub summary.', content: 'Sub content here.' },
];

describe('DocumentSections', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders correct number of section rows', () => {
    render(<DocumentSections sections={mockSections} />);
    const buttons = screen.getAllByRole('button');
    expect(buttons).toHaveLength(3);
  });

  it('shows summary text when collapsed', () => {
    render(<DocumentSections sections={mockSections} />);
    expect(screen.getByText('This is the intro.')).toBeInTheDocument();
    expect(screen.getByText('Detail summary.')).toBeInTheDocument();
  });

  it('expands section on click showing content', () => {
    render(<DocumentSections sections={mockSections} />);
    fireEvent.click(screen.getByText('Introduction'));
    expect(screen.getByText('Full intro content here with more details.')).toBeInTheDocument();
  });

  it('collapses section on second click', () => {
    render(<DocumentSections sections={mockSections} />);
    const btn = screen.getByText('Introduction');
    fireEvent.click(btn);
    expect(screen.getByText('Full intro content here with more details.')).toBeInTheDocument();
    fireEvent.click(btn);
    // Summary should reappear
    expect(screen.getByText('This is the intro.')).toBeInTheDocument();
  });

  it('allows multiple sections open simultaneously', () => {
    render(<DocumentSections sections={mockSections} />);
    fireEvent.click(screen.getByText('Introduction'));
    fireEvent.click(screen.getByText('Details'));
    expect(screen.getByText('Full intro content here with more details.')).toBeInTheDocument();
    expect(screen.getByText('Full detail content.')).toBeInTheDocument();
  });

  it('toggles aria-expanded correctly', () => {
    render(<DocumentSections sections={mockSections} />);
    const btn = screen.getByText('Introduction').closest('button')!;
    expect(btn).toHaveAttribute('aria-expanded', 'false');
    fireEvent.click(btn);
    expect(btn).toHaveAttribute('aria-expanded', 'true');
  });

  it('has role="region" with aria-labelledby on content', () => {
    render(<DocumentSections sections={mockSections} />);
    fireEvent.click(screen.getByText('Introduction'));
    const region = screen.getByRole('region');
    expect(region).toHaveAttribute('aria-labelledby', 'doc-section-heading-0');
  });

  it('respects useReducedMotion', () => {
    vi.mocked(useReducedMotion).mockReturnValueOnce(true);
    render(<DocumentSections sections={mockSections} />);
    // Component should still render and function
    expect(screen.getAllByRole('button')).toHaveLength(3);
  });

  it('renders nothing for empty sections', () => {
    const { container } = render(<DocumentSections sections={[]} />);
    expect(container.innerHTML).toBe('');
  });
});
