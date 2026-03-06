'use client';

import { useDraggable } from '@dnd-kit/core';
import type { StoryCard } from '@/types/bmad';
import KanbanStoryCard from '@/components/KanbanStoryCard';

type DraggableCardProps = {
  card: StoryCard;
};

export default function DraggableCard({ card }: DraggableCardProps) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: card.id,
  });

  return (
    <div ref={setNodeRef} style={isDragging ? { opacity: 0.4 } : undefined}>
      <KanbanStoryCard
        card={card}
        isDragging={isDragging}
        dragHandleProps={attributes}
        dragListeners={listeners}
      />
    </div>
  );
}
