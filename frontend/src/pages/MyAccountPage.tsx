import { useContext, useEffect } from "react";
import { useNavigate } from "react-router";
import { AppContext } from "../features/AppContext";
import AccountWorker from "../components/AccountsAndWorkers/AccountWorker";

function MyAccountPage() {
  const context = useContext(AppContext);
  if (!context) throw new Error("AppContext is missing.");
  const { currentAccount, currentWorker, workerStatus } = context;

  const navigate = useNavigate();

  // працівник має бути авторизований для перебування на цих сторінці
  useEffect(() => {
    if (!currentAccount) {
      navigate("/login", { replace: true });
    }
  }, [currentAccount, navigate]);

  if (!currentAccount) {
    return <p className="p-6 text-center text-slate-600">Перенаправлення…</p>;
  }

  if (workerStatus === "error") {
    return (
      <p className="p-6 text-center text-rose-700">
        Не вдалося завантажити профіль працівника. Спробуйте оновити сторінку.
      </p>
    );
  }

  if (
    workerStatus !== "loaded" ||
    (currentWorker && currentWorker.id !== currentAccount.worker_id)
  ) {
    return (
      <p className="p-6 text-center text-slate-600">Завантаження профілю…</p>
    );
  }

  if (!currentWorker) {
    return (
      <p className="p-6 text-center text-rose-700">
        Для цього акаунта не знайдено профіль працівника.
      </p>
    );
  }

  return (
    <AccountWorker
      account={currentAccount}
      worker={currentWorker}
      canEdit={true}
    />
  );
}

export default MyAccountPage;
