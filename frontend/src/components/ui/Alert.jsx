const VARIANT_CLASSES = {
  error: "bg-danger-soft text-danger border-danger/20",
  success: "bg-success-soft text-success border-success/20",
  warning: "bg-warning-soft text-warning border-warning/25",
  info: "bg-accent-soft text-accent border-accent/20",
};

export function Alert({
  variant,
  type,
  title,
  children,
  className = "",
}) {
  if (!children) {
    return null;
  }

  const resolvedVariant = variant || type || "info";
  const variantClass = VARIANT_CLASSES[resolvedVariant] || VARIANT_CLASSES.info;

  return (
    <div
      role={resolvedVariant === "error" ? "alert" : "status"}
      className={[
        "rounded-xl border px-4 py-3 text-sm",
        variantClass,
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {title && <p className="font-semibold mb-0.5">{title}</p>}
      <div>{children}</div>
    </div>
  );
}

export default Alert;
