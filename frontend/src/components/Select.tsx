import type { ReactNode, SelectHTMLAttributes } from "react";

export type SelectProps = SelectHTMLAttributes<HTMLSelectElement> & {
  id: string;
  label?: ReactNode;
  hint?: ReactNode;
  error?: ReactNode;
  fullWidth?: boolean;
};

function Select({
  id,
  label,
  hint,
  error,
  fullWidth = false,
  className = "",
  children,
  ...props
}: SelectProps) {
  const messageId = `${id}-message`;

  return (
    <div className={fullWidth ? "w-full" : ""}>
      {label && (
        <label
          htmlFor={id}
          className="mb-1.5 block text-sm font-medium text-slate-700"
        >
          {label}
        </label>
      )}
      <select
        id={id}
        aria-invalid={Boolean(error) || undefined}
        aria-describedby={error || hint ? messageId : undefined}
        className={`block min-h-11 w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-slate-900 shadow-sm outline-none transition focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-500 ${error ? "border-rose-400 focus:border-rose-500 focus:ring-rose-500/20" : "border-slate-300"} ${className}`.trim()}
        {...props}
      >
        {children}
      </select>
      {(error || hint) && (
        <p
          id={messageId}
          className={`mt-1.5 text-sm ${error ? "text-rose-600" : "text-slate-500"}`}
        >
          {error || hint}
        </p>
      )}
    </div>
  );
}

export default Select;
