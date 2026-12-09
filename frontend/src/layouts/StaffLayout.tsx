import { Navigate, Outlet } from "react-router";
import StaffHeader from "../components/Layout/StaffHeader";
import { useContext } from "react";
import { AppContext } from "../features/AppContext";

function StaffLayout() {
  const context = useContext(AppContext);
  if (!context) throw new Error("AppContext is missing.");
  const { authStatus } = context;

  if (authStatus === "loading") return null;
  if (authStatus === "unauthenticated") {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="flex flex-col min-h-screen bg-gray-200">
      <StaffHeader />
      <Outlet />
    </div>
  );
}

export default StaffLayout;
