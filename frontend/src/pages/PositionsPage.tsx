import { useContext, useEffect, useState } from "react";
import { H1 } from "../components/Layout/Headers";
import { AppContext } from "../features/AppContext";
import type { ApiClient, PositionRead } from "../api/generated/client";
import PositionBrief from "../components/Position";
import Input from "../components/Input";
import Button from "../components/Button";
import Main from "../components/Main";

function PositionsPage() {
  const context = useContext(AppContext);
  if (!context) throw new Error("AppContext is missing.");
  const { api } = context;

  const [positions, setPositions] = useState<PositionRead[]>([]);
  const [positionTitle, setPositionTitle] = useState<string>("");

  useEffect(() => {
    const getPosition = async () => {
      try {
        const positions = await api.get("/api/staff/positions/");
        setPositions(positions.sort((a, b) => b.id - a.id));
      } catch (error) {
        console.error(error);
      }
    };

    getPosition();
  }, [api]);

  async function onCreatePosition(api: ApiClient, title: string) {
    if (title.trim() === "") {
      alert("Назва посади не може бути пустою.");
      return;
    }

    try {
      const response = await api.post("/api/staff/positions/", {
        body: { title },
        withResponse: true,
      });

      if (response.status === 409) {
        alert("Посада з таким ім'ям уже існує.");
        setPositionTitle("");
        return;
      }

      if (response.status === 404) {
        console.error("POST /api/staff/position status 404.");
        alert("Помилка 404.");
        return;
      }

      if (response.status === 403) {
        alert("У вас немає прав на це.");
        return;
      }

      if (response.status === 422) {
        alert("Спробуйте іншу назву.");
        return;
      }

      if (response.status === 500) {
        alert("Помилка сервера.");
        return;
      }

      setPositions((prev: PositionRead[]): PositionRead[] => [
        response.data,
        ...prev,
      ]);
      setPositionTitle("");
      alert("Посаду успішно додано.");
    } catch (error) {
      console.error(error);
    }
  }

  function onPositionUpdated(updatedPosition: PositionRead) {
    // перебираємо масив посад, та оновлюємо потрібну
    setPositions((prev) =>
      prev.map((position) =>
        position.id === updatedPosition.id ? updatedPosition : position,
      ),
    );
  }

  function onPositionRemoved(removedPositionId: number) {
    const filtered = positions.filter((pos) => pos.id != removedPositionId);
    setPositions(filtered);
  }

  return (
    <Main>
      <H1>Посади</H1>
      <div className="my-4 mx-auto flex flex-row gap-5 justify-between items-end min-w-2xl max-w-3xl">
        <Input
          onChange={(e) => {
            setPositionTitle(e.target.value);
          }}
          value={positionTitle}
          label="Назва посади"
          id="title-input"
        />
        <Button
          color="green"
          onClick={(_) => {
            onCreatePosition(api, positionTitle);
          }}
        >
          Додати
        </Button>
      </div>
      <div className="flex flex-col items-center mt-3 ">
        {positions.length == 0 ? (
          <p>Немає посад</p>
        ) : (
          positions.map((position) => (
            <PositionBrief
              key={position.id}
              position={position}
              onPositionUpdated={onPositionUpdated}
              onPositionDeleted={onPositionRemoved}
            />
          ))
        )}
      </div>
    </Main>
  );
}

export default PositionsPage;
