import type { ReactNode } from "react";
import { Link } from "react-router";

type SubLinkProps = {
  to: string;
  children?: ReactNode;
  className?: string;
};

export function SubLink({ to, children, className }: SubLinkProps) {
  return (
    <Link className={`text-white ${className}`} to={to}>
      {children}
    </Link>
  );
}

function SubHeader({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-row gap-5 bg-amber-600 py-3 px-5">{children}</div>
  );
}

export default SubHeader;
