'use client';

import { useState } from 'react';
import type { StoryCard } from '@/types/bmad';

const EPIC_COLORS = [
  'var(--color-analysis)',
  'var(--color-planning)',
  'var(--color-solutioning)',
  'var(--color-implementation)',
  'var(--color-success)',
];

type KanbanStoryCardProps = {
  card: StoryCard;
  isDragging?: boolean;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  dragHandleProps?: Record<string, any>;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  dragListeners?: Record<string, any>;
};

export default function KanbanStoryCard({
  card,
  isDragging = false,
  dragHandleProps,
  dragListeners,
}: KanbanStoryCardProps) {
  const [expanded, setExpanded] = useState(false);
  const borderColor = EPIC_COLORS[card.epicNumber % EPIC_COLORS.length];
  const hasTasks = card.tasks.length > 0;
  const doneCount = card.tasks.filter(t => t.done).length;

  return (
    <div
      className={`rounded-lg bg-[var(--color-bg-elevated)] border border-[var(--color-border)] p-3 ${
        isDragging ? 'opacity-40' : 'cursor-grab'
      }`}
      style={{ borderLeftWidth: 3, borderLeftColor: borderColor }}
      {...dragHandleProps}
      {...dragListeners}
    >
      <div className="flex items-center gap-2 mb-1">
        <span className="font-mono text-xs px-1.5 py-0.5 rounded bg-[var(--color-bg-surface)] text-[var(--color-text-secondary)]">
          {card.storyId}
        </span>
        <span className="text-xs text-[var(--color-text-secondary)] capitalize">
          {card.status.replace('-', ' ')}
        </span>
      </div>
      <p className="text-sm font-medium text-[var(--color-text-primary)] line-clamp-2">
        {card.title}
      </p>
      <div className="flex items-center justify-between mt-1">
        <p className="text-xs text-[var(--color-text-secondary)]">
          {card.epicName}
        </p>
        {hasTasks && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setExpanded(!expanded);
            }}
            onPointerDown={(e) => e.stopPropagation()}
            className="text-xs text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition-colors"
            aria-expanded={expanded}
            aria-label={`${expanded ? 'Hide' : 'Show'} tasks for story ${card.storyId}`}
          >
            {doneCount}/{card.tasks.length} tasks {expanded ? '▾' : '▸'}
          </button>
        )}
      </div>

      {expanded && hasTasks && (
        <ul className="mt-2 pt-2 border-t border-[var(--color-border)] space-y-0.5" data-testid="task-list">
          {card.tasks.map((task, i) => (
            <li
              key={i}
              className="flex items-start gap-1.5 text-xs"
              style={{ paddingLeft: task.indent * 12 }}
            >
              <span
                className={`flex-shrink-0 mt-0.5 ${
                  task.done ? 'text-[var(--color-success)]' : 'text-[var(--color-text-disabled)]'
                }`}
                aria-hidden="true"
              >
                {task.done ? '✓' : '○'}
              </span>
              <span
                className={
                  task.done
                    ? 'text-[var(--color-text-secondary)] line-through'
                    : 'text-[var(--color-text-primary)]'
                }
              >
                {task.label}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
