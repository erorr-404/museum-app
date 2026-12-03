import type { ReactNode } from "react";

type CardProps = {
  className?: string;
  children: ReactNode;
};

function Card({ className, children }: CardProps) {
  return (
    <div
      className={`flex flex-col bg-white w-max mx-auto my-auto align-middle py-4 px-5 rounded-xl shadow-lg ${className}`}
    >
      {children}
    </div>
  );
}

export default Card;
