import type { ButtonHTMLAttributes, ReactNode } from "react";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  children: ReactNode;
  variant?: "primary" | "secondary" | "ghost";
  color?: "blue" | "green" | "red" | "orange" | "gray";
  size?: "sm" | "md" | "lg";
  fullWidth?: boolean;
};

const colorClasses = {
  blue: "bg-sky-600 text-white hover:bg-sky-700 focus-visible:ring-sky-500",
  green:
    "bg-green-600 text-white hover:bg-green-700 focus-visible:ring-green-500",
  red: "bg-red-600 text-white hover:bg-red-700 focus-visible:ring-red-500",
  orange:
    "bg-orange-500 text-white hover:bg-orange-600 focus-visible:ring-orange-500",
  gray: "bg-slate-300 text-slate-600 hover:bg-slate-300 focus-visible:ring-slate-400",
};

const variantClasses = {
  primary: "shadow-sm",
  secondary:
    "bg-sky-50 text-sky-800 ring-1 ring-inset ring-sky-200 hover:bg-sky-100 focus-visible:ring-sky-500",
  ghost:
    "bg-transparent text-slate-700 hover:bg-slate-100 focus-visible:ring-slate-400",
};

const sizeClasses = {
  sm: "min-h-9 px-3 text-sm",
  md: "min-h-11 px-5 text-sm",
  lg: "min-h-12 px-6 text-base",
};

function Button({
  children,
  variant = "primary",
  color = "blue",
  size = "md",
  fullWidth = false,
  type = "button",
  className = "",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`hover:cursor-pointer inline-flex items-center justify-center gap-2 rounded-lg font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:bg-slate-300 disabled:text-slate-500 disabled:shadow-none ${variant === "primary" ? colorClasses[color] : variantClasses[variant]} ${sizeClasses[size]} ${fullWidth ? "w-full" : ""} ${className}`.trim()}
      {...props}
    >
      {children}
    </button>
  );
}

export default Button;
