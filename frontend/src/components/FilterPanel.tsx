import type { ReactNode } from "react";

type FilterPanelProps = {
  children?: ReactNode;
  className?: string;
};

function FilterPanel({ children, className = "" }: FilterPanelProps) {
  return (
    <div
      className={`grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-5 justify-center content-center mx-10 my-9 ${className}`}
    >
      {children}
    </div>
  );
}

export default FilterPanel;
