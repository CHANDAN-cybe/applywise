import { cn } from "@/lib/utils";

const inputClasses = (error) =>
  cn(
    "block w-full rounded-lg border bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400",
    "focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200",
    error ? "border-red-400" : "border-slate-300"
  );

function FieldShell({ label, htmlFor, error, hint, children }) {
  return (
    <div>
      {label && (
        <label htmlFor={htmlFor} className="mb-1 block text-sm font-medium text-slate-700">
          {label}
        </label>
      )}
      {children}
      {hint && !error && <p className="mt-1 text-xs text-slate-500">{hint}</p>}
      {error && (
        <p className="mt-1 text-xs font-medium text-red-600" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

// All three inputs below are *controlled*: the parent owns `value` and handles `onChange`.
export function TextField({ label, name, error, hint, ...props }) {
  return (
    <FieldShell label={label} htmlFor={name} error={error} hint={hint}>
      <input id={name} name={name} className={inputClasses(error)} aria-invalid={Boolean(error)} {...props} />
    </FieldShell>
  );
}

export function TextAreaField({ label, name, error, hint, rows = 4, ...props }) {
  return (
    <FieldShell label={label} htmlFor={name} error={error} hint={hint}>
      <textarea
        id={name}
        name={name}
        rows={rows}
        className={inputClasses(error)}
        aria-invalid={Boolean(error)}
        {...props}
      />
    </FieldShell>
  );
}

export function SelectField({ label, name, error, hint, options, ...props }) {
  return (
    <FieldShell label={label} htmlFor={name} error={error} hint={hint}>
      <select id={name} name={name} className={inputClasses(error)} aria-invalid={Boolean(error)} {...props}>
        {options.map((option) => {
          const value = typeof option === "string" ? option : option.value;
          const text = typeof option === "string" ? option : option.label;
          return (
            <option key={value} value={value}>
              {text}
            </option>
          );
        })}
      </select>
    </FieldShell>
  );
}
