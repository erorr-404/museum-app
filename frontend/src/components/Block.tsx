import type { ReactNode } from "react";

type BlockProps = {
  children?: ReactNode;
};

function Block({ children }: BlockProps) {
  return (
    <div className="h-screen bg-sky-950 text-sky-50 px-20 py-10 ">
      {children}
    </div>
  );
}

export default Block;
