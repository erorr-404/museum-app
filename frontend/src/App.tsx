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
import MyAccountPage from "./pages/MyAccountPage";
import PositionsPage from "./pages/PositionsPage";
import FilesHTMLPage from "./pages/FilesPage";
import WorkersPage from "./pages/WorkersPage";
import HallsPage from "./pages/HallsPage";
import ExhibitionsPage from "./pages/ExhibitionsPage";
import TicketsPage from "./pages/TicketsPage";
import FindTicketsPage from "./pages/TicketsSubpages/FindTicket";
import ActivateTicketPage from "./pages/TicketsSubpages/ActivateTicketPage";
import IssueTicketPage from "./pages/TicketsSubpages/IssueTicketPage";
import RefundTicketPage from "./pages/TicketsSubpages/RefundTicketPage";
import ExhibitsPage from "./pages/ExhibitsPage";
import StatisticsPage from "./pages/StatisticsPage";
import StatisticsDashboardSubpage from "./pages/StatisticsSubpages.tsx/StatisticsDashboardSubpage";
import FinanceStatisticsPage from "./pages/StatisticsSubpages.tsx/StatisticsFinanceSubpage";
import StatisticsExhibitsSubpage from "./pages/StatisticsSubpages.tsx/StatisticsExhibitsSubpage";

function App() {
  const [currentAccount, setCurrentAccount] = useState<AccountRead | null>(
    null,
  );
  const [authStatus, setAuthStatus] = useState<
    "loading" | "authenticated" | "unauthenticated"
  >("loading");
  const [currentWorker, setCurrentWorker] = useState<WorkerRead | null>(null);
  const [workerStatus, setWorkerStatus] = useState<
    "idle" | "loading" | "loaded" | "error"
  >("idle");

  // кешування API
  const api = useMemo(
    () =>
      createApiClient(
        {
          fetch: (input) =>
            fetchApi({
              ...input,
              overrides: {
                ...input.overrides,
                credentials: "include", // Аби з акаунта не викидало
              },
            }),
        },
        window.location.origin,
      ),
    [],
  );

  useEffect(() => {
    const checkSessionAndGetAccount = async () => {
      try {
        // /me повертає акаунт, а /validate має порожню відповідь 204.
        const account = await api.get("/api/staff/auth/me");
        setCurrentAccount(account);
        setAuthStatus("authenticated");
      } catch (error) {
        console.error("Could not restore session:", error);
        setCurrentAccount(null);
        setAuthStatus("unauthenticated");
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
        authStatus,
        setAuthStatus,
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
          <Route index path="me" element={<MyAccountPage />} />
          <Route path="positions" element={<PositionsPage />} />
          <Route path="workers" element={<WorkersPage />} />
          <Route path="files" element={<FilesHTMLPage />} />
          <Route path="halls" element={<HallsPage />} />
          <Route path="exhibitions" element={<ExhibitionsPage />} />
          <Route path="tickets" element={<TicketsPage />}>
            <Route index path="find" element={<FindTicketsPage />} />
            <Route path="activate" element={<ActivateTicketPage />} />
            <Route path="issue" element={<IssueTicketPage />} />
            <Route path="refund" element={<RefundTicketPage />} />
          </Route>
          <Route path="exhibits" element={<ExhibitsPage />} />
          <Route path="statistics" element={<StatisticsPage />}>
            <Route
              index
              path="dashboard"
              element={<StatisticsDashboardSubpage />}
            />
            <Route path="finance" element={<FinanceStatisticsPage />} />
            <Route path="exhibits" element={<StatisticsExhibitsSubpage />} />
          </Route>

          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </AppContext>
  );
}

export default App;
