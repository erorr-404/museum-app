import { useContext, useState } from "react";
import type { PositionRead } from "../api/generated/client";
import Button from "./Button";
import Card from "./Card";
import { H6 } from "./Layout/Headers";
import { AppContext } from "../features/AppContext";
import Input from "./Input";

type PositionBriefProps = {
  position: PositionRead;
  onPositionUpdated: (updatedPosition: PositionRead) => void;
  onPositionDeleted: (deletedPositionId: number) => void;
};

function PositionBrief({
  position,
  onPositionUpdated,
  onPositionDeleted,
}: PositionBriefProps) {
  const context = useContext(AppContext);
  if (!context) throw new Error("AppContext is missing.");
  const { api } = context;

  const [isEdit, setIsEdit] = useState<boolean>(false);
  const [editedTitle, setEditedTitle] = useState<string>(position.title);

  async function onSaveClick() {
    try {
      const response = await api.put("/api/staff/positions/{id}", {
        path: { id: position.id },
        body: { title: editedTitle },
        withResponse: true,
      });

      if (response.ok) {
        onPositionUpdated(response.data);
        alert("Збережено!");
        setIsEdit(false);
        setEditedTitle(response.data.title);
        return;
      }

      if (response.status === 404) {
        alert("Посаду не знайдено.");
        return;
      }

      if (response.status === 422) {
        alert("Посада з такою назвою вже існує.");
        setEditedTitle(position.title);
        return;
      }

      console.warn("Unhandled status:", response);
    } catch (error) {
      console.error(error);
      alert("Під час збереження виникла помилка.");
    }
  }

  async function onDeleteClick() {
    try {
      const response = await api.delete("/api/staff/positions/{id}", {
        path: { id: position.id },
        withResponse: true,
      });

      if (response.ok) {
        alert("Посаду видалено.");
        onPositionDeleted(position.id);
        return;
      }

      if (response.status === 404) {
        alert("Посаду не знайдено.");
        return;
      }

      console.error(
        "DELETE /api/staff/position/{id} failed: ",
        response.status,
      );
    } catch (error) {
      console.error(error);
      alert("Під час видалення виникла помилка.");
    }
  }

  return (
    <Card className="flex flex-row justify-between content-between gap-5 min-w-2xl max-w-3xl">
      {!isEdit ? (
        <>
          <H6 className="flex-1 text-left my-auto">{position.title}</H6>
          <Button onClick={(_) => setIsEdit(!isEdit)}>Редагувати</Button>
          <Button onClick={(_) => onDeleteClick()} color="red">
            Видалити
          </Button>
        </>
      ) : (
        <>
          <Input
            className="flex-1"
            value={editedTitle}
            onChange={(e) => setEditedTitle(e.target.value)}
            id={`position-edit-${position.id}`}
          />
          <div className="flex flex-row gap-5">
            <Button onClick={(_) => onSaveClick()} color="green">
              Зберегти
            </Button>
            <Button onClick={(_) => setIsEdit(false)} color="red">
              Скасувати
            </Button>
          </div>
        </>
      )}
    </Card>
  );
}

export default PositionBrief;
