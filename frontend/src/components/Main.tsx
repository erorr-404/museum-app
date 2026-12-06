import type { ReactNode } from "react";

type MainProps = {
  className?: string;
  children: ReactNode;
};

function Main({ className = "", children }: MainProps) {
  return (
    <main className={`flex flex-col items-stretch my-7 mx-7 ${className}`}>
      {children}
    </main>
  );
}

export default Main;
