'use client';

import { useState, useCallback } from 'react';
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  KeyboardSensor,
  useSensor,
  useSensors,
  type DragStartEvent,
  type DragEndEvent,
} from '@dnd-kit/core';
import type { KanbanData, StoryCard, KanbanColumnId, KanbanColumn as KanbanColumnType } from '@/types/bmad';
import KanbanColumn from '@/components/KanbanColumn';
import KanbanStoryCard from '@/components/KanbanStoryCard';
import KanbanToast from '@/components/KanbanToast';
import DraggableCard from '@/components/DraggableCard';

const COLUMN_COMMANDS: Record<KanbanColumnId, string | null> = {
  backlog: '/bmad-bmm-create-story',
  implement: '/bmad-bmm-dev-story',
  review: '/bmad-bmm-code-review',
  done: null,
};

type KanbanBoardProps = {
  initialData: KanbanData;
};

export default function KanbanBoard({ initialData }: KanbanBoardProps) {
  const [columns, setColumns] = useState(initialData.columns);
  const [activeCard, setActiveCard] = useState<StoryCard | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor),
  );

  const findCard = useCallback((id: string): StoryCard | undefined => {
    for (const col of columns) {
      const card = col.cards.find(c => c.id === id);
      if (card) return card;
    }
    return undefined;
  }, [columns]);

  const handleDragStart = useCallback((event: DragStartEvent) => {
    const card = findCard(event.active.id as string);
    setActiveCard(card ?? null);
  }, [findCard]);

  const handleDragEnd = useCallback(async (event: DragEndEvent) => {
    setActiveCard(null);
    const { active, over } = event;
    if (!over) return;

    const cardId = active.id as string;
    const targetColumnId = over.id as KanbanColumnId;

    const sourceCol = columns.find(c => c.cards.some(card => card.id === cardId));
    if (!sourceCol || sourceCol.id === targetColumnId) return;

    const card = sourceCol.cards.find(c => c.id === cardId)!;

    setColumns(prev =>
      prev.map(col => {
        if (col.id === sourceCol.id) {
          return { ...col, cards: col.cards.filter(c => c.id !== cardId) };
        }
        if (col.id === targetColumnId) {
          return { ...col, cards: [...col.cards, { ...card, columnId: targetColumnId }] };
        }
        return col;
      }),
    );

    const command = COLUMN_COMMANDS[targetColumnId];
    if (command) {
      const fullCommand = `${command} --story ${card.storyId}`;
      try {
        await navigator.clipboard.writeText(fullCommand);
        setToast(`Copied: ${fullCommand}`);
      } catch {
        setToast(`Command: ${fullCommand}`);
      }
    } else {
      setToast(`Story ${card.storyId} marked as done`);
    }
  }, [columns]);

  const announcements = {
    onDragStart({ active }: DragStartEvent) {
      const card = findCard(active.id as string);
      return card ? `Picked up story ${card.storyId}` : '';
    },
    onDragOver({ active, over }: { active: { id: string | number }; over: { id: string | number } | null }) {
      if (!over) return '';
      const card = findCard(active.id as string);
      return card ? `Story ${card.storyId} over ${over.id} column` : '';
    },
    onDragEnd({ active, over }: { active: { id: string | number }; over: { id: string | number } | null }) {
      const card = findCard(active.id as string);
      if (!card || !over) return card ? `Story ${card.storyId} dropped` : '';
      return `Story ${card.storyId} dropped in ${over.id} column`;
    },
    onDragCancel({ active }: { active: { id: string | number } }) {
      const card = findCard(active.id as string);
      return card ? `Cancelled dragging story ${card.storyId}` : '';
    },
  };

  return (
    <>
      <DndContext
        sensors={sensors}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
        accessibility={{ announcements }}
      >
        <div className="flex gap-4 overflow-x-auto pb-4">
          {columns.map(col => (
            <KanbanColumn key={col.id} column={col}>
              {col.cards.map(card => (
                <DraggableCard key={card.id} card={card} />
              ))}
            </KanbanColumn>
          ))}
        </div>
        <DragOverlay>
          {activeCard && <KanbanStoryCard card={activeCard} isDragging />}
        </DragOverlay>
      </DndContext>
      <KanbanToast message={toast} onDismiss={() => setToast(null)} />
    </>
  );
}
