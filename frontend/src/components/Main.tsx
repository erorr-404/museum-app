import type { ReactNode } from "react";

type MainProps = {
  className?: string;
  children: ReactNode;
};

function Main({ className = "", children }: MainProps) {
  const layoutClassName = className.split(/\s+/).includes("grid")
    ? "items-stretch"
    : "flex flex-col items-stretch";

  return (
    <main className={`${layoutClassName} my-7 mx-7 ${className}`}>
      {children}
    </main>
  );
}

export default Main;
