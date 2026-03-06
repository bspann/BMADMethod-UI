import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import KanbanColumn from '@/components/KanbanColumn';
import type { KanbanColumn as KanbanColumnType } from '@/types/bmad';

vi.mock('@dnd-kit/core', () => ({
  useDroppable: () => ({ setNodeRef: vi.fn(), isOver: false }),
}));

const column: KanbanColumnType = {
  id: 'implement',
  label: 'Implement',
  command: '/bmad-bmm-dev-story',
  cards: [
    { id: 'story-1.1', storyId: '1.1', title: 'Project Setup', epicNumber: 1, epicName: 'Foundation', status: 'in-progress', columnId: 'implement', tasks: [] },
  ],
};

describe('KanbanColumn', () => {
  it('renders column label and card count', () => {
    render(<KanbanColumn column={column}><div>child</div></KanbanColumn>);
    expect(screen.getByText('Implement')).toBeInTheDocument();
    expect(screen.getByText('1')).toBeInTheDocument();
  });

  it('renders command badge', () => {
    render(<KanbanColumn column={column}><div>child</div></KanbanColumn>);
    expect(screen.getByText('/bmad-bmm-dev-story')).toBeInTheDocument();
  });

  it('renders children', () => {
    render(<KanbanColumn column={column}><div data-testid="child">hello</div></KanbanColumn>);
    expect(screen.getByTestId('child')).toBeInTheDocument();
  });

  it('has aria-label', () => {
    render(<KanbanColumn column={column} />);
    expect(screen.getByLabelText('Implement column')).toBeInTheDocument();
  });
});
