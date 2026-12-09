import { useContext, useEffect, useState } from "react";
import Card from "../Card";
import { HallContext } from "../../features/SelectedHallContext";
import { H3, H4 } from "../Layout/Headers";
import NotFound from "../../assets/notfound.png";
import { getWorkerShortName, getWorkerWithLogin } from "../../features/helpers";
import Button from "../Button";
import Input from "../Input";
import Select from "../Select";
import type { FileRead, WorkerRead } from "../../api/generated/client";
import { AppContext } from "../../features/AppContext";

function HallFullInfo({ className }: { className: string }) {
  const appContext = useContext(AppContext);
  if (!appContext) throw new Error("AppContext is missing.");
  const { api } = appContext;

  const hallContext = useContext(HallContext);
  if (!hallContext) throw new Error("HallContext is missing.");
  const { selectedHall, removeHall, updateHall } = hallContext;

  const [isEdit, setIsEdit] = useState<boolean>(false);
  const [workers, setWorkers] = useState<WorkerRead[]>([]);
  const [photos, setPhotos] = useState<FileRead[]>();

  const [hallTitle, setHallTitle] = useState<string>("");
  const [hallPhoto, setHallPhoto] = useState<number>(-1);
  const [hallDescription, setHallDescription] = useState<string>("");
  const [hallResponsible, setHallResponsible] = useState<number>();

  function resetFields() {
    setHallTitle(selectedHall?.name || "");
    setHallDescription(selectedHall?.description || "");
    setHallResponsible(selectedHall?.responsible_id ?? -1);
    setHallPhoto(selectedHall?.photo?.id ?? -1);
  }

  useEffect(() => {
    const getWorkers = async () => {
      try {
        const workers = await api.get("/api/staff/workers/");
        setWorkers(workers);
      } catch (error) {
        console.error(error);
      }
    };

    const getPhotos = async () => {
      try {
        const files = await api.get("/api/staff/files", {
          query: {
            mime: ["image/png", "image/jpeg", "image/webp"],
            page_size: 255,
          },
        });
        setPhotos(files.items);
      } catch (error) {
        console.error(error);
      }
    };

    void Promise.all([getWorkers(), getPhotos()]);
  }, [api]);

  useEffect(() => {
    resetFields();
  }, [selectedHall]);

  async function saveHall() {
    if (!selectedHall) return;

    try {
      const response = await api.put("/api/staff/halls/{id}", {
        path: { id: selectedHall?.id },
        body: {
          photo: hallPhoto < 0 ? null : hallPhoto,
          name: hallTitle,
          description: hallDescription,
          responsible_id:
            hallResponsible === undefined || hallResponsible < 0
              ? null
              : hallResponsible,
        },
        withResponse: true,
      });

      if (response.ok) {
        alert("Збережено!");
        updateHall(response.data);
        return;
      }

      if (response.status === 404) {
        alert("Приміщення не знайдено.");
        resetFields();
        setIsEdit(false);
        return;
      }

      if (response.status === 403) {
        alert("У вас немає прав на це.");
        resetFields();
        setIsEdit(false);
        return;
      }

      alert("Помилка збереження");
      console.error(response);
    } catch (error) {
      alert("Помилка з'єднання.");
      console.error(error);
    }

    setIsEdit(false);
  }

  async function cancelSaveHall() {
    resetFields();
    setIsEdit(false);
  }

  async function onRemoveHall() {
    if (!selectedHall) return;

    try {
      const response = await api.delete("/api/staff/halls/{id}", {
        path: { id: selectedHall?.id },
        withResponse: true,
      });

      if (!response.ok) {
        if (response.status === 404) {
          alert("Приміщення не знайдено.");
          return;
        }

        if (response.status === 403) {
          alert("У вас немає прав на це.");
          return;
        }

        if (response.status === 409) {
          alert("Не можна видалити приміщення, у якому досі є експонати.");
          return;
        }

        alert("Помилка сервера.");
        return;
      }

      alert("Приміщення видалено!");
      removeHall(selectedHall.id);
      return;
    } catch (error) {
      alert("Помилка під час видалення.");
      console.error(error);
    }
  }

  if (!selectedHall) {
    return (
      <Card className={`py-7 h-max ${className}`}>
        <H3>Приміщення не обрано</H3>
      </Card>
    );
  }

  return (
    <Card className={`p-0! h-max ${className}`}>
      <img
        className="rounded-t-xl w-full"
        src={selectedHall.photo?.url || NotFound}
        alt={`Image of ${selectedHall.name}`}
      />
      <div className="flex flex-col gap-5 p-5">
        {/* Фото */}
        {isEdit && (
          <Select
            onChange={(e) => setHallPhoto(Number(e.target.value))}
            value={hallPhoto}
            id="photo-select"
            label="Фото"
          >
            <option value="-1">Немає</option>
            {photos?.map((photo) => (
              <option key={photo.id} value={photo.id}>
                {photo.original_name}
              </option>
            ))}
          </Select>
        )}

        {/* Назва */}
        {isEdit ? (
          <Input
            value={hallTitle}
            onChange={(e) => setHallTitle(e.target.value)}
            id="title-input"
            label="Назва"
          />
        ) : (
          <H3>{selectedHall?.name}</H3>
        )}

        {/* Опис */}
        {isEdit ? (
          <Input
            value={hallDescription}
            onChange={(e) => setHallDescription(e.target.value)}
            type="text"
            label="Опис"
            id="description-input"
          />
        ) : (
          <p> {selectedHall.description} </p>
        )}

        {/* Відповідальний */}

        {isEdit ? (
          <Select
            label="Відповідальний"
            value={hallResponsible}
            onChange={(e) => setHallResponsible(Number(e.target.value))}
            id="responsible-select"
          >
            <option value="-1">Немає</option>
            {workers.map((worker) => (
              <option key={worker.id} value={worker.id}>
                {getWorkerWithLogin(worker)}
              </option>
            ))}
          </Select>
        ) : (
          <>
            {selectedHall.responsible_id !== null &&
            selectedHall.responsible ? (
              <p>
                Відповідальний: {getWorkerShortName(selectedHall.responsible)}
              </p>
            ) : (
              <p>відповідального не призначено.</p>
            )}
          </>
        )}

        {!isEdit && (
          <>
            <H4>Експонати</H4>
            <ul className="mx-5 list-disc ">
              {selectedHall.exhibits.map((exhibit) => (
                <li> {exhibit.name} </li>
              ))}
            </ul>
          </>
        )}

        <div className="flex flex-row gap-5">
          {isEdit ? (
            <>
              <Button onClick={(_) => saveHall()} color="green">
                Зберегти
              </Button>
              <Button onClick={(_) => cancelSaveHall()} color="gray">
                Скасувати
              </Button>
            </>
          ) : (
            <Button onClick={(_) => setIsEdit(true)}>Редагувати</Button>
          )}
          <Button onClick={(_) => onRemoveHall()} color="red">
            Видалити
          </Button>
        </div>
      </div>
    </Card>
  );
}

export default HallFullInfo;
