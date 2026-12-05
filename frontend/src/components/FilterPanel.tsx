import type { ReactNode } from "react";

type FilterPanelProps = {
  children?: ReactNode;
  className?: string;
};

function FilterPanel({ children, className = "" }: FilterPanelProps) {
  return (
    <div
      className={`flex flex-col md:flex-row gap-5 justify-center items-end mx-10 my-9 ${className}`}
    >
      {children}
    </div>
  );
}

export default FilterPanel;
