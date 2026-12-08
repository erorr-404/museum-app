import { useContext, useEffect, useMemo, useState } from "react";
import { H1, H4 } from "../components/Layout/Headers";
import Main from "../components/Main";
import Input from "../components/Input";
import Select from "../components/Select";
import Card from "../components/Card";
import { AppContext } from "../features/AppContext";
import type { PositionRead, WorkerRead } from "../api/generated/client";
import WorkerComponent from "../components/AccountsAndWorkers/Worker";
import FullWorkerInfo from "../components/AccountsAndWorkers/WorkerInfo";
import { SelectedWorkerContext } from "../features/SelectedWorkerContext";

const PAGE_SIZE = 12;

// TODO: create button for worker creation

function WorkersPage() {
  const context = useContext(AppContext);
  if (!context) throw new Error("AppContext is missing.");
  const { api } = context;

  const [workers, setWorkers] = useState<WorkerRead[]>([]);
  const [positions, setPositions] = useState<PositionRead[]>([]);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState("");
  const [login, setLogin] = useState("");
  const [positionId, setPositionId] = useState("");
  const [accountStatus, setAccountStatus] = useState("both");
  const [activeStatus, setActiveStatus] = useState("both");
  const [sort, setSort] = useState("name");
  const [pageNumber, setPageNumber] = useState("1");

  const [selectedWorker, setSelectedWorker] = useState<WorkerRead | null>(null);

  useEffect(() => {
    // не дає старому запиту змінити стан компонента
    let cancelled = false;

    async function loadData() {
      // оголошуємо завантаження початим
      setLoading(true);
      try {
        // паралельно завантажуємо всіх працівників та всі посади
        const [workerItems, positionItems] = await Promise.all([
          api.get("/api/staff/workers/"),
          api.get("/api/staff/positions/"),
        ]);

        // зберігаємо їх тільки, якщо завантаження не скасоване
        if (!cancelled) {
          setWorkers(workerItems);
          setPositions(positionItems);
        }
        //
      } catch (error) {
        // ловимо помилки
        console.error(error);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadData();

    return () => {
      cancelled = true;
    };
  }, [api]);

  // кешування працівників, аби не робити запити до бд щоразу
  const filteredWorkers = useMemo(() => {
    // пошук за ім'ям або номером телефону
    // перед пошуком обрізаємо пробіли та переводимо в lowercase
    const needle = name.trim().toLocaleLowerCase("uk");
    const loginNeedle = login.trim().toLocaleLowerCase("uk");

    const result = workers.filter((worker) => {
      // визначаємо повне ім'я
      const fullName = calculateFullName(worker).toLocaleLowerCase("uk");

      // перевіряємо, чи схоже ім'я або номер на голку
      const nameMatches =
        !needle ||
        fullName.includes(needle) ||
        worker.number.toLocaleLowerCase("uk").includes(needle);

      // логін зберігається в акаунті працівника
      const loginMatches =
        !loginNeedle ||
        (worker.account?.login.toLocaleLowerCase("uk").includes(loginNeedle) ??
          false);

      // перевіряємо, чи сходяться ID посади
      const positionMatches =
        !positionId || String(worker.position_id ?? "") === positionId;

      // перевіряємо, чи сходяться акаунти
      const accountMatches =
        accountStatus === "both" ||
        (accountStatus === "has-account"
          ? worker.account !== null
          : worker.account === null);

      const activeMatches =
        activeStatus === "both" ||
        (activeStatus === "active"
          ? worker.account?.is_active === true
          : worker.account?.is_active === false);

      // повна умова
      return (
        nameMatches &&
        loginMatches &&
        positionMatches &&
        accountMatches &&
        activeMatches
      );
    });

    // сортуємо відфільтрованих працівників за обраним параметром
    result.sort((a, b) => {
      // сортування за ім'ям Я-А
      if (sort === "name-rev")
        return calculateFullName(b).localeCompare(calculateFullName(a), "uk");

      // сортування за id працівника ( спочатку старіші )
      if (sort === "id") return a.id - b.id;

      // зворотне до попереднього ( спочатку нові )
      if (sort === "id-rev") return b.id - a.id;

      return calculateFullName(a).localeCompare(calculateFullName(b), "uk");
    });
    return result;

    // оновлюємо кеш, якшо змінилась одна із цих змінних
  }, [workers, name, login, positionId, accountStatus, activeStatus, sort]);

  // TODO: поширити maxPageCount й на інші сторінки
  const pageCount = Math.max(1, Math.ceil(filteredWorkers.length / PAGE_SIZE));

  const page = Math.min(
    pageCount,
    Math.max(1, Math.floor(Number(pageNumber) || 1)),
  );

  const visibleWorkers = filteredWorkers.slice(
    (page - 1) * PAGE_SIZE,
    page * PAGE_SIZE,
  );

  return (
    <SelectedWorkerContext
      value={{
        selectedWorker,
        setSelectedWorker,
        updateWorker: (updatedWorker) => {
          setSelectedWorker(updatedWorker);
          setWorkers((current) =>
            current.map((worker) =>
              worker.id === updatedWorker.id ? updatedWorker : worker,
            ),
          );
        },
        removeWorker: (workerId) => {
          setWorkers((current) =>
            current.filter((worker) => worker.id !== workerId),
          );
          setSelectedWorker((current) =>
            current?.id === workerId ? null : current,
          );
        },
      }}
    >
      <Main className="grid grid-cols-[3fr,1fr]">
        <H1 className="my-5 col-span-2 ">Працівники</H1>
        <Card className="col-span-2 flex flex-row gap-5 mx-5 items-start lg:flex-row lg:items-end">
          <H4 className="my-auto mr-auto">Пошук працівників</H4>
          <Input
            type="search"
            id="worker-name-filter"
            label="Ім'я або номер телефону"
            value={name}
            onChange={(event) => {
              setName(event.target.value);
              setPageNumber("1");
            }}
          />
          <Input
            type="search"
            id="worker-login-filter"
            label="Логін акаунта"
            value={login}
            onChange={(event) => {
              setLogin(event.target.value);
              setPageNumber("1");
            }}
          />
          <Select
            id="worker-position-filter"
            label="Посада"
            value={positionId}
            onChange={(event) => {
              setPositionId(event.target.value);
              setPageNumber("1");
            }}
          >
            <option value="">Усі посади</option>
            {positions.map((position) => (
              <option key={position.id} value={position.id}>
                {position.title}
              </option>
            ))}
          </Select>
          <Select
            id="worker-active-filter"
            label="Статус акаунта"
            value={activeStatus}
            onChange={(event) => {
              setActiveStatus(event.target.value);
              setPageNumber("1");
            }}
          >
            <option value="both">Усі</option>
            <option value="active">Активний</option>
            <option value="inactive">Неактивний</option>
          </Select>
          <Select
            id="worker-account-filter"
            label="Акаунт"
            value={accountStatus}
            onChange={(event) => {
              setAccountStatus(event.target.value);
              setPageNumber("1");
            }}
          >
            <option value="both">Усі</option>
            <option value="has-account">Є акаунт</option>
            <option value="no-account">Немає акаунта</option>
          </Select>
          <Select
            id="worker-sort"
            label="Сортування"
            value={sort}
            onChange={(event) => setSort(event.target.value)}
          >
            <option value="name">Ім'я А-Я</option>
            <option value="name-rev">Ім'я Я-А</option>
            <option value="id">Спочатку додані</option>
            <option value="id-rev">Спочатку нові</option>
          </Select>
          <Input
            type="number"
            min={1}
            max={pageCount}
            id="worker-page-number"
            label="Сторінка"
            value={page}
            onChange={(event) => setPageNumber(event.target.value)}
          />
        </Card>

        <p className="col-span-2 mx-5 mt-3 text-sm text-slate-600">
          Знайдено: {filteredWorkers.length}
        </p>
        <div className="col-span-2 grid grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(0,3fr)_minmax(20rem,1fr)]">
          <section className="min-w-0">
            {loading ? (
              <p className="m-5">Завантаження працівників…</p>
            ) : visibleWorkers.length === 0 ? (
              <p className="m-5">
                Працівників за заданими умовами не знайдено.
              </p>
            ) : (
              <div className="m-5 grid grid-cols-1 gap-4 md:grid-cols-2">
                {visibleWorkers.map((worker) => (
                  <WorkerComponent
                    worker={worker}
                    setSelectedWorker={setSelectedWorker}
                    key={worker.id}
                  />
                ))}
              </div>
            )}
            {!loading && pageCount > 1 && (
              <p className="mx-5 mb-5 text-sm text-slate-600">
                Сторінка {page} з {pageCount}
              </p>
            )}
          </section>
          <FullWorkerInfo className="min-w-0 lg:sticky lg:top-5 mt-7" />
        </div>
      </Main>
    </SelectedWorkerContext>
  );
}

function calculateFullName(worker: WorkerRead): string {
  return `${worker.first_name} ${worker.second_name} ${worker.fathers_name ?? ""}`;
}

export default WorkersPage;
