import type { TextareaHTMLAttributes, ReactNode } from "react";

type TextAreaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & {
  id: string;
  label?: ReactNode;
  hint?: ReactNode;
  containerClassName?: string;
};

function TextArea({
  id,
  label,
  hint,
  className = "",
  containerClassName = "",
  ...props
}: TextAreaProps) {
  const messageId = hint ? `${id}-hint` : undefined;

  return (
    <div className={containerClassName}>
      {label && (
        <label
          htmlFor={id}
          className="mb-1.5 block text-sm font-medium text-slate-700"
        >
          {label}
        </label>
      )}
      <textarea
        id={id}
        aria-describedby={messageId}
        className={`block min-h-24 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-500 ${className}`.trim()}
        {...props}
      />
      {hint && (
        <p id={messageId} className="mt-1.5 text-sm text-slate-500">
          {hint}
        </p>
      )}
    </div>
  );
}

export default TextArea;
