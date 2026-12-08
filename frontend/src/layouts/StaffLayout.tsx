import { Outlet, useNavigate } from "react-router";
import StaffHeader from "../components/Layout/StaffHeader";
import { useContext } from "react";
import { AppContext } from "../features/AppContext";

function StaffLayout() {
  const context = useContext(AppContext);
  if (!context) throw new Error("AppContext is missing.");
  const { currentAccount } = context;

  const navigate = useNavigate();

  if (!currentAccount) {
    navigate("login");
  }

  return (
    <div className="flex flex-col min-h-screen bg-gray-200">
      <StaffHeader />
      <Outlet />
    </div>
  );
}

export default StaffLayout;
