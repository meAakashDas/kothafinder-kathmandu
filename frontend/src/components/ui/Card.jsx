const PADDING_CLASSES = {
  none: "",
  sm: "p-4",
  md: "p-6",
  lg: "p-8",
};

export function Card({
  children,
  className = "",
  padding = "md",
  elevated = false,
  ...rest
}) {
  const paddingClass = PADDING_CLASSES[padding] ?? PADDING_CLASSES.md;

  return (
    <div
      className={[
        "bg-surface rounded-xl border border-border",
        elevated ? "shadow-md" : "shadow-sm",
        paddingClass,
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      {...rest}
    >
      {children}
    </div>
  );
}

export default Card;
