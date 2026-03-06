'use client';

import { useState, useEffect } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import type { BmadData, ParseError, WorkflowData, ActiveDocument } from '@/types/bmad';
import HeroSection from '@/components/HeroSection';
import PhaseTabs from '@/components/PhaseTabs';
import WorkflowCard from '@/components/WorkflowCard';
import NoInstallScreen from '@/components/NoInstallScreen';
import ErrorNotice from '@/components/ErrorNotice';
import KanbanBoard from '@/components/KanbanBoard';

type CardState = 'inactive' | 'active' | 'completed';

function getWorkflowState(wf: WorkflowData, activeDocuments: ActiveDocument[]): CardState {
  const doc = activeDocuments.find(d => d.file === wf.outputDoc);
  if (doc) {
    return doc.stepsCompleted.length >= doc.totalSteps && doc.totalSteps > 0 ? 'completed' : 'active';
  }
  // Document exists with parsed sections but no step-tracking frontmatter — treat as completed
  if (wf.documentSections && wf.documentSections.length > 0) return 'completed';
  return 'inactive';
}

function circleClasses(state: CardState): string {
  if (state === 'completed') return 'bg-[var(--color-success)] text-white';
  if (state === 'active') return 'text-white';
  return 'bg-[var(--color-bg-elevated)] text-[var(--color-text-secondary)] border border-[var(--color-border)]';
}

export default function Home() {
  const [response, setResponse] = useState<{ data: BmadData | null; errors: ParseError[] } | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedPhase, setSelectedPhase] = useState<string>('analysis');
  const [errorsDismissed, setErrorsDismissed] = useState(false);
  const [implView, setImplView] = useState<'workflows' | 'board'>('board');
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    fetch('/api/data')
      .then(r => r.json())
      .then(res => {
        if (res.errors?.length) {
          console.warn('[BMADMethod-UI] Parse errors from /api/data:', res.errors);
        }
        setResponse(res);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const data = response?.data ?? null;
  const selectedPhaseData = data?.phases.find(p => p.id === selectedPhase) ?? null;

  // No BMAD installation — show guidance screen instead of dashboard
  if (!loading && response && !response.data) {
    return <NoInstallScreen />;
  }

  return (
    <>
      <a
        href="#methodology-map"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:px-4 focus:py-2 focus:rounded focus:bg-[var(--color-bg-elevated)] focus:text-[var(--color-text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-analysis)]"
      >
        Skip to methodology map
      </a>

      <div className="max-w-[1280px] mx-auto px-4 md:px-8 lg:px-12 py-8">
        {/* Project name header area — skeleton prevents CLS during load */}
        {loading ? (
          <div className="h-5 w-48 rounded bg-[var(--color-bg-surface)] animate-pulse mb-6" />
        ) : (
          data?.projectName && (
            <p className="text-sm text-[var(--color-text-secondary)] mb-6">
              <span className="font-medium">Project:</span> {data.projectName}
            </p>
          )
        )}

        {/* Hero Section */}
        {loading ? (
          <div className="h-52 rounded-lg bg-[var(--color-bg-surface)] animate-pulse mb-6" />
        ) : (
          data && <HeroSection />
        )}

        {/* Error Notice */}
        {!loading && data && response?.errors && response.errors.length > 0 && !errorsDismissed && (
          <ErrorNotice errors={response.errors} onDismiss={() => setErrorsDismissed(true)} />
        )}

        {/* Phase Tabs */}
        {loading ? (
          <div className="flex gap-2 mb-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-10 flex-1 rounded-lg bg-[var(--color-bg-surface)] animate-pulse" />
            ))}
          </div>
        ) : (
          data && (
            <PhaseTabs
              phases={data.phases}
              selectedPhase={selectedPhase}
              onSelectPhase={setSelectedPhase}
              activeDocuments={data.activeDocuments}
              panelId="methodology-map"
            />
          )
        )}

        {/* Tab panel: workflow cards for selected phase */}
        <div
          id="methodology-map"
          role="tabpanel"
          aria-labelledby={`phase-tab-${selectedPhase}`}
          className="flex flex-col gap-3 mt-6"
        >
          {loading && (
            <>
              {[...Array(3)].map((_, i) => (
                <div key={i} className="h-28 rounded-lg bg-[var(--color-bg-surface)] animate-pulse" />
              ))}
            </>
          )}

          {/* Implementation view toggle */}
          {!loading && selectedPhase === 'implementation' && data?.kanban && (
            <div className="flex items-center gap-1 mb-4 p-1 rounded-lg bg-[var(--color-bg-surface)] w-fit" role="radiogroup" aria-label="Implementation view">
              <button
                role="radio"
                aria-checked={implView === 'board'}
                onClick={() => setImplView('board')}
                className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                  implView === 'board'
                    ? 'bg-[var(--color-bg-elevated)] text-[var(--color-text-primary)] shadow-sm'
                    : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
                }`}
              >
                Board
              </button>
              <button
                role="radio"
                aria-checked={implView === 'workflows'}
                onClick={() => setImplView('workflows')}
                className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                  implView === 'workflows'
                    ? 'bg-[var(--color-bg-elevated)] text-[var(--color-text-primary)] shadow-sm'
                    : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
                }`}
              >
                Workflows
              </button>
            </div>
          )}

          {!loading && selectedPhase === 'implementation' && data?.kanban && implView === 'board' && (
            <KanbanBoard initialData={data.kanban} />
          )}

          {!loading && selectedPhaseData && !(selectedPhase === 'implementation' && data?.kanban && implView === 'board') && (
            <AnimatePresence mode="wait">
              <motion.div
                key={selectedPhase}
                className="flex flex-col gap-3"
                initial={shouldReduceMotion ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={shouldReduceMotion ? undefined : { opacity: 0 }}
                transition={{ duration: 0.15 }}
              >
                {selectedPhaseData.workflows.map((wf, i) => {
                  const state = getWorkflowState(wf, data!.activeDocuments);
                  const isLast = i === selectedPhaseData.workflows.length - 1;
                  return (
                    <div key={wf.id} className="flex gap-3">
                      {/* Timeline gutter — w-6 (24px) on mobile, w-8 (32px) on sm+ */}
                      <div className="flex flex-col items-center w-6 sm:w-8 flex-shrink-0" aria-hidden="true">
                        {/* Numbered circle — animates in sync with WorkflowCard via matching stagger delay */}
                        <motion.div
                          className={`w-6 h-6 sm:w-8 sm:h-8 rounded-full flex items-center justify-center text-xs sm:text-sm font-medium flex-shrink-0 ${circleClasses(state)}`}
                          style={state === 'active' ? { backgroundColor: `var(--color-${selectedPhaseData.id})` } : undefined}
                          data-testid="timeline-circle"
                          initial={shouldReduceMotion ? false : { opacity: 0 }}
                          animate={{ opacity: 1 }}
                          transition={{ delay: shouldReduceMotion ? 0 : i * 0.03, duration: 0.2 }}
                        >
                          {state === 'completed' ? '✓' : i + 1}
                        </motion.div>
                        {/* Connecting line: solid after a completed step, dashed after incomplete.
                            Line from circle[i] to circle[i+1] reflects circle[i]'s completion state. */}
                        {!isLast && (
                          <div
                            className={`flex-1 w-px my-1 ${
                              state === 'completed'
                                ? 'bg-[var(--color-border)]'
                                : 'border-l border-dashed border-[var(--color-border)]'
                            }`}
                            data-testid="timeline-line"
                          />
                        )}
                      </div>
                      {/* Card */}
                      <div className="flex-1 min-w-0">
                        <WorkflowCard workflow={wf} phaseId={selectedPhaseData.id} index={i} activeDocuments={data!.activeDocuments} />
                      </div>
                    </div>
                  );
                })}
              </motion.div>
            </AnimatePresence>
          )}

        </div>
      </div>
    </>
  );
}
