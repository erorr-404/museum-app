import { useContext, useEffect, useState } from "react";
import { AppContext } from "../../features/AppContext";
import type { FilesPage } from "../../api/generated/client";
import FileBrief from "./FileBrief";

type FilesExplorerProps = {
  refreshKey?: number;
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
  const {
    refreshKey = 0,
    mime,
    uploaded_by,
    original_name,
    is_public,
    size_bytes_min,
    size_bytes_max,
    uploaded_at_min,
    uploaded_at_max,
    page,
    page_size,
    sort,
    direction,
  } = filters;

  useEffect(() => {
    const getFiles = async () => {
      try {
        const files = await api.get("/api/staff/files", {
          query: {
            mime,
            uploaded_by,
            original_name,
            is_public,
            size_bytes_min,
            size_bytes_max,
            uploaded_at_min,
            uploaded_at_max,
            page,
            page_size,
            sort,
            direction,
          },
        });
        setFiles(files);
      } catch (error) {
        console.error(error);
      }
    };

    getFiles();
  }, [
    api,
    refreshKey,
    mime,
    uploaded_by,
    original_name,
    is_public,
    size_bytes_min,
    size_bytes_max,
    uploaded_at_min,
    uploaded_at_max,
    page,
    page_size,
    sort,
    direction,
  ]);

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
