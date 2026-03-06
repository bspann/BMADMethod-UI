import type { ParseError } from '@/types/bmad';

type ErrorNoticeProps = {
  errors: ParseError[];
  onDismiss: () => void;
};

export default function ErrorNotice({ errors, onDismiss }: ErrorNoticeProps) {
  return (
    <div
      role="alert"
      aria-live="assertive"
      className="relative rounded-lg border border-[var(--color-warning)] bg-[#f59e0b1a] p-4 mb-6"
    >
      <button
        onClick={onDismiss}
        className="absolute top-3 right-3 min-w-[44px] min-h-[44px] flex items-center justify-center cursor-pointer text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-warning)] rounded"
        aria-label="Dismiss error notice"
      >
        ✕
      </button>

      <div className="flex items-start gap-3 pr-10">
        <span className="text-xl flex-shrink-0 text-[var(--color-warning)]" aria-hidden="true">⚠️</span>
        <div>
          <h2 className="text-base font-semibold text-[var(--color-warning)]">
            Some BMAD files could not be parsed
          </h2>
          <ul className="mt-2 space-y-1">
            {errors.map((err) => (
              <li key={err.file} className="text-sm text-[var(--color-text-secondary)]">
                <span className="font-mono text-xs break-all">{err.file}</span>
                {' — '}
                {err.message}
              </li>
            ))}
          </ul>
          <p className="mt-3 text-sm text-[var(--color-text-secondary)]">
            Re-run the BMAD installer to restore your configuration.
          </p>
        </div>
      </div>
    </div>
  );
}
