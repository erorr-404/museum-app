import { useContext, useEffect, useState, type FormEvent } from "react";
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
import TextArea from "../components/TextArea";

const PAGE_SIZE = 20;

type ResponsibleWorkerSelectProps = SelectProps & {
  allWorkers: WorkerRead[] | WorkerBrief[];
  nullable?: boolean;
  emptyLabel?: string;
};

function ResponsibleWorkerSelect({
  id,
  allWorkers,
  nullable = true,
  emptyLabel = "Немає",
  value,
  label,
  onChange,
}: ResponsibleWorkerSelectProps) {
  return (
    <Select label={label} id={id} value={value} onChange={onChange}>
      {nullable && <option value="-1">{emptyLabel}</option>}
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

type ExhibitionSort = "title" | "start_date" | "end_date" | "responsible_id";
type ExhibitionDirection = "asc" | "desc";
type SortOption =
  | "start_date-desc"
  | "start_date-asc"
  | "title-asc"
  | "title-desc";

type ExhibitionFilters = {
  title?: string;
  description?: string;
  start_date?: string;
  end_date?: string;
  responsible_id?: number;
};

type ExhibitionSearch = {
  filters: ExhibitionFilters;
  sort: ExhibitionSort;
  direction: ExhibitionDirection;
};

const EMPTY_SEARCH: ExhibitionSearch = {
  filters: {},
  sort: "start_date",
  direction: "desc",
};

function ExhibitionsPage() {
  const context = useContext(AppContext);
  if (!context) throw new Error("AppContext is missing.");
  const { api } = context;

  const [loadedExhibitions, setLoadedExhibition] =
    useState<ExhibitionPage | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchError, setSearchError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  const [selectedExhibition, setSelectedExhibition] =
    useState<ExhibitionRead | null>(null);

  const [workers, setWorkers] = useState<WorkerRead[]>([]);
  const [photos, setPhotos] = useState<FileRead[]>([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [responsibleId, setResponsibleId] = useState("-1");
  const [photoId, setPhotoId] = useState("-1");
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState("");
  const [createSuccess, setCreateSuccess] = useState("");

  const [filterTitle, setFilterTitle] = useState("");
  const [filterDescription, setFilterDescription] = useState("");
  const [filterStartDate, setFilterStartDate] = useState("");
  const [filterEndDate, setFilterEndDate] = useState("");
  const [filterResponsibleId, setFilterResponsibleId] = useState("-1");
  const [sortOption, setSortOption] = useState<SortOption>("start_date-desc");
  const [search, setSearch] = useState<ExhibitionSearch>(EMPTY_SEARCH);
  const [page, setPage] = useState(1);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setSearchError("");

    const getExhibitions = async () => {
      try {
        const exhibitions = await api.get("/api/staff/exhibitions/", {
          query: {
            ...search.filters,
            page,
            page_size: PAGE_SIZE,
            sort: search.sort,
            direction: search.direction,
          },
        });
        if (cancelled) return;
        setLoadedExhibition(exhibitions);
        setSelectedExhibition((selected) =>
          selected
            ? (exhibitions.items.find((item) => item.id === selected.id) ??
              null)
            : null,
        );
      } catch (error) {
        if (cancelled) return;
        console.error(error);
        setLoadedExhibition(null);
        setSearchError("Не вдалося завантажити виставки. Спробуйте ще раз.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    void getExhibitions();
    return () => {
      cancelled = true;
    };
  }, [api, page, refreshKey, search]);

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
    Math.ceil((loadedExhibitions?.total ?? 0) / PAGE_SIZE),
  );

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const parsedResponsibleId =
      filterResponsibleId === "-1" ? undefined : Number(filterResponsibleId);
    if (
      parsedResponsibleId !== undefined &&
      (!Number.isSafeInteger(parsedResponsibleId) || parsedResponsibleId < 0)
    ) {
      setSearchError("Оберіть коректного відповідального.");
      return;
    }

    const filters: ExhibitionFilters = {};
    if (filterTitle.trim()) filters.title = filterTitle.trim();
    if (filterDescription.trim())
      filters.description = filterDescription.trim();
    if (filterStartDate) filters.start_date = filterStartDate;
    if (filterEndDate) filters.end_date = filterEndDate;
    if (parsedResponsibleId !== undefined)
      filters.responsible_id = parsedResponsibleId;

    const [sort, direction] = sortOption.split("-") as [
      ExhibitionSort,
      ExhibitionDirection,
    ];
    setSearchError("");
    setPage(1);
    setSearch({ filters, sort, direction });
    setSelectedExhibition(null);
  }

  function clearSearch() {
    setFilterTitle("");
    setFilterDescription("");
    setFilterStartDate("");
    setFilterEndDate("");
    setFilterResponsibleId("-1");
    setSortOption("start_date-desc");
    setSearchError("");
    setPage(1);
    setSearch(EMPTY_SEARCH);
    setSelectedExhibition(null);
  }

  function onRemoveExhibition(exhibitionId: number) {
    const nextTotal = Math.max(0, (loadedExhibitions?.total ?? 0) - 1);
    const nextPageCount = Math.max(1, Math.ceil(nextTotal / PAGE_SIZE));
    setLoadedExhibition((current) =>
      current
        ? {
            ...current,
            items: current.items.filter((item) => item.id !== exhibitionId),
            total: nextTotal,
          }
        : current,
    );
    if (page > nextPageCount) setPage(nextPageCount);
    setSelectedExhibition((current) =>
      current?.id === exhibitionId ? null : current,
    );
    setRefreshKey((current) => current + 1);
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
    setRefreshKey((current) => current + 1);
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
          description: description.trim(),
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
      setSelectedExhibition(exhibition);
      setPage(1);
      setRefreshKey((current) => current + 1);
      setTitle("");
      setDescription("");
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
        <Card className="col-span-2 flex flex-col gap-5">
          <H3>Додати виставку</H3>
          <form
            onSubmit={createExhibition}
            className="grid grid-cols-1 items-end gap-3 md:grid-cols-3"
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
            <TextArea
              id="create-description-input"
              label="Опис"
              placeholder="Короткий опис виставки"
              maxLength={500}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              containerClassName="md:col-span-3"
            />
            <Button
              className="col-start-2"
              type="submit"
              color="green"
              disabled={creating}
            >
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
        <Card className="col-span-2 flex flex-col gap-5">
          <H3>Знайти виставки</H3>
          <form
            onSubmit={submitSearch}
            className="grid flex-1 grid-cols-1 items-end gap-3 md:grid-cols-4 xl:grid-cols-7"
          >
            <Input
              type="text"
              id="title-input"
              label="Назва"
              placeholder="Введіть назву"
              maxLength={150}
              value={filterTitle}
              onChange={(event) => setFilterTitle(event.target.value)}
            />
            <Input
              type="text"
              id="description-input"
              label="Опис"
              placeholder="Введіть опис"
              maxLength={500}
              value={filterDescription}
              onChange={(event) => setFilterDescription(event.target.value)}
            />
            <Input
              id="start-date-input"
              type="date"
              label="Початок"
              value={filterStartDate}
              onChange={(event) => setFilterStartDate(event.target.value)}
            />
            <Input
              id="end-date-input"
              type="date"
              label="Кінець"
              value={filterEndDate}
              onChange={(event) => setFilterEndDate(event.target.value)}
            />
            <ResponsibleWorkerSelect
              id="select-worker"
              allWorkers={workers}
              label="Відповідальний"
              emptyLabel="Усі відповідальні"
              value={filterResponsibleId}
              onChange={(event) => setFilterResponsibleId(event.target.value)}
            />
            <Select
              id="sort-select"
              label="Сортування"
              value={sortOption}
              onChange={(event) =>
                setSortOption(event.target.value as SortOption)
              }
            >
              <option value="start_date-desc">Початок (спочатку нові)</option>
              <option value="start_date-asc">Початок (спочатку старі)</option>
              <option value="title-asc">Назва (А-Я)</option>
              <option value="title-desc">Назва (Я-А)</option>
            </Select>
            <div className="flex gap-2">
              <Button type="submit" color="blue">
                Знайти
              </Button>
              <Button type="button" variant="secondary" onClick={clearSearch}>
                Очистити
              </Button>
            </div>
          </form>
        </Card>
        {searchError && (
          <p
            className="col-span-2 text-center text-sm text-rose-600"
            role="alert"
          >
            {searchError}
          </p>
        )}
        <div className="grid grid-cols-1 gap-3">
          {loading ? (
            <p className="py-8 text-center" role="status">
              Завантаження виставок…
            </p>
          ) : searchError ? (
            <p className="py-8 text-center">
              Не вдалося завантажити результати.
            </p>
          ) : loadedExhibitions?.items.length === 0 ? (
            <p>За цими фільтрами виставок не знайдено.</p>
          ) : (
            loadedExhibitions?.items.map((exhibition) => (
              <ExhibitionBrief key={exhibition.id} exhibition={exhibition} />
            ))
          )}
          <div className="flex items-center justify-between gap-3">
            <span>Результатів: {loadedExhibitions?.total ?? 0}</span>
            <div className="flex items-center gap-2">
              <span>
                Сторінка {page} з {pageCount}
              </span>
              <Button
                type="button"
                variant="secondary"
                disabled={page <= 1 || loading}
                onClick={() => setPage((current) => Math.max(1, current - 1))}
              >
                Попередня
              </Button>
              <Button
                type="button"
                variant="secondary"
                disabled={page >= pageCount || loading}
                onClick={() =>
                  setPage((current) => Math.min(pageCount, current + 1))
                }
              >
                Наступна
              </Button>
            </div>
          </div>
        </div>
        <ExhibitionFullInfo className="col-start-2" />
      </Main>
    </ExhibitionContext>
  );
}

export default ExhibitionsPage;
