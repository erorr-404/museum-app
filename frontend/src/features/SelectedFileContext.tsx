import { createContext, type Dispatch } from "react";
import type { FileRead } from "../api/generated/client";

type SelectedFileContext = {
  selectedFile: FileRead | null;
  setSelectedFile: Dispatch<React.SetStateAction<FileRead | null>>;
  refreshFiles: () => void;
};

export const SelectedFileContext = createContext<SelectedFileContext | null>(
  null,
);
