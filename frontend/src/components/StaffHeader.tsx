import { useContext, useEffect } from "react";
import { AppContext } from "../features/AppContext";
import { Link, useNavigate } from "react-router";
import Logo from "../assets/museum.png";
import NoAvatar from "../assets/noavatar.png";

// Експонати
// Виставки
// кімнати

// акаунти
// посади
// працівники

// білети
// файли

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
        <Link to="/" className="mr-5">
          <img src={Logo} alt="Museum logo" className="h-6" />
        </Link>
        <Link to="/staff/exhibits">Експонати</Link>
        <Link to="/staff/exhibitions">Виставки</Link>
        <Link to="/staff/halls">Місця</Link>
        <Link to="/staff/accounts">Акаунти</Link>
        <Link to="/staff/positions">Посади</Link>
        <Link to="/staff/workers">Працівники</Link>
        <Link to="/staff/tickets">Білети</Link>
        <Link to="/staff/files">Файли</Link>
      </div>
      <Link
        to="/staff/me"
        className="flex flex-row items-center gap-2 font-medium"
      >
        <p>{`${currentWorker?.first_name} ${currentWorker?.second_name[0]}.`}</p>
        <img
          className="h-7 rounded-full aspect-square"
          src={currentWorker?.photo?.url || NoAvatar}
          alt="Аватарка"
        />
      </Link>
    </nav>
  );
}

export default StaffHeader;
