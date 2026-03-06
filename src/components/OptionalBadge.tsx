export default function OptionalBadge() {
  return (
    <span
      className="text-xs px-2 py-0.5 rounded-full border border-[var(--color-optional)] text-[var(--color-optional)]"
      aria-label="This workflow is optional"
    >
      Optional
    </span>
  );
}
