import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import KanbanBoard from '@/components/KanbanBoard';
import type { KanbanData } from '@/types/bmad';

// Mock dnd-kit
vi.mock('@dnd-kit/core', () => ({
  DndContext: ({ children }: React.PropsWithChildren) => <>{children}</>,
  DragOverlay: ({ children }: React.PropsWithChildren) => <>{children}</>,
  PointerSensor: class {},
  KeyboardSensor: class {},
  useSensor: () => ({}),
  useSensors: () => [],
  useDroppable: () => ({ setNodeRef: vi.fn(), isOver: false }),
  useDraggable: () => ({ attributes: {}, listeners: {}, setNodeRef: vi.fn(), isDragging: false }),
}));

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

const kanbanData: KanbanData = {
  columns: [
    { id: 'backlog', label: 'Backlog', command: '/bmad-bmm-create-story', cards: [
      { id: 'story-2.1', storyId: '2.1', title: 'API Layer', epicNumber: 2, epicName: 'Core', status: 'backlog', columnId: 'backlog', tasks: [] },
    ]},
    { id: 'implement', label: 'Implement', command: '/bmad-bmm-dev-story', cards: [
      { id: 'story-1.1', storyId: '1.1', title: 'Project Setup', epicNumber: 1, epicName: 'Foundation', status: 'in-progress', columnId: 'implement', tasks: [] },
    ]},
    { id: 'review', label: 'Review', command: '/bmad-bmm-code-review', cards: [] },
    { id: 'done', label: 'Done', command: null, cards: [] },
  ],
};

describe('KanbanBoard', () => {
  it('renders all 4 columns', () => {
    render(<KanbanBoard initialData={kanbanData} />);
    expect(screen.getByLabelText('Backlog column')).toBeInTheDocument();
    expect(screen.getByLabelText('Implement column')).toBeInTheDocument();
    expect(screen.getByLabelText('Review column')).toBeInTheDocument();
    expect(screen.getByLabelText('Done column')).toBeInTheDocument();
  });

  it('renders story cards in correct columns', () => {
    render(<KanbanBoard initialData={kanbanData} />);
    expect(screen.getByText('1.1')).toBeInTheDocument();
    expect(screen.getByText('2.1')).toBeInTheDocument();
    expect(screen.getByText('Project Setup')).toBeInTheDocument();
    expect(screen.getByText('API Layer')).toBeInTheDocument();
  });
});
