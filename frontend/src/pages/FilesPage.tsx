import { useContext, useEffect, useState } from "react";
import FilesExplorer from "../components/Files/FilesExplorer.";
import { H1, H4 } from "../components/Layout/Headers";
import Input from "../components/Input";
import Main from "../components/Main";
import Select from "../components/Select";
import { AppContext } from "../features/AppContext";
import type { AccountRead, FileRead, FilesPage } from "../api/generated/client";
import Button from "../components/Button";
import Card from "../components/Card";
import FileInfo from "../components/Files/FileInfo";
import { SelectedFileContext } from "../features/SelectedFileContext";

type SortWithDirection = {
  sort: "id" | "name" | "uploaded_at" | "size";
  direction?: "asc" | "desc";
};

function inputToSortAndDirection(combinedSort: string): SortWithDirection {
  switch (combinedSort) {
    case "name":
      return { sort: "name", direction: "asc" };

    case "name-rev":
      return { sort: "name", direction: "desc" };

    case "size":
      return { sort: "size", direction: "asc" };

    case "size-rev":
      return { sort: "size", direction: "desc" };

    case "date":
      return { sort: "uploaded_at", direction: "asc" };

    case "date-rev":
      return { sort: "uploaded_at", direction: "desc" };

    default:
      return { sort: "name", direction: "asc" };
  }
}

function toIsoDateTime(value: string): string | null {
  if (!value) return null;

  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

function FilesHTMLPage() {
  const context = useContext(AppContext);
  if (!context) throw new Error("AppContext is missing.");
  const { api } = context;

  const [files, setFiles] = useState<FilesPage | null>(null);
  const [accounts, setAccounts] = useState<AccountRead[]>([]);
  const [fileName, setFileName] = useState("");
  const [visibility, setVisibility] = useState("both");
  const [uploaderId, setUploaderId] = useState("");
  const [minSize, setMinSize] = useState("");
  const [maxSize, setMaxSize] = useState("");
  const [minDatetime, setMinDatetime] = useState("");
  const [maxDatetime, setMaxDatetime] = useState("");
  const [pageNumber, setPageNumber] = useState("1");
  const [sort, setSort] = useState("name");

  const [selectedFile, setSelectedFile] = useState<FileRead | null>(null);

  useEffect(() => {
    const getFiles = async () => {
      try {
        const files = await api.get("/api/staff/files", { query: {} });
        setFiles(files);
      } catch (error) {
        console.error(error);
      }
    };

    getFiles();
  }, []);

  useEffect(() => {
    const getAccounts = async () => {
      try {
        const accounts = await api.get("/api/staff/accounts/");
        setAccounts(accounts.items);
      } catch (error) {
        console.error(error);
      }
    };

    getAccounts();
  }, []);

  async function handleFileSubmit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);

    const file = formData.get("file");
    if (!(file instanceof File) || file.size === 0) return;

    const title = String(formData.get("title") ?? "").trim();
    const isPublic = formData.get("is_public") === "true";

    try {
      const response = await api.post("/api/staff/files/image", {
        body: {
          file: file as unknown as string, // TODO: fix that in future
          title: title || null,
          is_public: isPublic,
        },
        validate: "output",
        withResponse: true,
      });

      if (response.ok) {
        alert("Файл завантажено.");
        event.currentTarget.reset(); // очищення полів форми
        // TODO: update file list
        return;
      }

      alert("Помилка завантаження файлу");
      console.warn(response);
    } catch (error) {
      alert("Помилка завантаження файлу.");
      console.error(error);
    }
  }

  return (
    <SelectedFileContext value={{ selectedFile, setSelectedFile }}>
      <div className="grid grid-cols-[3fr_1fr]">
        <H1 className="col-span-2">Файли</H1>
        <Main className="min-w-0 mr-0">
          <Card className="flex flex-row justify-between items-center m-5 mt-0">
            <H4 className="ml-10">Завантажити файл</H4>
            <form
              className="flex flex-row justify-start items-end gap-5"
              onSubmit={handleFileSubmit}
            >
              <Input
                label="Оберіть файл"
                type="file"
                id="input-file"
                name="file"
                required
              />
              <Input label="Підпис" type="text" id="file-title" name="title" />
              <Select
                label="Доступність"
                id="file-public"
                name="is_public"
                required
              >
                <option value="false">Приватний</option>
                <option value="true">Публічний</option>
              </Select>
              <Button type="submit">Надіслати</Button>
            </form>
          </Card>
          <Card className="flex flex-row gap-5 mx-5 items-start justify-center ">
            <H4 className="my-auto mr-auto ml-10">Пошук файлів</H4>
            <Input
              type="text"
              id="file-name-filter"
              label="Назва"
              value={fileName}
              onChange={(event) => setFileName(event.target.value)}
            />
            <div className="flex flex-col gap-4">
              <Select
                label="Конфіденційність"
                id="visibility-select"
                value={visibility}
                onChange={(event) => setVisibility(event.target.value)}
              >
                <option value="both">Обидва</option>
                <option value="public">Публічний</option>
                <option value="private">Конфіденційні</option>
              </Select>
              <Select
                id="uploader-select"
                label="Власник"
                value={uploaderId}
                onChange={(event) => setUploaderId(event.target.value)}
              >
                <option value="">Усі власники</option>
                {accounts.map((account) => (
                  <option key={account.id} value={account.id}>
                    {account.login} ({account.worker.first_name}{" "}
                    {account.worker.second_name[0]}.)
                  </option>
                ))}
              </Select>
            </div>
            <div className="flex flex-col gap-4">
              <Input
                min={0}
                type="number"
                id="min-size"
                label="Мінімальний розмір (в байтах)"
                value={minSize}
                onChange={(event) => setMinSize(event.target.value)}
              />
              <Input
                min={0}
                type="number"
                id="max-size"
                label="Максимальний розмір (в байтах)"
                value={maxSize}
                onChange={(event) => setMaxSize(event.target.value)}
              />
            </div>
            <div className="flex flex-col gap-4">
              <Input
                type="datetime-local"
                id="min-datetime"
                label="Завантажено з"
                value={minDatetime}
                onChange={(event) => setMinDatetime(event.target.value)}
              />
              <Input
                type="datetime-local"
                id="max-datetime"
                label="Завантажено по"
                value={maxDatetime}
                onChange={(event) => setMaxDatetime(event.target.value)}
              />
            </div>
            <div className="flex flex-col gap-4">
              <Input
                value={pageNumber}
                onChange={(event) => setPageNumber(event.target.value)}
                type="number"
                min={1}
                max={(files?.total || 0) / (files?.page_size || 1)}
                id="page-number"
                label="Сторінка"
              />
              <Select
                id="sort-select"
                label="Сортування"
                value={sort}
                onChange={(event) => setSort(event.target.value)}
              >
                <option value="name">Назва А-Я</option>
                <option value="name-rev">Назва Я-А</option>
                <option value="size">Розмір (спочатку малі)</option>
                <option value="size-rev">Розмір (спочатку великі)</option>
                <option value="date">Дата (спочатку нові)</option>
                <option value="date-rev">Дата (спочатку старі) </option>
              </Select>
            </div>
          </Card>
          <FilesExplorer
            uploaded_by={uploaderId ? [Number(uploaderId)] : []}
            original_name={fileName.trim() || null}
            is_public={visibility === "both" ? null : visibility === "public"}
            size_bytes_min={minSize === "" ? null : Number(minSize)}
            size_bytes_max={maxSize === "" ? null : Number(maxSize)}
            uploaded_at_min={toIsoDateTime(minDatetime)}
            uploaded_at_max={toIsoDateTime(maxDatetime)}
            page={Math.max(1, Math.floor(Number(pageNumber) || 1))}
            page_size={30}
            sort={inputToSortAndDirection(sort).sort}
            direction={inputToSortAndDirection(sort).direction}
          />
        </Main>
        <FileInfo className="min-w-0 h-max" />
      </div>
    </SelectedFileContext>
  );
}

export default FilesHTMLPage;
