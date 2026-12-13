import { useContext, useEffect, useState, type FormEvent } from "react";
import type {
  ExhibitRead,
  HallRead,
  WorkerRead,
} from "../api/generated/client";
import Button from "../components/Button";
import Card from "../components/Card";
import ExhibitAddForm from "../components/Exhibits/ExhibitAddForm";
import ExhibitBrief from "../components/Exhibits/ExhibitBrief";
import Input from "../components/Input";
import { H1, H4 } from "../components/Layout/Headers";
import Main from "../components/Main";
import Select from "../components/Select";
import { AppContext } from "../features/AppContext";
import { ExhibitContext } from "../features/ExhibitContext";
import ExhibitFullInfo from "../components/Exhibits/ExhibitFullInfo";

const PAGE_SIZE = 20;

type Sort = "name" | "period" | "condition" | "hall_id";
type Direction = "asc" | "desc";

type Filters = {
  name?: string;
  description?: string;
  period?: string;
  condition?: ExhibitRead["condition"];
  hall_id?: number;
  responsible_id?: number;
};

type Search = {
  filters: Filters;
  sort: Sort;
  direction: Direction;
};

const EMPTY_SEARCH: Search = {
  filters: {},
  sort: "name",
  direction: "asc",
};

function ExhibitsPage() {
  const context = useContext(AppContext);
  if (!context) throw new Error("AppContext is missing.");
  const { api } = context;

  const [exhibits, setExhibits] = useState<ExhibitRead[]>([]);
  const [selectedExhibit, setSelectedExhibit] = useState<ExhibitRead | null>(
    null,
  );
  const [halls, setHalls] = useState<HallRead[]>([]);
  const [workers, setWorkers] = useState<WorkerRead[]>([]);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [period, setPeriod] = useState("");
  const [condition, setCondition] = useState("");
  const [hallId, setHallId] = useState("");
  const [responsibleId, setResponsibleId] = useState("");
  const [sort, setSort] = useState<Sort>("name");
  const [direction, setDirection] = useState<Direction>("asc");
  const [search, setSearch] = useState<Search>(EMPTY_SEARCH);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);

  const [searchError, setSearchError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    const loadLookups = async () => {
      try {
        const [hallList, workerList] = await Promise.all([
          api.get("/api/staff/halls/"),
          api.get("/api/staff/workers/"),
        ]);
        if (cancelled) return;
        setHalls(hallList);
        setWorkers(workerList);
      } catch (error) {
        if (cancelled) return;
        console.error("Failed to load exhibit search options:", error);
        setSearchError("Не вдалося завантажити списки залів і працівників.");
      }
    };

    void loadLookups();
    return () => {
      cancelled = true;
    };
  }, [api]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setSearchError("");

    const loadExhibits = async () => {
      try {
        const result = await api.get("/api/staff/exhibits/", {
          query: {
            ...search.filters,
            page,
            page_size: PAGE_SIZE,
            sort: search.sort,
            direction: search.direction,
          },
        });
        if (cancelled) return;
        setExhibits(result.items);
        setTotal(result.total);
        setSelectedExhibit((selected) =>
          selected
            ? (result.items.find((item) => item.id === selected.id) ?? null)
            : null,
        );
      } catch (error) {
        if (cancelled) return;
        console.error("Failed to search exhibits:", error);
        setExhibits([]);
        setTotal(0);
        setSearchError("Не вдалося завантажити експонати. Спробуйте ще раз.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    void loadExhibits();
    return () => {
      cancelled = true;
    };
  }, [api, page, refreshKey, search]);

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const parsedHallId = hallId === "" ? undefined : Number(hallId);
    const parsedResponsibleId =
      responsibleId === "" ? undefined : Number(responsibleId);

    if (
      (parsedHallId !== undefined &&
        (!Number.isSafeInteger(parsedHallId) || parsedHallId < 0)) ||
      (parsedResponsibleId !== undefined &&
        (!Number.isSafeInteger(parsedResponsibleId) || parsedResponsibleId < 0))
    ) {
      setSearchError("Оберіть коректні значення для залу та відповідального.");
      return;
    }

    const filters: Filters = {};
    if (name.trim()) filters.name = name.trim();
    if (description.trim()) filters.description = description.trim();
    if (period.trim()) filters.period = period.trim();
    if (condition) filters.condition = condition as ExhibitRead["condition"];
    if (parsedHallId !== undefined) filters.hall_id = parsedHallId;
    if (parsedResponsibleId !== undefined)
      filters.responsible_id = parsedResponsibleId;

    setSearchError("");
    setPage(1);
    setSearch({ filters, sort, direction });
    setSelectedExhibit(null);
  }

  function clearSearch() {
    setName("");
    setDescription("");
    setPeriod("");
    setCondition("");
    setHallId("");
    setResponsibleId("");
    setSort("name");
    setDirection("asc");
    setSearchError("");
    setPage(1);
    setSearch(EMPTY_SEARCH);
    setSelectedExhibit(null);
  }

  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));

  function updateExhibit(exhibit: ExhibitRead) {
    setExhibits((current) =>
      current.map((item) => (item.id === exhibit.id ? exhibit : item)),
    );
    setSelectedExhibit(exhibit);
    setRefreshKey((current) => current + 1);
  }

  function removeExhibit(exhibitId: number) {
    setExhibits((current) => current.filter((item) => item.id !== exhibitId));
    setSelectedExhibit((current) =>
      current?.id === exhibitId ? null : current,
    );
    const nextTotal = Math.max(0, total - 1);
    const nextPageCount = Math.max(1, Math.ceil(nextTotal / PAGE_SIZE));
    setTotal(nextTotal);
    if (page > nextPageCount) setPage(nextPageCount);
    setRefreshKey((current) => current + 1);
  }

  return (
    <ExhibitContext
      value={{
        selectedExhibit,
        setSelectedExhibit,
        updateExhibit,
        removeExhibit,
      }}
    >
      <Main className="grid grid-cols-[3fr_1fr]">
        <H1 className="my-5 col-span-2">Експонати</H1>
        <ExhibitAddForm
          halls={halls}
          workers={workers}
          onCreated={() => {
            setPage(1);
            setRefreshKey((current) => current + 1);
          }}
        />
        <Card className="col-span-2 flex flex-col">
          <H4 className="mb-5">Пошук</H4>
          <form onSubmit={submitSearch}>
            <div className="grid grid-cols-8 gap-3">
              <Input
                id="exhibit-name-search"
                label="Назва"
                value={name}
                onChange={(event) => setName(event.target.value)}
              />
              <Input
                id="exhibit-description-search"
                label="Опис"
                value={description}
                onChange={(event) => setDescription(event.target.value)}
              />
              <Input
                id="exhibit-period-search"
                label="Період"
                value={period}
                onChange={(event) => setPeriod(event.target.value)}
              />
              <Select
                id="exhibit-condition-search"
                label="Стан"
                value={condition}
                onChange={(event) => setCondition(event.target.value)}
              >
                <option value="">Усі стани</option>
                <option value="Потребує реставрації">
                  Потребує реставрації
                </option>
                <option value="Задовільний">Задовільний</option>
                <option value="Хороший">Хороший</option>
                <option value="Відмінний">Відмінний</option>
              </Select>
              <Select
                id="exhibit-hall-search"
                label="Зал"
                value={hallId}
                onChange={(event) => setHallId(event.target.value)}
              >
                <option value="">Усі зали</option>
                {halls.map((hall) => (
                  <option key={hall.id} value={hall.id}>
                    {hall.name}
                  </option>
                ))}
              </Select>
              <Select
                id="exhibit-responsible-search"
                label="Відповідальний"
                value={responsibleId}
                onChange={(event) => setResponsibleId(event.target.value)}
              >
                <option value="">Усі працівники</option>
                {workers.map((worker) => (
                  <option key={worker.id} value={worker.id}>
                    {worker.first_name} {worker.second_name}
                  </option>
                ))}
              </Select>
              <Select
                id="exhibit-sort-search"
                label="Сортування"
                value={sort}
                onChange={(event) => setSort(event.target.value as Sort)}
              >
                <option value="name">Назва</option>
                <option value="period">Період</option>
                <option value="condition">Стан</option>
                <option value="hall_id">Зал</option>
              </Select>
              <Select
                id="exhibit-sort-direction"
                label="Порядок"
                value={direction}
                onChange={(event) =>
                  setDirection(event.target.value as Direction)
                }
              >
                <option value="asc">За зростанням</option>
                <option value="desc">За спаданням</option>
              </Select>
            </div>

            {searchError && (
              <p className="mt-3 text-sm text-rose-600" role="alert">
                {searchError}
              </p>
            )}

            <div className="mt-5 flex flex-wrap gap-3">
              <Button type="submit">Знайти експонати</Button>
              <Button type="button" variant="secondary" onClick={clearSearch}>
                Очистити фільтри
              </Button>
            </div>
          </form>
        </Card>

        <div>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
            <span className="ml-5 mb-0 text-sm text-slate-600 ">
              Результати: {total}
            </span>
            <div className="flex items-center gap-2 text-sm text-slate-600">
              <span>
                Сторінка {page} з {pageCount}
              </span>
              <Button
                size="sm"
                variant="secondary"
                disabled={page <= 1 || loading}
                onClick={() => setPage((current) => Math.max(1, current - 1))}
              >
                Попередня
              </Button>
              <Button
                size="sm"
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

          {loading ? (
            <p className="py-8 text-center text-slate-600" role="status">
              Завантаження експонатів…
            </p>
          ) : searchError && exhibits.length === 0 ? (
            <p className="py-8 text-center text-slate-600" role="status">
              Результати не завантажені. Перевірте повідомлення біля фільтрів.
            </p>
          ) : exhibits.length === 0 ? (
            <p className="py-8 text-center text-slate-600">
              За цими фільтрами експонатів не знайдено.
            </p>
          ) : (
            <div className="grid grid-cols-5">
              {exhibits.map((exhibit) => (
                <ExhibitBrief
                  key={exhibit.id}
                  exhibit={exhibit}
                  isSelected={selectedExhibit?.id === exhibit.id}
                  onSelect={() => setSelectedExhibit(exhibit)}
                />
              ))}
            </div>
          )}
        </div>

        <aside>
          <ExhibitFullInfo
            className="sticky top-5"
            halls={halls}
            workers={workers}
          />
        </aside>
      </Main>
    </ExhibitContext>
  );
}

export default ExhibitsPage;
