import { useContext, useEffect, useState } from "react";
import Card, { type CardProps } from "../Card";
import { H3 } from "../Layout/Headers";
import { SelectedWorkerContext } from "../../features/SelectedWorkerContext";
import { AppContext } from "../../features/AppContext";
import type { AccountRead } from "../../api/generated/client";
import AccountWorker from "./AccountWorker";

function FullWorkerInfo({ className, ...props }: CardProps) {
  // передаємо обраного працівника через useContext
  const selectedWorkerContext = useContext(SelectedWorkerContext);
  if (!selectedWorkerContext)
    throw new Error("SelectedWorkerContext is missing.");
  const { selectedWorker, updateWorker, removeWorker } = selectedWorkerContext;

  // так само передаємо API
  const context = useContext(AppContext);
  if (!context) throw new Error("AppContext is missing.");
  const { api } = context;

  const [account, setAccount] = useState<AccountRead | null>(null);

  useEffect(() => {
    if (!selectedWorker) return;

    const getAccount = async () => {
      const response = await api.get("/api/staff/accounts/", {
        query: { worker_id: selectedWorker?.id },
        withResponse: true,
      });

      if (!response.ok) {
        console.error(response);
        alert("Не вдалося знайти інформацію про працівника.");
        return;
      }

      // працівник немає акаунта
      if (response.data.items.length === 0) {
        setAccount(null);
        return;
      }

      setAccount(response.data.items[0]);
    };

    getAccount();
  }, [api, selectedWorker]);

  if (!selectedWorker)
    return (
      <Card className={`m-5 ${className}`} {...props}>
        <H3 className="my-5">Працівника не обрано</H3>
      </Card>
    );

  return (
    <AccountWorker
      account={account}
      worker={selectedWorker}
      onWorkerUpdated={updateWorker}
      onWorkerDeleted={removeWorker}
      onAccountUpdated={setAccount}
      canEdit={true}
      canDelete={true}
    />
  );
}

export default FullWorkerInfo;
