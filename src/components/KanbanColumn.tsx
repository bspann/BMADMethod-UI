'use client';

import type { ReactNode } from 'react';
import { useDroppable } from '@dnd-kit/core';
import type { KanbanColumn as KanbanColumnType } from '@/types/bmad';

type KanbanColumnProps = {
  column: KanbanColumnType;
  children?: ReactNode;
};

export default function KanbanColumn({ column, children }: KanbanColumnProps) {
  const { setNodeRef, isOver } = useDroppable({ id: column.id });

  return (
    <div
      ref={setNodeRef}
      aria-label={`${column.label} column`}
      className={`flex flex-col w-72 flex-shrink-0 rounded-lg bg-[var(--color-bg-surface)] border border-[var(--color-border)] ${
        isOver ? 'ring-1 ring-[var(--color-implementation)]' : ''
      }`}
    >
      <div className="flex items-center justify-between px-3 py-2 border-b border-[var(--color-border)]">
        <div className="flex items-center gap-2">
          <h3 className="text-sm font-semibold text-[var(--color-text-primary)]">{column.label}</h3>
          <span className="text-xs text-[var(--color-text-secondary)]">{column.cards.length}</span>
        </div>
        {column.command && (
          <span className="text-xs font-mono text-[var(--color-text-secondary)] bg-[var(--color-bg-elevated)] px-1.5 py-0.5 rounded">
            {column.command}
          </span>
        )}
      </div>
      <div className="flex flex-col gap-2 p-2 min-h-[120px]">
        {children}
      </div>
    </div>
  );
}
