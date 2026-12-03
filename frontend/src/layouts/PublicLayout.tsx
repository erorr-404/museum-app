import { Outlet } from "react-router";
import Header from "../components/Header";

function PublicLayout() {
  return (
    <div className="flex flex-col min-h-screen bg-gray-200">
      <Header />
      <Outlet />
    </div>
  );
}

export default PublicLayout;
