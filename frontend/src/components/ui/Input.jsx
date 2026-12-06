import { useId } from "react";

export function Input({
  label,
  id,
  name,
  error,
  helperText,
  rightElement,
  className = "",
  inputClassName = "",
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
      <div className="relative flex items-center">
        <input
          id={fieldId}
          name={name}
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={messageId}
          className={[
            "w-full rounded-lg bg-surface px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted",
            "border transition-colors duration-150",
            "focus:outline-none focus:ring-2",
            error
              ? "border-danger focus:border-danger focus:ring-danger/20"
              : "border-border-strong focus:border-accent focus:ring-accent/25",
            "disabled:bg-surface-muted disabled:text-ink-muted disabled:cursor-not-allowed",
            rightElement && "pr-16",
            inputClassName,
          ]
            .filter(Boolean)
            .join(" ")}
          {...rest}
        />
        {rightElement && (
          <div className="absolute right-2 flex items-center">{rightElement}</div>
        )}
      </div>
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

export default Input;
