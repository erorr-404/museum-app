import { Outlet } from "react-router";
import Block from "../components/Block";
import Header from "../components/Header";

function PublicLayout() {
  return (
    <>
      <Header />
      <Outlet />
      <Block>
        <h1 className="text-[100px] font-bold align-middle ">
          Краєзнавчий <br /> музей
        </h1>
      </Block>
    </>
  );
}

export default PublicLayout;
