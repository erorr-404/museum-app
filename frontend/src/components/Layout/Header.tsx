import HeaderLink from "./HeaderLink";
import Logo from "../../assets/museum.png";

function Header() {
  return (
    <header className=" bg-sky-400 py-2 px-10 flex flex-row gap-10 justify-between align-middle ">
      <img src={Logo} alt="Museum logo" className="h-10" />
      <nav className="flex flex-row gap-5 justify-center align-middle">
        <HeaderLink url="/">Головна</HeaderLink>
        <HeaderLink url="/exhibits">Експонати</HeaderLink>
        <HeaderLink url="/exhibitions">Виставки</HeaderLink>
      </nav>
      <HeaderLink url="/login">Для працівників</HeaderLink>
    </header>
  );
}

export default Header;
