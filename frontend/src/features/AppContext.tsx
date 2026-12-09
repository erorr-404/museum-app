import { createContext, type Dispatch, type SetStateAction } from "react";
import { AccountRead, ApiClient, WorkerRead } from "../api/generated/client";

type AppContextType = {
  api: ApiClient;

  currentAccount: AccountRead | null;
  setCurrentAccount: Dispatch<SetStateAction<AccountRead | null>>;
  authStatus: "loading" | "authenticated" | "unauthenticated";
  setAuthStatus: Dispatch<
    SetStateAction<"loading" | "authenticated" | "unauthenticated">
  >;

  currentWorker: WorkerRead | null;
  setCurrentWorker: Dispatch<SetStateAction<WorkerRead | null>>;
  workerStatus: "idle" | "loading" | "loaded" | "error";
};

export const AppContext = createContext<AppContextType | null>(null);
