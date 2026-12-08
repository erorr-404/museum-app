import { Route, Routes } from "react-router";
import StaffLayout from "./layouts/StaffLayout";
import HomePage from "./pages/HomePage";
import PublicExhibitsPage from "./pages/PublicExhibitsPage";
import NotFoundPage from "./pages/NotFoundPage";
import LoginPage from "./pages/LoginPage";
import PublicLayout from "./layouts/PublicLayout";
import { AppContext } from "./features/AppContext";
import {
  AccountRead,
  createApiClient,
  WorkerRead,
} from "./api/generated/client";
import { fetchApi } from "./api/generated/api.client";
import PublicExhibitionPage from "./pages/PublicExhibitionsPage";
import { useEffect, useMemo, useState } from "react";
import { validateSession } from "./features/auth";
import MyAccountPage from "./pages/MyAccountPage";
import PositionsPage from "./pages/PositionsPage";
import FilesHTMLPage from "./pages/FilesPage";
import WorkersPage from "./pages/WorkersPage";
import HallsPage from "./pages/HallsPage";

function App() {
  const [currentAccount, setCurrentAccount] = useState<AccountRead | null>(
    null,
  );
  const [currentWorker, setCurrentWorker] = useState<WorkerRead | null>(null);
  const [workerStatus, setWorkerStatus] = useState<
    "idle" | "loading" | "loaded" | "error"
  >("idle");

  // кешування API
  const api = useMemo(
    () => createApiClient({ fetch: fetchApi }, "http://127.0.0.1:8080"),
    [],
  );
  let sessionValid = false;

  useEffect(() => {
    const checkSessionAndGetAccount = async () => {
      // перевірка сесії
      sessionValid = await validateSession(api);

      // якшо сесія валідна, то ми зберігаємо акаунт
      if (sessionValid) {
        try {
          const account = await api.get("/api/staff/auth/me");
          setCurrentAccount(account);
          console.log("Session is valid.");
        } catch (error) {
          console.error(error);
          console.log("Session may be invalid.");
        }
      } else {
        console.log("Session is not valid.");
      }
    };
    checkSessionAndGetAccount();
  }, []);

  useEffect(() => {
    let cancelled = false;

    const getWorker = async () => {
      // якшо currentAccount null чи undef, то працівника ми ніяк не знайдемо
      if (!currentAccount) {
        setCurrentWorker(null);
        setWorkerStatus("idle");
        return;
      }

      setCurrentWorker(null);
      setWorkerStatus("loading");

      try {
        const worker = await api.get("/api/staff/workers/{id}", {
          path: { id: currentAccount.worker_id },
        });

        // якщо canceled стала true, це значить, шо працівника вже завантажено
        if (cancelled) return;
        setCurrentWorker(worker);
        setWorkerStatus("loaded");
      } catch (error) {
        if (cancelled) return;
        console.error(error);
        setWorkerStatus("error");
      }
    };

    // завантаження працівника
    getWorker();

    // працівника завантажено, можна скасовувати подальші спроби завантажити його
    return () => {
      cancelled = true;
    };
  }, [api, currentAccount]);

  return (
    <AppContext
      value={{
        api,
        currentAccount,
        setCurrentAccount,
        currentWorker,
        setCurrentWorker,
        workerStatus,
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
        <Route path="staff" element={<StaffLayout />}>
          <Route path="me" element={<MyAccountPage />} />
          <Route path="positions" element={<PositionsPage />} />
          <Route path="workers" element={<WorkersPage />} />
          <Route path="files" element={<FilesHTMLPage />} />
          <Route path="halls" element={<HallsPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </AppContext>
  );
}

export default App;
