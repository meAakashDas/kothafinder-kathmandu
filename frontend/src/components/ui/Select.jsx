import { useId } from "react";

export function Select({
  label,
  id,
  name,
  options = [],
  placeholder,
  error,
  helperText,
  className = "",
  selectClassName = "",
  ...rest
}) {
  const generatedId = useId();
  const fieldId = id || name || generatedId;
  const messageId = error || helperText ? `${fieldId}-message` : undefined;

  const normalizedOptions = options.map((option) =>
    typeof option === "object" && option !== null
      ? { value: option.value, label: option.label }
      : { value: option, label: String(option) }
  );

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
      <select
        id={fieldId}
        name={name}
        aria-invalid={Boolean(error) || undefined}
        aria-describedby={messageId}
        className={[
          "w-full rounded-lg bg-surface px-3.5 py-2.5 text-sm text-ink",
          "border transition-colors duration-150",
          "focus:outline-none focus:ring-2",
          error
            ? "border-danger focus:border-danger focus:ring-danger/20"
            : "border-border-strong focus:border-accent focus:ring-accent/25",
          "disabled:bg-surface-muted disabled:text-ink-muted disabled:cursor-not-allowed",
          selectClassName,
        ]
          .filter(Boolean)
          .join(" ")}
        {...rest}
      >
        {placeholder !== undefined && (
          <option value="">{placeholder}</option>
        )}
        {normalizedOptions.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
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

export default Select;
