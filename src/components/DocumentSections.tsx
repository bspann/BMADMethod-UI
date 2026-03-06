'use client';

import { useState, useCallback } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import ReactMarkdown from 'react-markdown';
import type { DocumentSection } from '@/types/bmad';

type DocumentSectionsProps = {
  sections: DocumentSection[];
  depth?: number;
};

export default function DocumentSections({ sections, depth = 0 }: DocumentSectionsProps) {
  const [openSections, setOpenSections] = useState<Set<string>>(new Set());
  const shouldReduceMotion = useReducedMotion();

  if (!sections || sections.length === 0) return null;

  const toggle = useCallback((key: string) => {
    setOpenSections((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  }, []);

  const hasChildren = (s: DocumentSection) => s.children && s.children.length > 0;
  const hasOwnContent = (s: DocumentSection) => s.content.trim().length > 0;

  return (
    <div className={depth === 0 ? 'divide-y divide-[var(--color-border)]' : 'divide-y divide-[var(--color-border)] ml-3 border-l border-[var(--color-border)] pl-3'}>
      {sections.map((section, index) => {
        const key = `${depth}-${index}`;
        const isOpen = openSections.has(key);
        const headingId = `doc-section-heading-${key}`;
        const contentId = `doc-section-content-${key}`;
        const childCount = section.children?.length ?? 0;

        return (
          <div key={key} className="py-2">
            <button
              id={headingId}
              type="button"
              className="w-full text-left flex items-center justify-between gap-2"
              aria-expanded={isOpen}
              aria-controls={contentId}
              onClick={() => toggle(key)}
            >
              <span className="text-sm font-medium text-[var(--color-text-primary)] flex items-center gap-2">
                {section.heading}
                {childCount > 0 && (
                  <span className="text-xs font-normal text-[var(--color-text-disabled)]">
                    ({childCount})
                  </span>
                )}
              </span>
              <span
                className="text-xs text-[var(--color-text-secondary)] flex-shrink-0 transition-transform"
                style={{ transform: isOpen ? 'rotate(90deg)' : 'rotate(0deg)' }}
                aria-hidden="true"
              >
                ▶
              </span>
            </button>

            {!isOpen && section.summary && (
              <p className="text-xs text-[var(--color-text-secondary)] mt-1 truncate">
                {section.summary}
              </p>
            )}

            <AnimatePresence>
              {isOpen && (
                <motion.div
                  id={contentId}
                  role="region"
                  aria-labelledby={headingId}
                  initial={shouldReduceMotion ? false : { height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={shouldReduceMotion ? undefined : { height: 0, opacity: 0 }}
                  transition={{ duration: shouldReduceMotion ? 0 : 0.2, ease: 'easeOut' }}
                  style={{ overflow: 'hidden' }}
                >
                  {hasOwnContent(section) && (
                    <div className="md-content mt-2 pt-2 border-t border-[var(--color-border)]">
                      <ReactMarkdown>{section.content}</ReactMarkdown>
                    </div>
                  )}
                  {hasChildren(section) && (
                    <div className="mt-2">
                      <DocumentSections sections={section.children!} depth={depth + 1} />
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}
