import { createContext, type Dispatch, type SetStateAction } from "react";
import type { ExhibitRead } from "../api/generated/client";

type ExhibitContextType = {
  selectedExhibit: ExhibitRead | null;
  setSelectedExhibit: Dispatch<SetStateAction<ExhibitRead | null>>;
  updateExhibit: (exhibit: ExhibitRead) => void;
  removeExhibit: (exhibitId: number) => void;
};

export const ExhibitContext = createContext<ExhibitContextType | null>(null);
