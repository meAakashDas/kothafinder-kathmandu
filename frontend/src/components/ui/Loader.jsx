const SIZE_CLASSES = {
  sm: "h-4 w-4 border-2",
  md: "h-7 w-7 border-2",
  lg: "h-10 w-10 border-3",
};

export function Loader({
  text = "Loading...",
  size = "md",
  fullScreen = false,
  className = "",
}) {
  const spinnerSize = SIZE_CLASSES[size] || SIZE_CLASSES.md;

  return (
    <div
      role="status"
      aria-live="polite"
      className={[
        "flex flex-col items-center justify-center gap-3 text-ink-muted",
        fullScreen ? "min-h-[60vh]" : "py-10",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <span
        aria-hidden="true"
        className={[
          "inline-block animate-spin rounded-full border-accent border-t-transparent",
          spinnerSize,
        ].join(" ")}
      />
      {text && <p className="text-sm font-medium">{text}</p>}
    </div>
  );
}

export default Loader;
