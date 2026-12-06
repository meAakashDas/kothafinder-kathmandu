const VARIANT_CLASSES = {
  default: "bg-surface-muted text-ink-secondary border-border",
  success: "bg-success-soft text-success border-success/20",
  warning: "bg-warning-soft text-warning border-warning/20",
  danger: "bg-danger-soft text-danger border-danger/20",
  info: "bg-accent-soft text-accent border-accent/20",
  verified: "bg-accent-soft text-accent border-accent/25 font-semibold",
};

export function Badge({
  variant = "default",
  children,
  className = "",
}) {
  const variantClass = VARIANT_CLASSES[variant] || VARIANT_CLASSES.default;

  return (
    <span
      className={[
        "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium leading-tight whitespace-nowrap",
        variantClass,
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {variant === "verified" && (
        <svg
          aria-hidden="true"
          viewBox="0 0 16 16"
          fill="currentColor"
          className="h-3 w-3 shrink-0"
        >
          <path
            fillRule="evenodd"
            d="M8 1.5a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13Zm3.03 5.03a.75.75 0 0 0-1.06-1.06L7.25 8.19 6.03 6.97a.75.75 0 0 0-1.06 1.06l1.75 1.75a.75.75 0 0 0 1.06 0l3.25-3.25Z"
            clipRule="evenodd"
          />
        </svg>
      )}
      {children}
    </span>
  );
}

export default Badge;
