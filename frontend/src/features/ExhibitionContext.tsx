import { createContext, type Dispatch } from "react";
import type { ExhibitionRead } from "../api/generated/client";

type ExhibitionContext = {
  selectedExhibition: ExhibitionRead | null;
  setSelectedExhibition: Dispatch<React.SetStateAction<ExhibitionRead | null>>;
  updateExhibition: (exhibition: ExhibitionRead) => void;
  removeExhibition: (exhibitionId: number) => void;
};

export const ExhibitionContext = createContext<ExhibitionContext | null>(null);
