'use client';

import { useState, useCallback } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import type { WorkflowData, PhaseData, ActiveDocument } from '@/types/bmad';
import CommandBadge from './CommandBadge';
import OptionalBadge from './OptionalBadge';
import StepProgressBar from './StepProgressBar';
import DocumentSections from './DocumentSections';

type CardState = 'inactive' | 'active' | 'completed';

function DocumentIcon() {
  return (
    <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14 2 14 8 20 8" />
      <line x1="16" y1="13" x2="8" y2="13" />
      <line x1="16" y1="17" x2="8" y2="17" />
    </svg>
  );
}

type WorkflowCardProps = {
  workflow: WorkflowData;
  phaseId: PhaseData['id'];
  index: number;
  activeDocuments?: ActiveDocument[];
};

export default function WorkflowCard({ workflow, phaseId, index, activeDocuments = [] }: WorkflowCardProps) {
  const shouldReduceMotion = useReducedMotion();
  const [copied, setCopied] = useState(false);

  const copyCommand = useCallback(() => {
    navigator.clipboard.writeText(workflow.command).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }, [workflow.command]);
  const activeDoc = activeDocuments.find(d => d.file === workflow.outputDoc) ?? null;
  const hasOutputContent = workflow.documentSections && workflow.documentSections.length > 0;
  const state: CardState = activeDoc
    ? (activeDoc.stepsCompleted.length >= activeDoc.totalSteps && activeDoc.totalSteps > 0 ? 'completed' : 'active')
    : hasOutputContent
      ? 'completed'
      : 'inactive';

  const isQuickFlow = workflow.id.includes('quick-flow') || workflow.name.toLowerCase().includes('quick flow');

  if (state === 'inactive') {
    return (
      <motion.div
        role="article"
        aria-label={`${workflow.name} workflow — inactive`}
        className="relative rounded-lg border border-dashed border-[var(--color-border)] py-6 px-4 md:py-8 md:px-6 text-center"
        initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: shouldReduceMotion ? 0 : index * 0.03, duration: 0.2 }}
      >
        {/* Badges (Quick Flow / Optional) */}
        {(isQuickFlow || workflow.isOptional) && (
          <div className="absolute top-3 right-3 flex flex-col items-end gap-1">
            {isQuickFlow && (
              <span className="text-xs px-2 py-0.5 rounded-full bg-[var(--color-bg-elevated)] border border-[var(--color-text-secondary)] text-[var(--color-text-secondary)]">
                ⚡ Quick Flow
              </span>
            )}
            {workflow.isOptional && <OptionalBadge />}
          </div>
        )}

        {/* Icon */}
        <div className="mx-auto mb-3 w-10 h-10 flex items-center justify-center text-[var(--color-text-disabled)]">
          <DocumentIcon />
        </div>

        {/* Headline */}
        <h3 className="text-base md:text-lg font-semibold text-[var(--color-text-secondary)]">
          {workflow.name}
        </h3>

        {/* Subtitle - agent name */}
        <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
          {workflow.agent}
        </p>

        {/* Command CTA */}
        <button
          type="button"
          onClick={copyCommand}
          className="mt-4 mx-auto max-w-xs rounded-lg bg-[var(--color-bg-elevated)] border border-[var(--color-border)] px-4 py-2 md:px-6 md:py-3 cursor-pointer hover:border-[var(--color-text-secondary)] transition-colors"
          data-testid="command-cta"
          aria-label={`Copy ${workflow.command} to clipboard`}
        >
          <span className="block text-xs text-[var(--color-text-disabled)]">
            {copied ? 'Copied!' : 'Run in Claude Code:'}
          </span>
          <span className="block font-mono text-base text-[var(--color-text-primary)] mt-0.5">{workflow.command}</span>
        </button>

        {/* Document sections if present */}
        {workflow.documentSections && workflow.documentSections.length > 0 && (
          <div className="mt-4 text-left">
            <DocumentSections sections={workflow.documentSections} />
          </div>
        )}
      </motion.div>
    );
  }

  const borderClass =
    state === 'active'
      ? 'border-l-4'
      : state === 'completed'
        ? 'border-l-4 border-l-[var(--color-success)]'
        : '';

  const bgClass =
    state === 'active'
      ? 'bg-[var(--color-bg-elevated)]'
      : 'bg-[var(--color-bg-surface)]';

  const textClass = 'text-[var(--color-text-primary)]';

  // Active cards are already at bg-elevated; use opacity shift so hover is visible.
  // Inactive/completed cards shift up to bg-elevated on hover.
  const hoverClass =
    state === 'active'
      ? 'hover:opacity-90'
      : 'hover:bg-[var(--color-bg-elevated)]';

  return (
    <motion.div
      role="article"
      aria-label={`${workflow.name} workflow — ${state}`}
      className={`relative p-3 px-4 md:p-4 md:px-5 rounded-lg cursor-pointer ${bgClass} ${borderClass} ${hoverClass} ${isQuickFlow ? 'ring-2 ring-[var(--color-text-secondary)]' : ''}`}
      style={state === 'active' ? { borderLeftColor: `var(--color-${phaseId})` } : undefined}
      initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: shouldReduceMotion ? 0 : index * 0.03, duration: 0.2 }}
    >
      {(isQuickFlow || workflow.isOptional) && (
        <div className="absolute top-3 right-3 flex flex-col items-end gap-1">
          {isQuickFlow && (
            <span className="text-xs px-2 py-0.5 rounded-full bg-[var(--color-bg-elevated)] border border-[var(--color-text-secondary)] text-[var(--color-text-secondary)]">
              ⚡ Quick Flow
            </span>
          )}
          {workflow.isOptional && <OptionalBadge />}
        </div>
      )}

      <div className="flex items-center gap-2">
        {state === 'active' && (
          <span
            className="text-base flex-shrink-0"
            style={{ color: `var(--color-${phaseId})` }}
            aria-hidden="true"
          >
            ▶
          </span>
        )}
        {state === 'completed' && (
          <span className="text-base flex-shrink-0 text-[var(--color-success)]" aria-hidden="true">
            ✓
          </span>
        )}
        <div className="flex flex-col gap-1 min-w-0">
          <span className={`text-base md:text-lg font-semibold ${textClass}`}>
            {workflow.name}
          </span>
          <span className="text-sm text-[var(--color-text-secondary)]">
            {workflow.agent}
          </span>
        </div>
      </div>

      <div className="mt-2">
        {state === 'active' && activeDoc && (
          <StepProgressBar
            stepsCompleted={activeDoc.stepsCompleted.length}
            totalSteps={activeDoc.totalSteps}
            phaseId={phaseId}
            completedSteps={activeDoc.stepsCompleted}
          />
        )}
      </div>

      {/* Completed: show document content prominently */}
      {state === 'completed' && workflow.documentSections && workflow.documentSections.length > 0 && (
        <div className="mt-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-surface)] p-3">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xs font-medium text-[var(--color-success)]">Output</span>
            <span className="text-xs text-[var(--color-text-disabled)]">
              {workflow.documentSections.length} section{workflow.documentSections.length !== 1 ? 's' : ''}
            </span>
          </div>
          <DocumentSections sections={workflow.documentSections} />
        </div>
      )}

      {/* Active: show document sections filled so far */}
      {state === 'active' && workflow.documentSections && workflow.documentSections.length > 0 && (
        <div className="mt-3">
          <DocumentSections sections={workflow.documentSections} />
        </div>
      )}
    </motion.div>
  );
}
