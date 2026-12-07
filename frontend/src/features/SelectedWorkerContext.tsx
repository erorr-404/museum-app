import { createContext, type Dispatch } from "react";
import type { WorkerRead } from "../api/generated/client";

type SelectedWorkerContext = {
  selectedWorker: WorkerRead | null;
  setSelectedWorker: Dispatch<React.SetStateAction<WorkerRead | null>>;
  updateWorker: (worker: WorkerRead) => void;
  removeWorker: (workerId: number) => void;
};

export const SelectedWorkerContext =
  createContext<SelectedWorkerContext | null>(null);
