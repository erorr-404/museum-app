import { createContext, type Dispatch } from "react";
import type { FileRead } from "../api/generated/client";

type SelectedFileContext = {
  selectedFile: FileRead | null;
  setSelectedFile: Dispatch<React.SetStateAction<FileRead | null>>;
};

export const SelectedFileContext = createContext<SelectedFileContext | null>(
  null,
);
