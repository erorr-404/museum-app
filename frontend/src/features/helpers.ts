import type { WorkerBrief, WorkerRead } from "../api/generated/client";

export function getWorkerShortName(worker: WorkerBrief | WorkerRead | null) {
  if (!worker) {
    return "Немає";
  }

  if (worker === undefined || worker.second_name === undefined) {
    console.error(worker);
    return;
  }

  return `${worker.first_name} ${worker.second_name[0]}.`;
}

export function getWorkerWithLogin(worker: WorkerRead) {
  return `${worker.first_name} ${worker.second_name} (${worker.account?.login || "Без акаунта"})`;
}
