import { createContext } from "react";
import { ApiClient, createApiClient } from "../api/generated/client";
import { fetchApi } from "../api/generated/api.client";

type AppContextType = {
  api: ApiClient;
};

export const AppContext = createContext<AppContextType>({
  api: createApiClient({ fetch: fetchApi }, "http://127.0.0.1:8080"),
});
