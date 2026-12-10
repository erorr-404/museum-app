import { useContext, useEffect, useState, type FormEvent } from "react";
import type {
  ExhibitionRead,
  TicketRead,
  TicketsPage,
  WorkerRead,
} from "../../api/generated/client";
import Button from "../../components/Button";
import Card from "../../components/Card";
import Input from "../../components/Input";
import { H2, H4 } from "../../components/Layout/Headers";
import Select from "../../components/Select";
import { AppContext } from "../../features/AppContext";
import { formatPrice, formatDateTime } from "../../features/helpers";

const PAGE_SIZE = 25;

type TicketSort =
  | "exhibition_id"
  | "category"
  | "issued_by"
  | "price"
  | "purchased_at"
  | "status";

type SortOption = {
  value: string;
  label: string;
  sort: string;
  direction: "asc" | "desc";
};

const SORT_OPTIONS: SortOption[] = [
  {
    value: "purchased_at:desc",
    label: "Дата придбання (спочатку нові)",
    sort: "purchased_at",
    direction: "desc",
  },
  {
    value: "purchased_at:asc",
    label: "Дата придбання (спочатку старі)",
    sort: "purchased_at",
    direction: "asc",
  },
  {
    value: "price:asc",
    label: "Ціна (від меншої)",
    sort: "price",
    direction: "asc",
  },
  {
    value: "price:desc",
    label: "Ціна (від більшої)",
    sort: "price",
    direction: "desc",
  },
  {
    value: "exhibition_id:asc",
    label: "Виставка",
    sort: "exhibition_id",
    direction: "asc",
  },
  {
    value: "category:asc",
    label: "Категорія",
    sort: "category",
    direction: "asc",
  },
  {
    value: "issued_by:asc",
    label: "Працівник",
    sort: "issued_by",
    direction: "asc",
  },
  { value: "status:asc", label: "Статус", sort: "status", direction: "asc" },
] as const;

// змінна цього типу може мати лише значення одного із SortOption.value
type TicketSortOptionValue = (typeof SORT_OPTIONS)[number]["value"];

type TicketFilters = {
  exhibition_ids?: number[];
  categories?: TicketRead["category"][];
  issued_by_ids?: number[];
  statuses?: TicketRead["status"][];
  min_price?: number;
  max_price?: number;
  purchased_from?: string;
  purchased_to?: string;
};

// словник для відображення категорії квитка
const CATEGORY_LABELS: Record<TicketRead["category"], string> = {
  Дорослий: "Дорослий",
  Студент: "Студентський",
  Дитячий: "Дитячий",
  Пільговий: "Пільговий",
};

// словник для відображення статусу квитка
const STATUS_LABELS: Record<TicketRead["status"], string> = {
  purchased: "Придбаний",
  used: "Активований",
  refunded: "Повернений",
};

// необхідно для узгодження формату передачі часу між фронтендом і бекендом
function toIsoDateTime(value: string): string | undefined {
  if (!value) return undefined;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? undefined : date.toISOString();
}

function FindTicketsPage() {
  const context = useContext(AppContext);
  if (!context) throw new Error("AppContext is missing.");
  const { api } = context;

  // загальні дані
  const [exhibitions, setExhibitions] = useState<ExhibitionRead[]>([]);
  const [workers, setWorkers] = useState<WorkerRead[]>([]);
  const [tickets, setTickets] = useState<TicketsPage | null>(null);

  // помилки
  const [lookupError, setLookupError] = useState("");
  const [requestError, setRequestError] = useState("");
  const [filterError, setFilterError] = useState("");

  const [loading, setLoading] = useState(true);

  // фільтри та сортування
  const [exhibitionId, setExhibitionId] = useState("");
  const [category, setCategory] = useState("");
  const [issuerId, setIssuerId] = useState("");
  const [status, setStatus] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [purchasedFrom, setPurchasedFrom] = useState("");
  const [purchasedTo, setPurchasedTo] = useState("");
  const [filters, setFilters] = useState<TicketFilters>({});
  const [page, setPage] = useState(1);
  const [sortOption, setSortOption] =
    useState<TicketSortOptionValue>("purchased_at:desc");

  // запускається при першому рендері сторінки
  useEffect(() => {
    let cancelled = false;

    const loadLookups = async () => {
      try {
        // завантажуємо всі виставки та працівники
        const [exhibitionPage, workerList] = await Promise.all([
          api.get("/api/staff/exhibitions/", {
            query: { page: 1, page_size: 255 },
          }),
          api.get("/api/staff/workers/"),
        ]);

        if (cancelled) return;
        setExhibitions(exhibitionPage.items);
        setWorkers(workerList);
      } catch (error) {
        if (cancelled) return;
        setLookupError("Не вдалося завантажити список виставок і працівників.");
        console.error("Failed to load ticket search filters:", error);
      }
    };

    void loadLookups();

    // після завершення, скасовуємо інші api запити, якщо вони є
    return () => {
      cancelled = true;
    };
  }, [api]);

  // виконується при зміні об'єкта фільтрів та сортування
  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setRequestError("");

    const loadTickets = async () => {
      // шукаємо інформацію про вибране сортування у SORT_OPTIONS
      const selectedSort = SORT_OPTIONS.find(
        (option) => option.value === sortOption,
      )!; // значення не може бути undefined

      try {
        // звертаємося до api за необхідними даними із заданими фільтрами та сортуванням
        const result = await api.get("/api/staff/tickets/", {
          query: {
            ...filters,
            page,
            page_size: PAGE_SIZE,
            sort: selectedSort.sort as TicketSort,
            direction: selectedSort.direction,
          },
        });
        if (cancelled) return;
        setTickets(result);

        // обробка помилок
      } catch (error) {
        if (cancelled) return;
        setTickets(null);
        setRequestError("Не вдалося завантажити квитки. Спробуйте ще раз.");
        console.error("Failed to search tickets:", error);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    void loadTickets();
    return () => {
      cancelled = true;
    };
  }, [api, filters, page, sortOption]);

  // викликається при натисканні кнопки пошуку квитків
  const submitSearch = (event: FormEvent<HTMLFormElement>) => {
    // запобігаємо стандартній поведінці форми
    event.preventDefault();

    // приводимо змінні до необхідних типів
    const parsedMinPrice = minPrice === "" ? undefined : Number(minPrice);
    const parsedMaxPrice = maxPrice === "" ? undefined : Number(maxPrice);
    const from = toIsoDateTime(purchasedFrom);
    const to = toIsoDateTime(purchasedTo);

    // перевірка числових значень фільтрів
    if (
      (parsedMinPrice !== undefined && !Number.isFinite(parsedMinPrice)) ||
      (parsedMaxPrice !== undefined && !Number.isFinite(parsedMaxPrice))
    ) {
      setFilterError("Вкажіть коректну ціну.");
      return;
    }
    if (
      parsedMinPrice !== undefined &&
      parsedMaxPrice !== undefined &&
      parsedMinPrice > parsedMaxPrice
    ) {
      setFilterError("Мінімальна ціна не може бути більшою за максимальну.");
      return;
    }

    // перевірка коректності датачасів
    if (purchasedFrom && !from) {
      setFilterError("Вкажіть коректну початкову дату.");
      return;
    }
    if (purchasedTo && !to) {
      setFilterError("Вкажіть коректну кінцеву дату.");
      return;
    }
    if (from && to && new Date(from) > new Date(to)) {
      setFilterError("Початкова дата не може бути пізнішою за кінцеву.");
      return;
    }

    // конструювання об'єкту фільтрів
    const nextFilters: TicketFilters = {};
    if (exhibitionId) nextFilters.exhibition_ids = [Number(exhibitionId)];
    if (category) nextFilters.categories = [category as TicketRead["category"]];
    if (issuerId) nextFilters.issued_by_ids = [Number(issuerId)];
    if (status) nextFilters.statuses = [status as TicketRead["status"]];
    if (parsedMinPrice !== undefined) nextFilters.min_price = parsedMinPrice;
    if (parsedMaxPrice !== undefined) nextFilters.max_price = parsedMaxPrice;
    if (from) nextFilters.purchased_from = from;
    if (to) nextFilters.purchased_to = to;

    // збереження значень
    setFilterError("");
    setPage(1);
    setFilters(nextFilters);
  };

  // скидання фільтрів
  const clearSearch = () => {
    setExhibitionId("");
    setCategory("");
    setIssuerId("");
    setStatus("");
    setMinPrice("");
    setMaxPrice("");
    setPurchasedFrom("");
    setPurchasedTo("");
    setFilterError("");
    setPage(1);
    setFilters({});
  };

  // обрахунок кількости сторінок
  const pageCount = Math.max(
    1,
    Math.ceil((tickets?.total ?? 0) / (tickets?.page_size || PAGE_SIZE)),
  );

  // для пришвидшення пошуку за id
  const exhibitionById = new Map(exhibitions.map((item) => [item.id, item]));
  const workerById = new Map(workers.map((item) => [item.id, item]));

  return (
    <>
      <H2 className="mb-5">Пошук квитків</H2>
      <Card>
        <H4 className="mb-5">Фільтри</H4>
        <form onSubmit={submitSearch}>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Select
              id="select-exhibitions"
              label="Виставка"
              value={exhibitionId}
              onChange={(event) => setExhibitionId(event.target.value)}
            >
              <option value="">Усі виставки</option>
              {exhibitions.map((exhibition) => (
                <option key={exhibition.id} value={exhibition.id}>
                  {exhibition.title}
                </option>
              ))}
            </Select>
            <Select
              id="category-select"
              label="Категорія"
              value={category}
              onChange={(event) => setCategory(event.target.value)}
            >
              <option value="">Усі категорії</option>
              <option value="Дорослий">Дорослий</option>
              <option value="Дитячий">Дитячий</option>
              <option value="Студент">Студентський</option>
              <option value="Пільговий">Пільговий</option>
            </Select>
            <Select
              id="issuer-select"
              label="Виданий працівником"
              value={issuerId}
              onChange={(event) => setIssuerId(event.target.value)}
            >
              <option value="">Усі працівники</option>
              {workers.map((worker) => (
                <option key={worker.id} value={worker.id}>
                  {worker.first_name} {worker.second_name}
                </option>
              ))}
            </Select>
            <Select
              id="status-select"
              label="Статус"
              value={status}
              onChange={(event) => setStatus(event.target.value)}
            >
              <option value="">Усі статуси</option>
              <option value="purchased">Придбаний</option>
              <option value="used">Активований</option>
              <option value="refunded">Повернений</option>
            </Select>
            <Input
              id="min-price-input"
              label="Мінімальна ціна, ₴"
              type="number"
              min={0}
              step="0.01"
              value={minPrice}
              onChange={(event) => setMinPrice(event.target.value)}
            />
            <Input
              id="max-price-input"
              label="Максимальна ціна, ₴"
              type="number"
              min={0}
              step="0.01"
              value={maxPrice}
              onChange={(event) => setMaxPrice(event.target.value)}
            />
            <Input
              id="min-date-input"
              label="Придбаний з"
              type="datetime-local"
              value={purchasedFrom}
              onChange={(event) => setPurchasedFrom(event.target.value)}
            />
            <Input
              id="max-date-input"
              label="Придбаний до"
              type="datetime-local"
              value={purchasedTo}
              onChange={(event) => setPurchasedTo(event.target.value)}
            />
          </div>
          {filterError && (
            <p className="mt-3 text-sm text-rose-600" role="alert">
              {filterError}
            </p>
          )}
          {lookupError && (
            <p className="mt-3 text-sm text-rose-600" role="alert">
              {lookupError}
            </p>
          )}
          <div className="mt-5 flex flex-wrap items-end gap-4">
            <Input
              id="page-input"
              label="Сторінка"
              type="number"
              min={1}
              max={pageCount}
              step={1}
              value={page}
              onChange={(event) => {
                const nextPage = Number(event.target.value);
                setPage(
                  Number.isFinite(nextPage)
                    ? Math.min(pageCount, Math.max(1, Math.floor(nextPage)))
                    : 1,
                );
              }}
              className="w-28"
            />
            <Select
              id="sort-select"
              label="Сортування"
              value={sortOption}
              onChange={(event) =>
                setSortOption(event.target.value as TicketSortOptionValue)
              }
              className="min-w-64"
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
            <Button type="submit">Знайти квитки</Button>
            <Button type="button" variant="secondary" onClick={clearSearch}>
              Очистити фільтри
            </Button>
          </div>
        </form>
      </Card>

      <Card>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <H4 className="mb-0">
            Результати{tickets ? `: ${tickets.total}` : ""}
          </H4>
          {tickets && (
            <div className="flex items-center gap-3 text-sm text-slate-600">
              <span>
                Сторінка {tickets.page} з {pageCount}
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
                onClick={
                  () => setPage((current) => Math.min(pageCount, current + 1)) // обмежуємо мак число сторінки
                }
              >
                Наступна
              </Button>
            </div>
          )}
        </div>

        {loading ? (
          <p className="py-6 text-center text-slate-600" role="status">
            Завантаження квитків…
          </p>
        ) : requestError ? (
          <p className="py-6 text-center text-rose-600" role="alert">
            {requestError}
          </p>
        ) : tickets?.items.length === 0 ? (
          <p className="py-6 text-center text-slate-600">
            За цими фільтрами квитків не знайдено.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-212.5 border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-slate-600">
                  <th className="px-3 py-3 font-semibold">№</th>
                  <th className="px-3 py-3 font-semibold">Виставка</th>
                  <th className="px-3 py-3 font-semibold">Категорія</th>
                  <th className="px-3 py-3 font-semibold">Ціна</th>
                  <th className="px-3 py-3 font-semibold">Придбаний</th>
                  <th className="px-3 py-3 font-semibold">Працівник</th>
                  <th className="px-3 py-3 font-semibold">Статус</th>
                  <th className="px-3 py-3 font-semibold">Оновлено</th>
                </tr>
              </thead>
              <tbody>
                {tickets?.items.map((ticket) => {
                  const exhibition = ticket.exhibition_id
                    ? exhibitionById.get(ticket.exhibition_id)
                    : undefined;
                  const worker = workerById.get(ticket.issued_by);
                  const lastStatusDate =
                    ticket.refunded_at ?? ticket.activated_at;

                  return (
                    <tr
                      key={ticket.id}
                      className="border-b border-slate-100 last:border-0 hover:bg-slate-50"
                    >
                      <td className="px-3 py-3 font-medium text-slate-900">
                        {ticket.id}
                      </td>
                      <td className="px-3 py-3">
                        {ticket.exhibition_id == null
                          ? "Без виставки"
                          : (exhibition?.title ??
                            `Виставка №${ticket.exhibition_id}`)}
                      </td>
                      <td className="px-3 py-3">
                        {CATEGORY_LABELS[ticket.category]}
                      </td>
                      <td className="px-3 py-3 whitespace-nowrap">
                        {formatPrice(ticket.price)}
                      </td>
                      <td className="px-3 py-3 whitespace-nowrap">
                        {formatDateTime(ticket.purchased_at)}
                      </td>
                      <td className="px-3 py-3">
                        {worker
                          ? `${worker.first_name} ${worker.second_name}`
                          : `Працівник №${ticket.issued_by}`}
                      </td>
                      <td className="px-3 py-3">
                        {STATUS_LABELS[ticket.status]}
                      </td>
                      <td className="px-3 py-3 whitespace-nowrap">
                        {formatDateTime(lastStatusDate)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </>
  );
}

export default FindTicketsPage;
