import type { InputHTMLAttributes, ReactNode } from "react";

type InputProps = Omit<InputHTMLAttributes<HTMLInputElement>, "size"> & {
  id: string;
  className?: string;
  label?: ReactNode;
  hint?: ReactNode;
  error?: ReactNode;
  fullWidth?: boolean;
};

function Input({
  label,
  hint,
  error,
  fullWidth = false,
  id,
  className = "",
  ...props
}: InputProps) {
  const inputId = id;
  const messageId = inputId ? `${inputId}-message` : undefined;

  return (
    <div className={`${fullWidth ? "w-full" : ""} ${className}`}>
      {label && (
        <label
          htmlFor={inputId}
          className="mb-1.5 block text-sm font-medium text-slate-700"
        >
          {label}
        </label>
      )}
      <input
        id={inputId}
        aria-invalid={Boolean(error) || undefined}
        aria-describedby={messageId}
        className={`block min-w-20 min-h-11 w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-500 ${error ? "border-rose-400 focus:border-rose-500 focus:ring-rose-500/20" : "border-slate-300"} ${className}`.trim()}
        {...props}
      />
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

export default Input;
