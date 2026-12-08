import { createContext, type Dispatch } from "react";
import type { HallRead } from "../api/generated/client";

type HallContext = {
  selectedHall: HallRead | null;
  setSelectedHall: Dispatch<React.SetStateAction<HallRead | null>>;
  updateHall: (hall: HallRead) => void;
  removeHall: (hallId: number) => void;
};

export const HallContext = createContext<HallContext | null>(null);
