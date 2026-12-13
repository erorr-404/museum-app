import { useContext } from "react";
import { SelectedFileContext } from "../../features/SelectedFileContext";
import Card from "../Card";
import { H3, H6 } from "../Layout/Headers";
import Button from "../Button";
import { AppContext } from "../../features/AppContext";

type FileInfoProps = {
  className: string;
};

function FileInfo({ className }: FileInfoProps) {
  const selectedFileContext = useContext(SelectedFileContext);
  if (!selectedFileContext) throw new Error("SelectedFileContext is missing.");
  const { selectedFile, setSelectedFile, refreshFiles } = selectedFileContext;

  const context = useContext(AppContext);
  if (!context) throw new Error("AppContext is missing.");
  const { api } = context;

  if (!selectedFile) {
    return (
      <Card className={`m-7 ${className}`}>
        <H3>Файл не обрано</H3>
      </Card>
    );
  }

  async function updateFile() {
    if (!selectedFile?.id) {
      return;
    }

    try {
      const response = await api.patch("/api/staff/files/{id}/visibility", {
        path: { id: selectedFile?.id },
        body: { is_public: !selectedFile?.is_public },
        withResponse: true,
      });

      if (response.ok) {
        setSelectedFile((file) =>
          file ? { ...file, is_public: response.data.is_public } : file,
        );
        refreshFiles();
        if (response.data.is_public) {
          alert("Файл зроблено публічним.");
        } else {
          alert("Файл зроблено приватним.");
        }
        return;
      }

      if (response.status === 404) {
        alert("Файлу не існує.");
        return;
      }

      if (response.status === 403) {
        alert("У вас немає прав на це.");
        return;
      }

      console.error("Unhandled status code:", response);
    } catch (error) {
      console.error(error);
    }
  }

  async function deleteFile() {
    if (!selectedFile?.id) {
      return;
    }
    try {
      const response = await api.delete("/api/staff/files/{id}", {
        path: { id: selectedFile?.id },
        withResponse: true,
      });

      if (response.ok) {
        alert("Файл видалено.");
        setSelectedFile(null);
        refreshFiles();
        return;
      }

      if (response.status === 404) {
        alert("Файлу не існує.");
        return;
      }

      if (response.status === 403) {
        alert("У вас немає прав на це.");
        return;
      }

      if (response.status === 409) {
        alert("Не можна видалити файл, який десь використовується.");
        return;
      }

      console.error("Unhandled status code:", response);
    } catch (error) {
      console.error(error);
    }
  }

  return (
    <Card className={`m-7 ${className}`}>
      <H3>Інформація про файл</H3>
      <img
        className="my-5 max-h-100 mx-auto"
        src={selectedFileContext?.selectedFile?.url}
        alt={selectedFile.original_name}
      />
      <H6 className="my-5"> {selectedFile.original_name} </H6>
      <p>
        {" "}
        <strong>Розмір:</strong> {selectedFile.size_bytes} байтів{" "}
      </p>
      <p>
        {" "}
        <strong>Завантажено:</strong> {selectedFile.uploaded_at}{" "}
      </p>
      <p>
        <strong>Завантажив:</strong>{" "}
        {selectedFile.uploaded_by.worker.first_name}{" "}
        {selectedFile.uploaded_by.worker.second_name}
      </p>
      <p>
        {" "}
        <strong>Доступність: </strong>
        {selectedFile.is_public ? (
          <span className="bg-orange-400 text-white font-extrabold px-1 py-0.5 my-2 rounded">
            Публічний
          </span>
        ) : (
          <span className="bg-green-500 text-white font-extrabold px-1 py-0.5 my-2 rounded">
            Приватний
          </span>
        )}
      </p>
      <div className="flex flex-row justify-between gap-5 mt-5">
        <Button onClick={updateFile}>
          {selectedFile.is_public ? "Зробити приватним" : "Зробити публічним"}
        </Button>
        <Button onClick={deleteFile} color="red">
          Видалити
        </Button>
      </div>
    </Card>
  );
}

export default FileInfo;
