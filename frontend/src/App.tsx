import { Route, Routes } from "react-router";
import StaffLayout from "./layouts/StaffLayout";
import HomePage from "./pages/HomePage";
import PublicExhibitsPage from "./pages/PublicExhibitsPage";
import NotFoundPage from "./pages/NotFoundPage";
import LoginPage from "./pages/LoginPage";
import PublicLayout from "./layouts/PublicLayout";
import { AppContext } from "./features/AppContext";
import { createApiClient } from "./api/generated/client";
import { fetchApi } from "./api/generated/api.client";
import PublicExhibitionPage from "./pages/PublicExhibitionsPage";

function App() {
  return (
    <AppContext
      value={{
        api: createApiClient({ fetch: fetchApi }, "http://127.0.0.1:8080"),
      }}
    >
      <Routes>
        <Route element={<PublicLayout />}>
          <Route index element={<HomePage />} />
          <Route path="exhibits" element={<PublicExhibitsPage />} />
          <Route path="exhibitions" element={<PublicExhibitionPage />} />
          <Route path="staff" element={<StaffLayout />} />
          <Route path="login" element={<LoginPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </AppContext>
  );
}

export default App;
