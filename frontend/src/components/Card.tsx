import type { ReactNode } from "react";

type CardProps = {
  className?: string;
  children: ReactNode;
};

function Card({ className, children }: CardProps) {
  return (
    <div className={` bg-white m-2 p-5 rounded-xl shadow-lg ${className} `}>
      {children}
    </div>
  );
}

export default Card;
