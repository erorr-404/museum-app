import { useContext, useEffect, useState, type FormEvent } from "react";
import Card from "../Card";
import { H3, H4 } from "../Layout/Headers";
import { ExhibitionContext } from "../../features/ExhibitionContext";
import NoPhoto from "../../assets/notfound.png";
import { getWorkerShortName } from "../../features/helpers";
import { AppContext } from "../../features/AppContext";
import Button from "../Button";
import Input from "../Input";
import Select from "../Select";
import type {
  ApiClient,
  FileRead,
  WorkerRead,
} from "../../api/generated/client";
import ExhibitionExhibitsEdit from "./ExhibitionsExhibitsEdit";
import TextArea from "../TextArea";

type Categories = "Дорослий" | "Студент" | "Дитячий" | "Пільговий";

const PRICES: Record<Categories, number> = {
  Дорослий: 100,
  Студент: 50,
  Дитячий: 30,
  Пільговий: 0,
};

type ExhibitionFullInfoType = {
  className?: string;
};

type TicketStatistics = {
  sold: number;
  refunded: number;
  income: number;
  categories: {
    regular: number;
    student: number;
    child: number;
    pilga: number;
  };
};

function ExhibitionTicketStatistics({
  api,
  exhibitionId,
}: {
  api: ApiClient;
  exhibitionId: number;
}) {
  const [statistics, setStatistics] = useState<TicketStatistics | null>(null);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function calculateStatistics() {
      setStatistics(null);
      setLoadError(false);

      try {
        const [soldTickets, refundedTickets] = await Promise.all([
          api.get("/api/staff/tickets/", {
            query: {
              exhibition_ids: [exhibitionId],
              statuses: ["purchased", "used"],
            },
          }),
          api.get("/api/staff/tickets/", {
            query: {
              exhibition_ids: [exhibitionId],
              statuses: ["refunded"],
            },
          }),
        ]);

        const counts = {
          regular: soldTickets.items.filter(
            (ticket) => ticket.category === "Дорослий",
          ).length,
          student: soldTickets.items.filter(
            (ticket) => ticket.category === "Студент",
          ).length,
          child: soldTickets.items.filter(
            (ticket) => ticket.category === "Дитячий",
          ).length,
          pilga: soldTickets.items.filter(
            (ticket) => ticket.category === "Пільговий",
          ).length,
        };

        if (!cancelled) {
          setStatistics({
            sold: soldTickets.total,
            refunded: refundedTickets.total,
            income: soldTickets.items.reduce(
              (sum, ticket) => sum + PRICES[ticket.category],
              0,
            ),
            categories: counts,
          });
        }
      } catch (error) {
        console.error("Failed to load exhibition ticket statistics:", error);
        if (!cancelled) setLoadError(true);
      }
    }

    void calculateStatistics();
    return () => {
      cancelled = true;
    };
  }, [api, exhibitionId]);

  return (
    <section aria-label="Статистика квитків" className="flex flex-col gap-2">
      <H4>Статистика квитків</H4>
      {statistics ? (
        <div className="grid grid-cols-2">
          <p>Продано квитків: {statistics.sold}</p>
          <p>Повернуто квитків: {statistics.refunded}</p>
          <p>Дохід: {statistics.income} грн</p>
          <p>Дорослі: {statistics.categories.regular}</p>
          <p>Студентські: {statistics.categories.student}</p>
          <p>Дитячі: {statistics.categories.child}</p>
          <p>Пільгові: {statistics.categories.pilga}</p>
        </div>
      ) : loadError ? (
        <p role="status">Не вдалося завантажити статистику квитків.</p>
      ) : (
        <p>Завантаження статистики...</p>
      )}
    </section>
  );
}

function ExhibitionFullInfo({ className = "" }: ExhibitionFullInfoType) {
  const appContext = useContext(AppContext);
  if (!appContext) throw new Error("AppContext is missing.");
  const { api } = appContext;

  const exhibitionContext = useContext(ExhibitionContext);
  if (!exhibitionContext)
    throw new Error("ExhibitionContext was not provided.");
  const { selectedExhibition, updateExhibition, removeExhibition } =
    exhibitionContext;

  const [isEdit, setIsEdit] = useState(false);
  const [workers, setWorkers] = useState<WorkerRead[]>([]);
  const [photos, setPhotos] = useState<FileRead[]>([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [responsibleId, setResponsibleId] = useState(-1);
  const [photoId, setPhotoId] = useState(-1);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  function resetFields() {
    setTitle(selectedExhibition?.title ?? "");
    setDescription(selectedExhibition?.description ?? "");
    setStartDate(selectedExhibition?.start_date.slice(0, 10) ?? "");
    setEndDate(selectedExhibition?.end_date.slice(0, 10) ?? "");
    setResponsibleId(selectedExhibition?.responsible_id ?? -1);
    setPhotoId(selectedExhibition?.photo?.id ?? -1);
  }

  useEffect(() => {
    resetFields();
    setIsEdit(false);
    setSaveError("");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedExhibition?.id]);

  useEffect(() => {
    let cancelled = false;

    async function loadOptions() {
      try {
        const [rawWorkers, photoPage] = await Promise.all([
          api.get("/api/staff/workers/"),
          api.get("/api/staff/files", {
            query: {
              mime: ["image/png", "image/jpeg", "image/webp"],
              page_size: 255,
            },
          }),
        ]);
        if (!cancelled) {
          setWorkers(rawWorkers);
          setPhotos(photoPage.items);
        }
      } catch (error) {
        console.error("Failed to load exhibition edit options:", error);
      }
    }

    void loadOptions();
    return () => {
      cancelled = true;
    };
  }, [api]);

  async function saveExhibition(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedExhibition) return;
    if (endDate < startDate) {
      setSaveError("Дата завершення має бути не раніше дати початку.");
      return;
    }

    setSaving(true);
    setSaveError("");
    try {
      const response = await api.put("/api/staff/exhibitions/{id}", {
        path: { id: selectedExhibition.id },
        body: {
          title: title.trim(),
          description: description.trim(),
          start_date: startDate,
          end_date: endDate,
          responsible_id: responsibleId < 0 ? null : responsibleId,
          photo: photoId < 0 ? null : photoId,
        },
        withResponse: true,
      });

      if (!response.ok) {
        setSaveError(
          response.status === 403
            ? "У вас немає дозволу редагувати виставки."
            : response.status === 404
              ? "Виставку не знайдено. Оновіть список виставок."
              : response.status === 422
                ? "Перевірте введені дані."
                : "Не вдалося зберегти зміни виставки.",
        );
        return;
      }

      updateExhibition(response.data);
      setIsEdit(false);
    } catch (error) {
      console.error(error);
      setSaveError("Помилка з'єднання під час збереження виставки.");
    } finally {
      setSaving(false);
    }
  }

  async function deleteExhibition() {
    if (!selectedExhibition || deleting) return;
    const confirmed = window.confirm(
      `Видалити виставку «${selectedExhibition.title}»?`,
    );
    if (!confirmed) return;

    setDeleting(true);
    setDeleteError("");
    try {
      const response = await api.delete("/api/staff/exhibitions/{id}", {
        path: { id: selectedExhibition.id },
        withResponse: true,
      });

      if (!response.ok) {
        setDeleteError(
          response.status === 403
            ? "У вас немає дозволу видаляти виставки."
            : response.status === 404
              ? "Виставку не знайдено. Оновіть список."
              : response.status === 409
                ? "Виставку не можна видалити, бо з нею пов’язані квитки."
                : "Не вдалося видалити виставку.",
        );
        return;
      }

      removeExhibition(selectedExhibition.id);
    } catch (error) {
      console.error("Failed to delete exhibition:", error);
      setDeleteError("Помилка з'єднання під час видалення виставки.");
    } finally {
      setDeleting(false);
    }
  }

  if (!selectedExhibition) {
    return (
      <Card className={`h-max ${className}`}>
        <H3 className="my-7 ">Виставку не обрано</H3>
      </Card>
    );
  }

  return (
    <Card className={`p-0! h-max ${className}`}>
      <img
        className="rounded-t-xl w-full max-h-56 object-cover "
        src={selectedExhibition.photo?.url || NoPhoto}
        alt={`Image of ${selectedExhibition.title}`}
      />
      <div className="p-5 flex flex-col gap-5">
        {isEdit ? (
          <form
            id="edit-exhibition-form"
            onSubmit={saveExhibition}
            className="flex flex-col gap-5"
          >
            <Input
              id="exhibition-edit-title"
              label="Назва"
              maxLength={150}
              required
              value={title}
              onChange={(event) => setTitle(event.target.value)}
            />
            <Input
              id="exhibition-edit-start-date"
              label="Початок"
              type="date"
              required
              value={startDate}
              onChange={(event) => setStartDate(event.target.value)}
            />
            <TextArea
              id="exhibition-edit-description"
              label="Опис"
              maxLength={500}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
            />
            <Input
              id="exhibition-edit-end-date"
              label="Кінець"
              type="date"
              min={startDate || undefined}
              required
              value={endDate}
              onChange={(event) => setEndDate(event.target.value)}
            />
            <Select
              id="exhibition-edit-responsible"
              label="Відповідальний"
              value={responsibleId}
              onChange={(event) => setResponsibleId(Number(event.target.value))}
            >
              <option value={-1}>Немає</option>
              {workers.map((worker) => (
                <option key={worker.id} value={worker.id}>
                  {worker.first_name} {worker.second_name}
                  {worker.account ? ` (${worker.account.login})` : ""}
                </option>
              ))}
            </Select>
            <Select
              id="exhibition-edit-photo"
              label="Фото"
              value={photoId}
              onChange={(event) => setPhotoId(Number(event.target.value))}
            >
              <option value={-1}>Немає</option>
              {photos.map((photo) => (
                <option key={photo.id} value={photo.id}>
                  {photo.original_name}
                </option>
              ))}
            </Select>
          </form>
        ) : (
          <>
            <H3>{selectedExhibition.title}</H3>
            {selectedExhibition.description && (
              <p className="whitespace-pre-wrap">
                {selectedExhibition.description}
              </p>
            )}
            <p>
              Із {selectedExhibition.start_date} по{" "}
              {selectedExhibition.end_date}
            </p>
            <p>
              Відповідальний:{" "}
              {getWorkerShortName(selectedExhibition.responsible)}
            </p>
            <Button
              type="button"
              onClick={() => {
                resetFields();
                setSaveError("");
                setIsEdit(true);
              }}
            >
              Редагувати
            </Button>
          </>
        )}
        {isEdit && (
          <div className="flex flex-row gap-3">
            <Button
              type="submit"
              form="edit-exhibition-form"
              color="green"
              disabled={saving}
            >
              {saving ? "Збереження…" : "Зберегти"}
            </Button>
            <Button
              type="button"
              color="gray"
              disabled={saving}
              onClick={() => {
                resetFields();
                setSaveError("");
                setIsEdit(false);
              }}
            >
              Скасувати
            </Button>
          </div>
        )}

        {!isEdit && <ExhibitionExhibitsEdit exhibition={selectedExhibition} />}

        <p> К-сть експонатів: {selectedExhibition.exhibits.length} </p>
        {!isEdit && (
          <ExhibitionTicketStatistics
            api={api}
            exhibitionId={selectedExhibition.id}
          />
        )}
        {saveError && (
          <p role="alert" className="text-sm text-rose-600">
            {saveError}
          </p>
        )}

        {!isEdit && (
          <>
            {deleteError && (
              <p role="alert" className="text-sm text-rose-600">
                {deleteError}
              </p>
            )}
            <Button
              type="button"
              color="red"
              disabled={deleting}
              onClick={deleteExhibition}
            >
              {deleting ? "Видалення…" : "Видалити"}
            </Button>
          </>
        )}
      </div>
    </Card>
  );
}

export default ExhibitionFullInfo;
