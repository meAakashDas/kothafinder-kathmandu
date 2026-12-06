export function EmptyState({
  title,
  description,
  action,
  icon,
  className = "",
}) {
  return (
    <div
      className={[
        "flex flex-col items-center justify-center text-center rounded-2xl border border-dashed border-border-strong bg-surface px-6 py-12",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {icon && <div className="mb-3 text-ink-muted">{icon}</div>}
      <h3 className="text-base font-semibold text-ink">{title}</h3>
      {description && (
        <p className="mt-1.5 max-w-md text-sm text-ink-muted">{description}</p>
      )}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export default EmptyState;
