import { createContext, type Dispatch } from "react";
import type {
  ExhibitRead,
  ExhibitionRead,
  FinanceStatistics,
  HallRead,
  SalesDynamics,
  WorkerRead,
} from "../api/generated/client";

type StatisticsContext = {
  workers: WorkerRead[];
  exhibits: ExhibitRead[];
  halls: HallRead[];
  exhibitions: ExhibitionRead[];
  lastFinanceStats: FinanceStatistics | null;
  setLastFinanceStats: Dispatch<React.SetStateAction<FinanceStatistics | null>>;
  salesDynamics: SalesDynamics | null;
  setSalesDynamics: Dispatch<React.SetStateAction<SalesDynamics | null>>;
};

export const StatisticsContext = createContext<StatisticsContext | null>(null);
