import { Link, Outlet } from "react-router";
import { H1 } from "../components/Layout/Headers";
import Main from "../components/Main";
import type { ReactNode } from "react";

type TicketsPageSubLinkProps = {
  to: string;
  children?: ReactNode;
  className?: string;
};

function TicketsPageSubLink({
  to,
  children,
  className,
}: TicketsPageSubLinkProps) {
  return (
    <Link className={`text-white ${className}`} to={to}>
      {children}
    </Link>
  );
}

function TicketsPage() {
  return (
    <>
      <div className="flex flex-row gap-5 bg-amber-600 py-3 px-5">
        <TicketsPageSubLink to="find">Пошук</TicketsPageSubLink>
        <TicketsPageSubLink to="issue">Видача</TicketsPageSubLink>
        <TicketsPageSubLink to="activate">Активація</TicketsPageSubLink>
        <TicketsPageSubLink to="refund">Повернення</TicketsPageSubLink>
      </div>
      <Main>
        <H1 className="mb-5">Квитки</H1>
        <Outlet />
      </Main>
    </>
  );
}

export default TicketsPage;
