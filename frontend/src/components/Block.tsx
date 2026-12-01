import type { ReactNode } from "react";

type BlockProps = {
  children?: ReactNode;
};

function Block({ children }: BlockProps) {
  return <div className=" h-max bg-sky-950 ">{children}</div>;
}

export default Block;
