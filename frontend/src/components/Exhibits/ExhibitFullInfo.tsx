import { useContext, useEffect, useState, type FormEvent } from "react";
import type {
  ExhibitRead,
  FileRead,
  HallRead,
  WorkerRead,
} from "../../api/generated/client";
import NoPhoto from "../../assets/notfound.png";
import { AppContext } from "../../features/AppContext";
import { ExhibitContext } from "../../features/ExhibitContext";
import Button from "../Button";
import Card from "../Card";
import Input from "../Input";
import { H3 } from "../Layout/Headers";
import Select from "../Select";
import TextArea from "../TextArea";

type ExhibitFullInfoProps = {
  halls: HallRead[];
  workers: WorkerRead[];
  className?: string;
};

function ExhibitFullInfo({
  halls,
  workers,
  className = "",
}: ExhibitFullInfoProps) {
  const appContext = useContext(AppContext);
  if (!appContext) throw new Error("AppContext is missing.");
  const { api } = appContext;

  const exhibitContext = useContext(ExhibitContext);
  if (!exhibitContext) throw new Error("ExhibitContext was not provided.");
  const { selectedExhibit, updateExhibit, removeExhibit } = exhibitContext;

  const [photos, setPhotos] = useState<FileRead[]>([]);
  const [isEdit, setIsEdit] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [period, setPeriod] = useState("");
  const [condition, setCondition] =
    useState<ExhibitRead["condition"]>("Задовільний");
  const [hallId, setHallId] = useState(-1);
  const [responsibleId, setResponsibleId] = useState(-1);
  const [photoId, setPhotoId] = useState(-1);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const currentPhoto = selectedExhibit?.photo;
  const photoOptions =
    currentPhoto && !photos.some((photo) => photo.id === currentPhoto.id)
      ? [currentPhoto, ...photos]
      : photos;

  function resetFields() {
    setName(selectedExhibit?.name ?? "");
    setDescription(selectedExhibit?.description ?? "");
    setPeriod(selectedExhibit?.period ?? "");
    setCondition(selectedExhibit?.condition ?? "Задовільний");
    setHallId(selectedExhibit?.hall_id ?? -1);
    setResponsibleId(selectedExhibit?.responsible_id ?? -1);
    setPhotoId(selectedExhibit?.photo?.id ?? -1);
  }

  useEffect(() => {
    resetFields();
    setIsEdit(false);
    setSaveError("");
    setDeleteError("");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedExhibit?.id]);

  useEffect(() => {
    let cancelled = false;

    async function loadPhotos() {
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
      } catch (error) {
        console.error("Failed to load exhibit edit photos:", error);
      }
    }

    void loadPhotos();
    return () => {
      cancelled = true;
    };
  }, [api]);

  async function saveExhibit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedExhibit) return;

    setSaving(true);
    setSaveError("");
    try {
      const response = await api.put("/api/staff/exhibits/{id}", {
        path: { id: selectedExhibit.id },
        body: {
          photo: photoId < 0 ? null : photoId,
          name: name.trim(),
          description: description.trim(),
          period: period.trim(),
          condition,
          hall_id: hallId,
          responsible_id: responsibleId < 0 ? null : responsibleId,
        },
        withResponse: true,
      });

      if (!response.ok) {
        setSaveError(
          response.status === 403
            ? "У вас немає дозволу редагувати експонати."
            : response.status === 404
              ? "Експонат, зал або відповідальний працівник не знайдено."
              : response.status === 422
                ? "Перевірте введені дані."
                : "Не вдалося зберегти зміни експоната.",
        );
        return;
      }

      updateExhibit(response.data);
      setIsEdit(false);
    } catch (error) {
      console.error("Failed to update exhibit:", error);
      setSaveError("Помилка з'єднання під час збереження експоната.");
    } finally {
      setSaving(false);
    }
  }

  async function deleteExhibit() {
    if (!selectedExhibit || deleting) return;
    if (!window.confirm(`Видалити експонат «${selectedExhibit.name}»?`)) {
      return;
    }

    setDeleting(true);
    setDeleteError("");
    try {
      const response = await api.delete("/api/staff/exhibits/{id}", {
        path: { id: selectedExhibit.id },
        withResponse: true,
      });

      if (!response.ok) {
        setDeleteError(
          response.status === 403
            ? "У вас немає дозволу видаляти експонати."
            : response.status === 404
              ? "Експонат не знайдено. Оновіть список."
              : response.status === 409
                ? "Експонат не можна видалити, бо він використовується в іншому записі."
                : "Не вдалося видалити експонат.",
        );
        return;
      }

      removeExhibit(selectedExhibit.id);
    } catch (error) {
      console.error("Failed to delete exhibit:", error);
      setDeleteError("Помилка з'єднання під час видалення експоната.");
    } finally {
      setDeleting(false);
    }
  }

  if (!selectedExhibit) {
    return (
      <Card className={`h-max ${className}`}>
        <H3 className="my-7">Експонат не обрано</H3>
      </Card>
    );
  }

  return (
    <Card className={`h-max p-0! ${className}`}>
      <img
        className="max-h-56 hover:max-h-128 w-full rounded-t-xl object-cover transition-[max-height] duration-300 ease-in-out"
        src={selectedExhibit.photo?.url || NoPhoto}
        alt={`Фото експоната ${selectedExhibit.name}`}
      />
      <div className="flex flex-col gap-5 p-5">
        {isEdit ? (
          <form
            id="edit-exhibit-form"
            onSubmit={saveExhibit}
            className="flex flex-col gap-5"
          >
            <Input
              id="exhibit-edit-name"
              label="Назва"
              maxLength={150}
              required
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
            <Input
              id="exhibit-edit-period"
              label="Часовий період"
              maxLength={100}
              required
              value={period}
              onChange={(event) => setPeriod(event.target.value)}
            />
            <TextArea
              id="exhibit-edit-description"
              label="Опис"
              maxLength={500}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
            />
            <Select
              id="exhibit-edit-condition"
              label="Стан"
              value={condition}
              onChange={(event) =>
                setCondition(event.target.value as ExhibitRead["condition"])
              }
            >
              <option value="Потребує реставрації">Потребує реставрації</option>
              <option value="Задовільний">Задовільний</option>
              <option value="Хороший">Хороший</option>
              <option value="Відмінний">Відмінний</option>
            </Select>
            <Select
              id="exhibit-edit-hall"
              label="Зал"
              value={hallId}
              onChange={(event) => setHallId(Number(event.target.value))}
              required
            >
              {halls.map((hall) => (
                <option key={hall.id} value={hall.id}>
                  {hall.name}
                </option>
              ))}
            </Select>
            <Select
              id="exhibit-edit-responsible"
              label="Відповідальний працівник"
              value={responsibleId}
              onChange={(event) => setResponsibleId(Number(event.target.value))}
            >
              <option value={-1}>Не призначено</option>
              {workers.map((worker) => (
                <option key={worker.id} value={worker.id}>
                  {worker.first_name} {worker.second_name}
                </option>
              ))}
            </Select>
            <Select
              id="exhibit-edit-photo"
              label="Фото"
              value={photoId}
              onChange={(event) => setPhotoId(Number(event.target.value))}
            >
              <option value={-1}>Немає</option>
              {photoOptions.map((photo) => (
                <option key={photo.id} value={photo.id}>
                  {photo.original_name}
                </option>
              ))}
            </Select>
          </form>
        ) : (
          <>
            <H3>{selectedExhibit.name}</H3>
            {selectedExhibit.description && (
              <p className="whitespace-pre-wrap">
                {selectedExhibit.description}
              </p>
            )}
            <p>Період: {selectedExhibit.period}</p>
            <p>Стан: {selectedExhibit.condition}</p>
            <p>Зал: {selectedExhibit.hall.name}</p>
            <p>
              Відповідальний:{" "}
              {selectedExhibit.responsible
                ? `${selectedExhibit.responsible.first_name} ${selectedExhibit.responsible.second_name}`
                : "Не призначено"}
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
              form="edit-exhibit-form"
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
              onClick={deleteExhibit}
            >
              {deleting ? "Видалення…" : "Видалити"}
            </Button>
          </>
        )}
      </div>
    </Card>
  );
}

export default ExhibitFullInfo;
