import {
  useContext,
  useEffect,
  useState,
  type FormEvent,
} from "react";
import Card from "../components/Card";
import { H1, H3 } from "../components/Layout/Headers";
import Main from "../components/Main";
import { AppContext } from "../features/AppContext";
import {
  type WorkerRead,
  type ExhibitionPage,
  type WorkerBrief,
  FileRead,
  ExhibitionRead,
} from "../api/generated/client";
import ExhibitionBrief from "../components/Exhibitions/ExhibitionBrief";
import Input from "../components/Input";
import Select, { type SelectProps } from "../components/Select";
import { getWorkerShortName, getWorkerWithLogin } from "../features/helpers";
import Button from "../components/Button";
import { ExhibitionContext } from "../features/ExhibitionContext";
import ExhibitionFullInfo from "../components/Exhibitions/ExhibitionsFullInfo";

const PAGE_SIZE = 20;

type ResponsibleWorkerSelectProps = SelectProps & {
  allWorkers: WorkerRead[] | WorkerBrief[];
  nullable?: boolean;
};

function ResponsibleWorkerSelect({
  id,
  allWorkers,
  nullable = true,
  value,
  label,
  onChange,
}: ResponsibleWorkerSelectProps) {
  return (
    <Select label={label} id={id} value={value} onChange={onChange}>
      {nullable && <option value="-1">Немає</option>}
      {allWorkers.map((worker) => (
        <option key={worker.id} value={worker.id}>
          {"account" in worker
            ? getWorkerWithLogin(worker)
            : getWorkerShortName(worker)}
        </option>
      ))}
    </Select>
  );
}

type ImageSelectProps = SelectProps & {
  allPhotos: FileRead[];
  nullable?: boolean;
};

function ImageSelect({
  id,
  allPhotos,
  nullable = true,
  label = "Фото",
  value,
  onChange,
}: ImageSelectProps) {
  return (
    <Select label={label} id={id} value={value} onChange={onChange}>
      {nullable && <option value="-1">Немає</option>}
      {allPhotos.map((photo) => (
        <option value={photo.id}>{photo.original_name}</option>
      ))}
    </Select>
  );
}

function ExhibitionsPage() {
  const context = useContext(AppContext);
  if (!context) throw new Error("AppContext is missing.");
  const { api } = context;

  const [loadedExhibitions, setLoadedExhibition] =
    useState<ExhibitionPage | null>(null);

  const [selectedExhibition, setSelectedExhibition] =
    useState<ExhibitionRead | null>(null);

  const [workers, setWorkers] = useState<WorkerRead[]>([]);
  const [photos, setPhotos] = useState<FileRead[]>([]);
  const [title, setTitle] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [responsibleId, setResponsibleId] = useState("-1");
  const [photoId, setPhotoId] = useState("-1");
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState("");
  const [createSuccess, setCreateSuccess] = useState("");

  useEffect(() => {
    const getExhibitions = async () => {
      try {
        const exhibitions = await api.get("/api/staff/exhibitions/", {
          query: { page_size: PAGE_SIZE },
        });
        setLoadedExhibition(exhibitions);
      } catch (error) {
        console.error(error);
      }
    };

    getExhibitions();
  }, [api]);

  useEffect(() => {
    const getWorkers = async () => {
      try {
        const rawWorkers = await api.get("/api/staff/workers/");
        setWorkers(rawWorkers);
      } catch (error) {
        console.error(error);
      }
    };

    getWorkers();
  }, [api]);

  useEffect(() => {
    const getPhotos = async () => {
      try {
        const rawPhotos = await api.get("/api/staff/files", {
          query: { mime: ["image/png", "image/jpeg", "image/webp"] },
        });
        setPhotos(rawPhotos.items);
      } catch (error) {
        console.error(error);
      }
    };

    getPhotos();
  }, [api]);

  const pageCount = Math.max(
    1,
    Math.ceil(loadedExhibitions?.items.length ?? 1 / PAGE_SIZE),
  );

  function onRemoveExhibition(exhibitionId: number) {
    setLoadedExhibition((current) =>
      current
        ? {
            ...current,
            items: current.items.filter((item) => item.id !== exhibitionId),
            total: Math.max(0, current.total - 1),
          }
        : current,
    );
    setSelectedExhibition((current) =>
      current?.id === exhibitionId ? null : current,
    );
  }

  function onUpdateExhibition(exhibition: ExhibitionRead) {
    setLoadedExhibition((current) =>
      current
        ? {
            ...current,
            items: current.items.map((item) =>
              item.id === exhibition.id ? exhibition : item,
            ),
          }
        : current,
    );
    setSelectedExhibition(exhibition);
  }

  async function createExhibition(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setCreateError("");
    setCreateSuccess("");

    if (endDate < startDate) {
      setCreateError("Дата завершення має бути не раніше дати початку.");
      return;
    }

    setCreating(true);
    try {
      const response = await api.post("/api/staff/exhibitions/", {
        body: {
          title: title.trim(),
          start_date: startDate,
          end_date: endDate,
          responsible_id: responsibleId === "-1" ? null : Number(responsibleId),
          photo: photoId === "-1" ? null : Number(photoId),
        },
        withResponse: true,
      });

      if (!response.ok) {
        let err = "Не вдалося створити виставку.";

        switch (response.status) {
          case 403:
            err = "У вас немає дозволу створювати виставки.";
            break;

          case 409:
            err =
              "Не вдалось додати виставку. Можливо вже є виставка із таким ім'ям";
            break;

          case 500:
            err = "Помилка сервера. Зверніться до адміністратора.";
            break;

          case 422:
            err = "Перевірте введені дані.";
            break;

          default:
            break;
        }

        setCreateError(err);
        return;
      }

      const exhibition = response.data;
      setLoadedExhibition((current) =>
        current
          ? {
              ...current,
              items: [exhibition, ...current.items].slice(0, current.page_size),
              total: current.total + 1,
            }
          : { items: [exhibition], page: 1, page_size: PAGE_SIZE, total: 1 },
      );
      setSelectedExhibition(exhibition);
      setTitle("");
      setStartDate("");
      setEndDate("");
      setResponsibleId("-1");
      setPhotoId("-1");
      setCreateSuccess("Виставку створено.");
    } catch (error) {
      console.error(error);
      setCreateError("Під час створення виставки виникла помилка мережі.");
    } finally {
      setCreating(false);
    }
  }

  return (
    <ExhibitionContext
      value={{
        selectedExhibition,
        setSelectedExhibition,
        updateExhibition: onUpdateExhibition,
        removeExhibition: onRemoveExhibition,
      }}
    >
      <Main className="grid grid-cols-[2fr_1fr] gap-5 ">
        <H1 className="my-5 col-span-2">Виставки</H1>
        <Card className="col-span-2 flex flex-row gap-5 pl-10 items-center justify-between">
          <H3>Додати виставку</H3>
          <form
            onSubmit={createExhibition}
            className="flex flex-row gap-5 items-end"
          >
            <Input
              maxLength={150}
              id="create-title-input"
              label="Назва"
              placeholder="Введіть назву"
              required
              value={title}
              onChange={(event) => setTitle(event.target.value)}
            />
            <Input
              id="create-start-date-input"
              type="date"
              label="Початок"
              required
              value={startDate}
              onChange={(event) => setStartDate(event.target.value)}
            />
            <Input
              id="create-end-date-input"
              type="date"
              label="Кінець"
              required
              min={startDate || undefined}
              value={endDate}
              onChange={(event) => setEndDate(event.target.value)}
            />
            <ResponsibleWorkerSelect
              id="create-select-worker"
              allWorkers={workers}
              label="Відповідальний"
              value={responsibleId}
              onChange={(event) => setResponsibleId(event.target.value)}
            />
            <ImageSelect
              id="create-image-select"
              allPhotos={photos}
              value={photoId}
              onChange={(event) => setPhotoId(event.target.value)}
            />
            <Button type="submit" color="green" disabled={creating}>
              {creating ? "Додавання…" : "Додати"}
            </Button>
          </form>
        </Card>
        {(createError || createSuccess) && (
          <p
            role={createError ? "alert" : "status"}
            className={`col-span-2 text-sm text-center ${createError ? "text-rose-600" : "text-green-700"}`}
          >
            {createError || createSuccess}
          </p>
        )}
        <Card className="col-span-2 flex flex-row gap-5 pl-10 items-center justify-between">
          <H3>Знайти виставки</H3>
          <div className="flex flex-row gap-5 items-end">
            <Input
              type="text"
              id="title-input"
              label="Назва"
              placeholder="Введіть назву"
            />
            <Input id="start-date-input" type="date" label="Початок" />
            <Input id="end-date-input" type="date" label="Кінець" />
            <ResponsibleWorkerSelect
              id="select-worker"
              allWorkers={workers}
              label="Відповідальний"
            />
            <Select id="sort-select" label="Сортування">
              <option value="sort-new">Початок (спочатку нові)</option>
              <option value="sort-old">Початок (спочатку старі)</option>
              <option value="title-a-z">Назва (А-Я)</option>
              <option value="title-z-a">Назва (Я-А)</option>
            </Select>
            <Input
              value={loadedExhibitions?.page}
              label="Сторінка"
              type="number"
              id="page-input"
              min={1}
              max={pageCount}
            />
          </div>
        </Card>
        <div className="grid grid-cols-1">
          {loadedExhibitions?.items.length === 0 ? (
            <p>Експонати не завантажились</p>
          ) : (
            loadedExhibitions?.items.map((exhibition) => (
              <ExhibitionBrief key={exhibition.id} exhibition={exhibition} />
            ))
          )}
        </div>
        <ExhibitionFullInfo className="col-start-2" />
      </Main>
    </ExhibitionContext>
  );
}

export default ExhibitionsPage;
