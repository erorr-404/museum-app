import { Outlet } from "react-router";
import { H1 } from "../components/Layout/Headers";
import Main from "../components/Main";
import SubHeader, { SubLink } from "../components/Layout/SubHeader";

function TicketsPage() {
  return (
    <>
      <SubHeader>
        <SubLink to="find">Пошук</SubLink>
        <SubLink to="issue">Видача</SubLink>
        <SubLink to="activate">Активація</SubLink>
        <SubLink to="refund">Повернення</SubLink>
      </SubHeader>
      <Main>
        <H1 className="mb-5">Квитки</H1>
        <Outlet />
      </Main>
    </>
  );
}

export default TicketsPage;
