import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import KanbanStoryCard from '@/components/KanbanStoryCard';
import type { StoryCard } from '@/types/bmad';

const card: StoryCard = {
  id: 'story-1.2',
  storyId: '1.2',
  title: 'Shared Types and Interfaces',
  epicNumber: 1,
  epicName: 'Foundation',
  status: 'in-progress',
  columnId: 'implement',
  tasks: [
    { label: 'Create types file', done: true, indent: 0 },
    { label: 'Define ParseError', done: true, indent: 1 },
    { label: 'Create pathUtils', done: false, indent: 0 },
  ],
};

const cardNoTasks: StoryCard = {
  ...card,
  tasks: [],
};

describe('KanbanStoryCard', () => {
  it('renders story ID, title, epic name, and status', () => {
    render(<KanbanStoryCard card={card} />);
    expect(screen.getByText('1.2')).toBeInTheDocument();
    expect(screen.getByText('Shared Types and Interfaces')).toBeInTheDocument();
    expect(screen.getByText('Foundation')).toBeInTheDocument();
    expect(screen.getByText('in progress')).toBeInTheDocument();
  });

  it('reduces opacity when isDragging', () => {
    const { container } = render(<KanbanStoryCard card={card} isDragging />);
    const el = container.firstElementChild as HTMLElement;
    expect(el.className).toContain('opacity-40');
  });

  it('has cursor-grab when not dragging', () => {
    const { container } = render(<KanbanStoryCard card={card} />);
    const el = container.firstElementChild as HTMLElement;
    expect(el.className).toContain('cursor-grab');
  });

  it('shows task count button when tasks exist', () => {
    render(<KanbanStoryCard card={card} />);
    expect(screen.getByText('2/3 tasks ▸')).toBeInTheDocument();
  });

  it('does not show task button when no tasks', () => {
    render(<KanbanStoryCard card={cardNoTasks} />);
    expect(screen.queryByRole('button', { name: /tasks/i })).not.toBeInTheDocument();
  });

  it('expands to show task list on click', () => {
    render(<KanbanStoryCard card={card} />);
    expect(screen.queryByTestId('task-list')).not.toBeInTheDocument();

    fireEvent.click(screen.getByText('2/3 tasks ▸'));
    expect(screen.getByTestId('task-list')).toBeInTheDocument();
    expect(screen.getByText('Create types file')).toBeInTheDocument();
    expect(screen.getByText('Define ParseError')).toBeInTheDocument();
    expect(screen.getByText('Create pathUtils')).toBeInTheDocument();
  });

  it('collapses task list on second click', () => {
    render(<KanbanStoryCard card={card} />);
    const btn = screen.getByText('2/3 tasks ▸');
    fireEvent.click(btn);
    expect(screen.getByTestId('task-list')).toBeInTheDocument();

    fireEvent.click(screen.getByText('2/3 tasks ▾'));
    expect(screen.queryByTestId('task-list')).not.toBeInTheDocument();
  });

  it('shows done tasks with strikethrough and checkmark', () => {
    render(<KanbanStoryCard card={card} />);
    fireEvent.click(screen.getByText('2/3 tasks ▸'));

    const doneTask = screen.getByText('Create types file');
    expect(doneTask.className).toContain('line-through');
  });
});
