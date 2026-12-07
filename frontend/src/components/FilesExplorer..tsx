import { useContext, useEffect, useState } from "react";
import { AppContext } from "../features/AppContext";
import type { FilesPage } from "../api/generated/client";
import FileBrief from "./FileBrief";
import { SelectedFileContext } from "../features/SelectedFileContext";

type FilesExplorerProps = {
  mime?: string[] | undefined;
  uploaded_by?: number[] | undefined;
  original_name?: string | null | undefined;
  is_public?: boolean | null | undefined;
  size_bytes_min?: number | null | undefined;
  size_bytes_max?: number | null | undefined;
  uploaded_at_min?: string | null | undefined;
  uploaded_at_max?: string | null | undefined;
  page?: number | undefined;
  page_size?: number | undefined;
  sort?: "id" | "name" | "uploaded_at" | "size" | undefined;
  direction?: "asc" | "desc" | undefined;
};

function FilesExplorer(filters: FilesExplorerProps) {
  const context = useContext(AppContext);
  if (!context) throw new Error("AppContext is missing.");
  const { api } = context;

  const [files, setFiles] = useState<FilesPage | null>(null);

  useEffect(() => {
    const getFiles = async () => {
      try {
        const files = await api.get("/api/staff/files", { query: filters });
        setFiles(files);
      } catch (error) {
        console.error(error);
      }
    };

    getFiles();
  }, [filters]);

  if (!files) {
    return <p className="m-5">Файли ще не завантажились або їх немає.</p>;
  }

  return (
    <div className="m-5 flex flex-row gap-5 flex-wrap">
      {files?.items.map((file) => (
        <FileBrief file={file} />
      ))}
    </div>
  );
}

export default FilesExplorer;
