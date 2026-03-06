'use client';

type CommandBadgeProps = {
  command: string;
};

export default function CommandBadge({ command }: CommandBadgeProps) {
  return (
    <span className="font-mono text-sm px-3 py-1 rounded-full bg-[var(--color-bg-elevated)] text-[var(--color-text-secondary)] border border-[var(--color-border)]">
      {command}
    </span>
  );
}
