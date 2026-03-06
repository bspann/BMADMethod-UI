'use client';

import { Fragment, useCallback, useRef } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import type { PhaseData, ActiveDocument } from '@/types/bmad';

type PhaseTabsProps = {
  phases: PhaseData[];
  selectedPhase: string;
  onSelectPhase: (phaseId: string) => void;
  activeDocuments: ActiveDocument[];
  panelId?: string;
};

export function getTabId(phaseId: string): string {
  return `phase-tab-${phaseId}`;
}

export function getPanelId(phaseId: string): string {
  return `phase-panel-${phaseId}`;
}

function hasActiveWorkflows(phase: PhaseData, activeDocuments: ActiveDocument[]): boolean {
  return phase.workflows.some(w =>
    activeDocuments.some(d => d.file === w.outputDoc)
  );
}

function isPhaseCompleted(phase: PhaseData, activeDocuments: ActiveDocument[]): boolean {
  if (phase.workflows.length === 0) return false;
  return phase.workflows.every(w => {
    const doc = activeDocuments.find(d => d.file === w.outputDoc);
    return doc && doc.stepsCompleted.length >= doc.totalSteps && doc.totalSteps > 0;
  });
}

export default function PhaseTabs({
  phases,
  selectedPhase,
  onSelectPhase,
  activeDocuments,
  panelId,
}: PhaseTabsProps) {
  const shouldReduceMotion = useReducedMotion();
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const focusTab = useCallback((index: number) => {
    tabRefs.current[index]?.focus();
  }, []);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
      const count = phases.length;
      let nextIndex: number | null = null;

      switch (e.key) {
        case 'ArrowRight':
          nextIndex = (index + 1) % count;
          break;
        case 'ArrowLeft':
          nextIndex = (index - 1 + count) % count;
          break;
        case 'Home':
          nextIndex = 0;
          break;
        case 'End':
          nextIndex = count - 1;
          break;
        case 'Enter':
        case ' ':
          e.preventDefault();
          onSelectPhase(phases[index].id);
          return;
        default:
          return;
      }

      e.preventDefault();
      focusTab(nextIndex);
    },
    [phases, onSelectPhase, focusTab]
  );

  return (
    <div
      role="tablist"
      aria-label="BMAD Phases"
      className="flex items-center border-b border-[var(--color-border)] overflow-x-auto"
    >
      {phases.map((phase, index) => {
        const isSelected = phase.id === selectedPhase;
        const isActive = hasActiveWorkflows(phase, activeDocuments);
        const tabId = getTabId(phase.id);
        const controlsId = panelId ?? getPanelId(phase.id);

        return (
          <Fragment key={phase.id}>
            {index > 0 && (
              <div
                className={`flex-1 min-w-2 mx-1 border-t ${
                  isPhaseCompleted(phases[index - 1], activeDocuments)
                    ? 'border-solid border-[var(--color-border)]'
                    : 'border-dashed border-[var(--color-inactive)]'
                }`}
                aria-hidden="true"
                data-testid="stepper-line"
              />
            )}
            <button
              id={tabId}
              ref={(el) => { tabRefs.current[index] = el; }}
              role="tab"
              aria-selected={isSelected}
              aria-controls={controlsId}
              tabIndex={isSelected ? 0 : -1}
              onClick={() => onSelectPhase(phase.id)}
              onKeyDown={(e) => handleKeyDown(e, index)}
              style={{ '--phase-color': `var(--color-${phase.id})` } as React.CSSProperties}
              className={`
                relative flex items-center gap-2 px-4 py-3 min-h-[44px] text-xs sm:text-sm transition-colors flex-shrink-0
                focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--phase-color)]
                ${isSelected
                  ? 'font-bold text-[var(--color-text-primary)]'
                  : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
                }
              `}
            >
              {/* Accent color dot indicator */}
              <span
                className="inline-block h-2 w-2 rounded-full"
                style={{ backgroundColor: `var(--color-${phase.id})` }}
                aria-hidden="true"
                data-testid="phase-dot"
              />

              {phase.name}

              {/* Active workflow indicator (visual only) */}
              {isActive && (
                <span
                  className="inline-block h-1.5 w-1.5 rounded-full opacity-70"
                  style={{ backgroundColor: `var(--color-${phase.id})` }}
                  aria-hidden="true"
                  data-testid={`active-indicator-${phase.id}`}
                />
              )}

              {/* Selected tab bottom border */}
              {isSelected && (
                <motion.div
                  className="absolute bottom-0 left-0 right-0 h-0.5"
                  style={{ backgroundColor: `var(--color-${phase.id})` }}
                  layoutId="phase-tab-underline"
                  initial={shouldReduceMotion ? false : undefined}
                  transition={{ duration: shouldReduceMotion ? 0 : 0.2, ease: 'easeOut' }}
                  data-testid="tab-underline"
                />
              )}
            </button>
          </Fragment>
        );
      })}
    </div>
  );
}
