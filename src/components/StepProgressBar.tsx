'use client';

import { motion, useReducedMotion } from 'framer-motion';
import type { PhaseData } from '@/types/bmad';

type StepProgressBarProps = {
  stepsCompleted: number;
  totalSteps: number;
  phaseId: PhaseData['id'];
  completedSteps?: string[];
};

export default function StepProgressBar({ stepsCompleted, totalSteps, phaseId, completedSteps = [] }: StepProgressBarProps) {
  const shouldReduceMotion = useReducedMotion();
  const percentage = totalSteps > 0 ? Math.min((stepsCompleted / totalSteps) * 100, 100) : 0;
  const completedSet = new Set(completedSteps);

  return (
    <div>
      <span className="text-xs text-[var(--color-text-secondary)]">
        Step {stepsCompleted} of {totalSteps}
      </span>

      {/* Step indicators */}
      <div className="mt-2 flex flex-wrap gap-1.5" role="list" aria-label="Step completion status">
        {Array.from({ length: totalSteps }, (_, i) => {
          const stepNum = String(i + 1);
          const done = completedSet.has(stepNum);
          return (
            <motion.div
              key={stepNum}
              role="listitem"
              aria-label={`Step ${stepNum}${done ? ' — completed' : ''}`}
              className={`flex items-center justify-center w-7 h-7 rounded-full text-xs font-medium border ${
                done
                  ? 'bg-[var(--color-success)] border-[var(--color-success)] text-white'
                  : 'border-[var(--color-border)] text-[var(--color-text-secondary)] bg-[var(--color-bg-surface)]'
              }`}
              initial={shouldReduceMotion ? false : { scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: shouldReduceMotion ? 0 : i * 0.02, duration: 0.15 }}
            >
              {done ? (
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              ) : (
                stepNum
              )}
            </motion.div>
          );
        })}
      </div>

      {/* Progress bar */}
      <div
        className="mt-2 h-1.5 w-full rounded-full bg-[var(--color-inactive)]"
        role="progressbar"
        aria-label={`Step ${stepsCompleted} of ${totalSteps}`}
        aria-valuenow={stepsCompleted}
        aria-valuemin={0}
        aria-valuemax={totalSteps}
      >
        <motion.div
          className="h-full rounded-full"
          style={{ backgroundColor: `var(--color-${phaseId})` }}
          initial={shouldReduceMotion ? false : { width: '0%' }}
          animate={{ width: `${percentage}%` }}
          transition={{ duration: shouldReduceMotion ? 0 : 0.4, ease: 'easeOut' }}
        />
      </div>
    </div>
  );
}
