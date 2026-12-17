import { useId } from "react";

export function Textarea({
  label,
  id,
  name,
  error,
  helperText,
  rows = 4,
  className = "",
  textareaClassName = "",
  ...rest
}) {
  const generatedId = useId();
  const fieldId = id || name || generatedId;
  const messageId = error || helperText ? `${fieldId}-message` : undefined;

  return (
    <div className={["flex flex-col gap-1.5", className].filter(Boolean).join(" ")}>
      {label && (
        <label
          htmlFor={fieldId}
          className="text-sm font-medium text-ink select-none"
        >
          {label}
        </label>
      )}
      <textarea
        id={fieldId}
        name={name}
        rows={rows}
        aria-invalid={Boolean(error) || undefined}
        aria-describedby={messageId}
        className={[
          "w-full rounded-lg bg-surface px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted",
          "border transition-colors duration-150 resize-y",
          "focus:outline-none focus:ring-2",
          error
            ? "border-danger focus:border-danger focus:ring-danger/20"
            : "border-border-strong focus:border-accent focus:ring-accent/25",
          "disabled:bg-surface-muted disabled:text-ink-muted disabled:cursor-not-allowed",
          textareaClassName,
        ]
          .filter(Boolean)
          .join(" ")}
        {...rest}
      />
      {error ? (
        <p id={messageId} className="text-xs font-medium text-danger">
          {error}
        </p>
      ) : helperText ? (
        <p id={messageId} className="text-xs text-ink-muted">
          {helperText}
        </p>
      ) : null}
    </div>
  );
}

export default Textarea;
