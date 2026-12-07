import type { HTMLAttributes, ReactNode } from "react";

export type CardProps = HTMLAttributes<HTMLDivElement> & {
  className?: string;
  children?: ReactNode;
};

export function Card({ className, children, ...props }: CardProps) {
  return (
    <div
      className={`bg-white m-2 rounded-xl p-5 shadow-lg ${className ?? ""}`}
      {...props}
    >
      {children}
    </div>
  );
}

export default Card;
