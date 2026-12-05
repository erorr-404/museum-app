import { useContext, useEffect, type ReactNode } from "react";
import { AppContext } from "../features/AppContext";
import { Link, useNavigate } from "react-router";
import Logo from "../assets/museum.png";
import NoAvatar from "../assets/noavatar.png";

type HeaderProps = {
  to: string;
  children?: ReactNode;
  className?: string;
};

function StaffHeaderLink({ to, children, className }: HeaderProps) {
  return (
    <Link
      to={to}
      className={`my-auto font-medium text-sky-50 hover:text-amber-700 duration-150 text-lg ${className}`}
    >
      {children}
    </Link>
  );
}

function StaffHeader() {
  const context = useContext(AppContext);
  if (!context) throw new Error("AppContext is missing.");
  const { currentAccount, currentWorker } = context;

  const navigate = useNavigate();

  // працівник має бути авторизований для перебування на цих сторінці
  useEffect(() => {
    if (!currentAccount) {
      navigate("/login");
    }
  }, [currentAccount]);

  return (
    <nav className=" bg-amber-400 py-2 px-8 flex flex-row gap-10 justify-between items-center text-white font-semibold  ">
      <div className="flex flex-row items-center gap-5">
        <StaffHeaderLink to="/" className="mr-5">
          <img src={Logo} alt="Museum logo" className="h-6" />
        </StaffHeaderLink>
        <StaffHeaderLink to="/staff/exhibits">Експонати</StaffHeaderLink>
        <StaffHeaderLink to="/staff/exhibitions">Виставки</StaffHeaderLink>
        <StaffHeaderLink to="/staff/halls">Місця</StaffHeaderLink>
        <StaffHeaderLink to="/staff/accounts">Акаунти</StaffHeaderLink>
        <StaffHeaderLink to="/staff/positions">Посади</StaffHeaderLink>
        <StaffHeaderLink to="/staff/workers">Працівники</StaffHeaderLink>
        <StaffHeaderLink to="/staff/tickets">Білети</StaffHeaderLink>
        <StaffHeaderLink to="/staff/files">Файли</StaffHeaderLink>
      </div>
      <StaffHeaderLink
        to="/staff/me"
        className="flex flex-row items-center gap-2 font-medium"
      >
        <p>{`${currentWorker?.first_name} ${currentWorker?.second_name[0]}.`}</p>
        <img
          className="h-7 rounded-full aspect-square"
          src={currentWorker?.photo?.url || NoAvatar}
          alt="Аватарка"
        />
      </StaffHeaderLink>
    </nav>
  );
}

export default StaffHeader;
