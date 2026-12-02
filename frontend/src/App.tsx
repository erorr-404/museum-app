import { Route, Routes } from "react-router";
import StaffLayout from "./layouts/StaffLayout";
import HomePage from "./pages/HomePage";
import ExhibitsPage from "./pages/PublicExhibitsPage";
import NotFoundPage from "./pages/NotFoundPage";

function App() {
  return (
    <Routes>
      <Route index element={<HomePage />} />
      <Route path="exhibits" element={<ExhibitsPage />} />
      <Route path="staff" element={<StaffLayout />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}

export default App;
