import { useContext, useEffect, useState, type FormEvent } from "react";
import type {
  ExhibitRead,
  FileRead,
  HallRead,
  WorkerRead,
} from "../../api/generated/client";
import Button from "../Button";
import Card from "../Card";
import Input from "../Input";
import { H4 } from "../Layout/Headers";
import Select from "../Select";
import { AppContext } from "../../features/AppContext";
import TextArea from "../TextArea";

type ExhibitAddFormProps = {
  halls: HallRead[];
  workers: WorkerRead[];
  onCreated: () => void;
};

function ExhibitAddForm({ halls, workers, onCreated }: ExhibitAddFormProps) {
  const context = useContext(AppContext);
  if (!context) throw new Error("AppContext is missing.");
  const { api } = context;

  const [photos, setPhotos] = useState<FileRead[]>([]);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [period, setPeriod] = useState("");
  const [condition, setCondition] = useState("");
  const [hallId, setHallId] = useState("");
  const [responsibleId, setResponsibleId] = useState("");
  const [photoId, setPhotoId] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    let cancelled = false;

    const loadPhotos = async () => {
      try {
        const page = await api.get("/api/staff/files", {
          query: {
            mime: ["image/jpeg", "image/png", "image/webp"],
            is_public: true,
            page_size: 255,
            sort: "name",
            direction: "asc",
          },
        });
        if (!cancelled) setPhotos(page.items);
      } catch (loadError) {
        if (cancelled) return;
        console.error("Failed to load exhibit photos:", loadError);
        setError("Не вдалося завантажити список фото.");
      }
    };

    void loadPhotos();
    return () => {
      cancelled = true;
    };
  }, [api]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!name.trim() || !period.trim() || !condition) {
      setError("Заповніть назву, період і стан експоната.");
      return;
    }

    const parsedHallId = Number(hallId);
    if (!Number.isSafeInteger(parsedHallId) || parsedHallId < 0) {
      setError("Оберіть зал.");
      return;
    }

    setBusy(true);
    setError("");
    setSuccess("");

    try {
      const response = await api.post("/api/staff/exhibits/", {
        body: {
          photo: photoId === "" ? null : Number(photoId),
          name: name.trim(),
          description: description.trim(),
          period: period.trim(),
          condition: condition as ExhibitRead["condition"],
          hall_id: parsedHallId,
          responsible_id: responsibleId === "" ? null : Number(responsibleId),
        },
        withResponse: true,
      });

      if (!response.ok) {
        console.error(response);
        setError(
          response.status === 403
            ? "У вас немає прав на додавання експонатів."
            : response.status === 404
              ? "Обраний зал або відповідальний працівник більше не існує."
              : response.status === 422
                ? "Перевірте введені дані експоната."
                : "Не вдалося додати експонат.",
        );
        return;
      }

      setSuccess("Експонат додано.");
      setName("");
      setDescription("");
      setPeriod("");
      setCondition("");
      setHallId("");
      setResponsibleId("");
      setPhotoId("");
      onCreated();
    } catch (submitError) {
      console.error("Failed to create exhibit:", submitError);
      setError("Не вдалося додати експонат.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card className="col-span-2">
      <H4 className="mb-5">Додати експонат</H4>
      <form
        className="grid grid-cols-1 items-end gap-4 md:grid-cols-3"
        onSubmit={submit}
      >
        <Input
          id="exhibit-name-add"
          label="Назва"
          placeholder="Введіть назву"
          maxLength={150}
          value={name}
          onChange={(event) => setName(event.target.value)}
          required
        />
        <Input
          id="exhibit-period-add"
          label="Часовий період"
          placeholder="Наприклад, XIX століття"
          maxLength={100}
          value={period}
          onChange={(event) => setPeriod(event.target.value)}
          required
        />
        <Select
          id="exhibit-condition-add"
          label="Стан"
          value={condition}
          onChange={(event) => setCondition(event.target.value)}
          required
        >
          <option value="" disabled>
            Оберіть стан
          </option>
          <option value="Потребує реставрації">Потребує реставрації</option>
          <option value="Задовільний">Задовільний</option>
          <option value="Хороший">Хороший</option>
          <option value="Відмінний">Відмінний</option>
        </Select>
        <Select
          id="exhibit-hall-add"
          label="Зал"
          value={hallId}
          onChange={(event) => setHallId(event.target.value)}
          required
        >
          <option value="" disabled>
            Оберіть зал
          </option>
          {halls.map((hall) => (
            <option key={hall.id} value={hall.id}>
              {hall.name}
            </option>
          ))}
        </Select>
        <Select
          id="exhibit-responsible-add"
          label="Відповідальний працівник"
          value={responsibleId}
          onChange={(event) => setResponsibleId(event.target.value)}
        >
          <option value="">Не призначено</option>
          {workers.map((worker) => (
            <option key={worker.id} value={worker.id}>
              {worker.first_name} {worker.second_name}
            </option>
          ))}
        </Select>
        <Select
          id="exhibit-photo-add"
          label="Фото (необов’язково)"
          hint={
            photos.length === 0 && !error
              ? "Немає публічних фото. Завантажте їх у розділі «Файли»."
              : undefined
          }
          value={photoId}
          onChange={(event) => setPhotoId(event.target.value)}
        >
          <option value="">Без фото</option>
          {photos.map((photo) => (
            <option key={photo.id} value={photo.id}>
              {photo.original_name}
            </option>
          ))}
        </Select>
        <TextArea
          id="exhibit-description-add"
          label="Опис"
          placeholder="Короткий опис експоната"
          maxLength={500}
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          containerClassName="md:col-span-3"
        />
        <div className="md:col-span-3">
          {error && (
            <p className="mb-3 text-sm text-rose-600" role="alert">
              {error}
            </p>
          )}
          {success && (
            <p className="mb-3 text-sm text-green-600" role="status">
              {success}
            </p>
          )}
          {halls.length === 0 && !error && (
            <p className="mb-3 text-sm text-slate-600">
              Для експоната потрібно обрати зал.
            </p>
          )}
          <Button
            type="submit"
            color="green"
            disabled={busy || halls.length === 0}
          >
            {busy ? "Збереження…" : "Зберегти експонат"}
          </Button>
        </div>
      </form>
    </Card>
  );
}

export default ExhibitAddForm;
