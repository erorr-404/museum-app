import { useContext, useEffect, useState, type FormEvent } from "react";
import { AppContext } from "../features/AppContext";
import type { FileRead, HallRead, WorkerRead } from "../api/generated/client";
import { H1, H3 } from "../components/Layout/Headers";
import Card from "../components/Card";
import Main from "../components/Main";
import Input from "../components/Input";
import Select from "../components/Select";
import Button from "../components/Button";
import HallBrief from "../components/Halls/HallBrief";
import { HallContext } from "../features/SelectedHallContext";
import HallFullInfo from "../components/Halls/HallFullInfo";

function HallsPage() {
  const context = useContext(AppContext);
  if (!context) throw new Error("AppContext is missing.");
  const { api } = context;

  const [error, setError] = useState<string | null>(null);

  const [halls, setHalls] = useState<HallRead[]>([]);
  const [filteredHalls, setFilteredHalls] = useState<HallRead[]>([]);
  const [selectedHall, setSelectedHall] = useState<HallRead | null>(null);
  const [workers, setWorkers] = useState<WorkerRead[]>([]);
  const [photos, setPhotos] = useState<FileRead[]>([]);
  const [optionsLoading, setOptionsLoading] = useState(true);
  const [optionsError, setOptionsError] = useState("");
  const [search, setSearch] = useState("");
  const [responsibleFilter, setResponsibleFilter] = useState("all");
  const [sort, setSort] = useState("name-asc");
  const [newHallName, setNewHallName] = useState("");
  const [newHallDescription, setNewHallDescription] = useState("");
  const [newHallPhotoId, setNewHallPhotoId] = useState("");
  const [newHallResponsibleId, setNewHallResponsibleId] = useState("");
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState("");

  useEffect(() => {
    const getHalls = async () => {
      try {
        const response = await api.get("/api/staff/halls/", {
          withResponse: true,
        });

        if (!response.ok) {
          console.error(response);

          if ((response.status as number) === 403) {
            setError("Ви не маєте прав для цього.");
          }

          return;
        }

        setHalls(response.data as HallRead[]);
      } catch (error) {
        console.error(error);
        setError("Помилка мережі.");
      }
    };

    getHalls();
  }, [api]);

  useEffect(() => {
    let cancelled = false;

    async function loadOptions() {
      setOptionsLoading(true);
      try {
        const [workerItems, firstPhotoPage] = await Promise.all([
          api.get("/api/staff/workers/"),
          api.get("/api/staff/files", {
            query: {
              mime: ["image/jpeg", "image/png", "image/webp"],
              page: 1,
              page_size: 255,
              sort: "name",
              direction: "asc",
            },
          }),
        ]);

        const allPhotos = [...firstPhotoPage.items];
        const pageCount = Math.ceil(
          firstPhotoPage.total / firstPhotoPage.page_size,
        );
        for (let page = 2; page <= pageCount; page += 1) {
          const photoPage = await api.get("/api/staff/files", {
            query: {
              mime: ["image/jpeg", "image/png", "image/webp"],
              page,
              page_size: 255,
              sort: "name",
              direction: "asc",
            },
          });
          allPhotos.push(...photoPage.items);
        }

        if (!cancelled) {
          setWorkers(workerItems);
          setPhotos(allPhotos);
        }
      } catch (loadError) {
        console.error(loadError);
        if (!cancelled) {
          setOptionsError("Не вдалося завантажити працівників або фотографії.");
        }
      } finally {
        if (!cancelled) setOptionsLoading(false);
      }
    }

    loadOptions();
    return () => {
      cancelled = true;
    };
  }, [api]);

  useEffect(() => {
    const needle = search.trim().toLocaleLowerCase("uk");

    const result = halls.filter((hall) => {
      const responsibleName = `${hall.responsible?.first_name ?? ""} ${hall.responsible?.second_name ?? ""}`;
      const text =
        `${hall.name} ${hall.description} ${responsibleName}`.toLocaleLowerCase(
          "uk",
        );
      const matchesSearch = !needle || text.includes(needle);
      const matchesResponsible =
        responsibleFilter === "all" ||
        (responsibleFilter === "none"
          ? hall.responsible_id === null
          : String(hall.responsible_id ?? "") === responsibleFilter);

      return matchesSearch && matchesResponsible;
    });

    result.sort((a, b) => {
      if (sort === "name-desc") return b.name.localeCompare(a.name, "uk");
      if (sort === "id-asc") return a.id - b.id;
      if (sort === "id-desc") return b.id - a.id;
      return a.name.localeCompare(b.name, "uk");
    });

    setFilteredHalls(result);
  }, [halls, search, responsibleFilter, sort]);

  const responsibleWorkers = halls
    .filter((hall) => hall.responsible_id !== null)
    .map((hall) => ({
      id: hall.responsible_id as number,
      name: [hall.responsible?.first_name, hall.responsible?.second_name]
        .filter(Boolean)
        .join(" "),
    }))
    .filter(
      (worker, index, workers) =>
        workers.findIndex((item) => item.id === worker.id) === index,
    )
    .sort((a, b) => a.name.localeCompare(b.name, "uk"));

  function onHallUpdate(hall: HallRead) {
    setHalls((current) =>
      current.map((item) => (item.id === hall.id ? hall : item)),
    );
    setSelectedHall(hall);
  }

  function onHallDelete(hallId: number) {
    setHalls((current) => current.filter((hall) => hall.id !== hallId));
    setSelectedHall((current) => (current?.id === hallId ? null : current));
  }

  async function createHall(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = newHallName.trim();
    if (!name) {
      setCreateError("Вкажіть назву приміщення.");
      return;
    }

    setCreating(true);
    setCreateError("");

    try {
      const response = await api.post("/api/staff/halls/", {
        body: {
          name,
          description: newHallDescription.trim(),
          photo: newHallPhotoId === "" ? null : Number(newHallPhotoId),
          responsible_id:
            newHallResponsibleId === "" ? null : Number(newHallResponsibleId),
        },
        withResponse: true,
      });

      if (!response.ok) {
        setCreateError(
          (response.status as number) === 403
            ? "У вас немає дозволу створювати приміщення."
            : (response.status as number) === 409
              ? "Приміщення з такою назвою вже існує."
              : response.status === 422
                ? "Перевірте введені дані."
                : "Не вдалося створити приміщення.",
        );
        return;
      }

      const hall = response.data;
      setHalls((current) => [hall, ...current]);
      setSelectedHall(hall);
      setNewHallName("");
      setNewHallDescription("");
      setNewHallPhotoId("");
      setNewHallResponsibleId("");
    } catch (createError) {
      console.error(createError);
      setCreateError("Під час створення приміщення виникла помилка мережі.");
    } finally {
      setCreating(false);
    }
  }

  return (
    <HallContext
      value={{
        selectedHall,
        setSelectedHall,
        updateHall: onHallUpdate,
        removeHall: onHallDelete,
      }}
    >
      <Main className="grid grid-cols-[3fr_1fr] gap-5">
        <H1 className="my-5 col-span-2 ">Приміщення</H1>
        <Card className="col-span-2">
          <H3 className="mb-4">Додати приміщення</H3>
          <form onSubmit={createHall} className="space-y-4">
            <div className="grid gap-4 md:grid-cols-4">
              <Input
                id="new-hall-name"
                label="Назва"
                required
                maxLength={100}
                value={newHallName}
                onChange={(event) => setNewHallName(event.target.value)}
              />
              <Select
                id="new-hall-photo"
                label="Фотографія"
                value={newHallPhotoId}
                disabled={optionsLoading}
                onChange={(event) => setNewHallPhotoId(event.target.value)}
              >
                <option value="">Без фото</option>
                {optionsLoading && <option disabled>Завантаження фото…</option>}
                {photos.map((photo) => (
                  <option key={photo.id} value={photo.id}>
                    {photo.original_name}
                  </option>
                ))}
              </Select>
              <Select
                id="new-hall-responsible"
                label="Відповідальний"
                value={newHallResponsibleId}
                disabled={optionsLoading}
                onChange={(event) =>
                  setNewHallResponsibleId(event.target.value)
                }
              >
                <option value="">Не призначати</option>
                {optionsLoading && (
                  <option disabled>Завантаження працівників…</option>
                )}
                {workers.map((worker) => (
                  <option key={worker.id} value={worker.id}>
                    {worker.first_name} {worker.second_name}
                    {worker.account ? ` (${worker.account.login})` : ""}
                  </option>
                ))}
              </Select>
              <Input
                id="new-hall-description"
                label="Опис"
                maxLength={500}
                value={newHallDescription}
                onChange={(event) => setNewHallDescription(event.target.value)}
              />
            </div>
            {optionsError && (
              <p role="alert" className="text-sm text-rose-600">
                {optionsError}
              </p>
            )}
            {createError && (
              <p role="alert" className="text-sm text-rose-600">
                {createError}
              </p>
            )}
            <Button type="submit" color="green" disabled={creating}>
              {creating ? "Створення…" : "Створити приміщення"}
            </Button>
          </form>
        </Card>
        <Card className="col-span-2">
          <H3 className="mb-4">Пошук приміщень</H3>
          <div className="flex flex-row gap-5">
            <Input
              id="hall-search-filter"
              type="search"
              label="Пошук"
              placeholder="Назва, опис або відповідальний"
              className="grow!"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
            <Select
              id="hall-responsible-filter"
              label="Відповідальний"
              value={responsibleFilter}
              onChange={(event) => setResponsibleFilter(event.target.value)}
            >
              <option value="all">Усі приміщення</option>
              <option value="none">Без відповідального</option>
              {responsibleWorkers.map((worker) => (
                <option key={worker.id} value={worker.id}>
                  {worker.name || `Працівник #${worker.id}`}
                </option>
              ))}
            </Select>
            <Select
              id="hall-sort"
              label="Сортування"
              value={sort}
              onChange={(event) => setSort(event.target.value)}
            >
              <option value="name-asc">Назва А-Я</option>
              <option value="name-desc">Назва Я-А</option>
              <option value="id-asc">Спочатку додані</option>
              <option value="id-desc">Спочатку нові</option>
            </Select>
          </div>
        </Card>
        {error ? (
          error
        ) : (
          <>
            {filteredHalls.length > 0 ? (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {filteredHalls.map((hall) => (
                  <HallBrief key={hall.id} hall={hall} />
                ))}
              </div>
            ) : (
              <p>Приміщень за заданими умовами не знайдено.</p>
            )}
          </>
        )}

        <HallFullInfo className="col-start-2" />
      </Main>
    </HallContext>
  );
}

export default HallsPage;
