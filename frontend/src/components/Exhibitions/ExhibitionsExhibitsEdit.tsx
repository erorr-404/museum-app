import { useContext, useEffect, useState, type FormEvent } from "react";
import { H4 } from "../Layout/Headers";
import { AppContext } from "../../features/AppContext";
import { ExhibitionContext } from "../../features/ExhibitionContext";
import type { ExhibitionRead, ExhibitRead } from "../../api/generated/client";
import Button from "../Button";
import Input from "../Input";

type ExhibitionExhibitsEditProps = {
  exhibition: ExhibitionRead;
};

const PAGE_SIZE = 255;

function ExhibitionExhibitsEdit({ exhibition }: ExhibitionExhibitsEditProps) {
  const appContext = useContext(AppContext);
  if (!appContext) throw new Error("AppContext is missing.");
  const { api } = appContext;

  const exhibitionContext = useContext(ExhibitionContext);
  if (!exhibitionContext) throw new Error("ExhibitionContext is missing.");
  const { updateExhibition } = exhibitionContext;

  const [exhibits, setExhibits] = useState<ExhibitRead[]>([]);
  const [selectedIds, setSelectedIds] = useState<number[]>(() =>
    exhibition.exhibits.map((exhibit) => exhibit.id),
  ); // використовується для забезпечення унікальності
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [saveError, setSaveError] = useState("");
  const [saveMessage, setSaveMessage] = useState("");

  const [isEdit, setIsEdit] = useState<boolean>(false);

  useEffect(() => {
    setSelectedIds(exhibition.exhibits.map((exhibit) => exhibit.id));
  }, [exhibition.id, exhibition.exhibits]);

  useEffect(() => {
    let cancelled = false;

    async function loadExhibits() {
      setLoading(true);
      setLoadError("");

      try {
        const items: ExhibitRead[] = [];
        let page = 1;
        let total = 0;

        do {
          const result = await api.get("/api/staff/exhibits/", {
            query: {
              name: search.trim() || undefined,
              page,
              page_size: PAGE_SIZE,
              sort: "name",
              direction: "asc",
            },
          });
          items.push(...result.items);
          total = result.total;
          page += 1;
        } while (!cancelled && items.length < total);

        if (cancelled) return;

        const exhibitsById = new Map<number, ExhibitRead>();
        exhibition.exhibits.forEach((exhibit) =>
          exhibitsById.set(exhibit.id, exhibit),
        );
        items.forEach((exhibit) => exhibitsById.set(exhibit.id, exhibit));
        setExhibits([...exhibitsById.values()]);
      } catch (error) {
        console.error("Failed to load exhibits:", error);
        if (!cancelled) setLoadError("Не вдалося завантажити експонати.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    const timeout = window.setTimeout(
      () => void loadExhibits(),
      search ? 250 : 0,
    );
    return () => {
      cancelled = true;
      window.clearTimeout(timeout);
    };
  }, [api, exhibition, search]);

  const visibleExhibits = exhibits.filter((exhibit) =>
    exhibit.name
      .toLocaleLowerCase("uk")
      .includes(search.trim().toLocaleLowerCase("uk")),
  );

  function toggleExhibit(exhibitId: number) {
    setSelectedIds((current) =>
      current.includes(exhibitId)
        ? current.filter((id) => id !== exhibitId)
        : [...current, exhibitId],
    );
    setSaveError("");
    setSaveMessage("");
  }

  function cancelChanges() {
    setSelectedIds(exhibition.exhibits.map((exhibit) => exhibit.id));
    setSearch("");
    setSaveError("");
    setSaveMessage("");
    setIsEdit(false);
  }

  async function saveChanges(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setSaveError("");
    setSaveMessage("");
    setIsEdit(false);

    const currentIds = new Set(
      exhibition.exhibits.map((exhibit) => exhibit.id),
    );
    const nextIds = new Set(selectedIds);
    const toAdd = selectedIds.filter((id) => !currentIds.has(id));
    const toRemove = [...currentIds].filter((id) => !nextIds.has(id));
    let failureStatus: number | null = null;

    try {
      for (const exhibitId of toAdd) {
        const response = await api.post(
          "/api/staff/exhibitions/{exhibition_id}/exhibits/{exhibit_id}",
          {
            path: { exhibition_id: exhibition.id, exhibit_id: exhibitId },
            withResponse: true,
          },
        );
        if (!response.ok && failureStatus === null)
          failureStatus = response.status as number;
      }

      for (const exhibitId of toRemove) {
        const response = await api.delete(
          "/api/staff/exhibitions/{exhibition_id}/exhibits/{exhibit_id}",
          {
            path: { exhibition_id: exhibition.id, exhibit_id: exhibitId },
            withResponse: true,
          },
        );
        if (!response.ok && failureStatus === null)
          failureStatus = response.status as number;
      }

      const updatedExhibition = await api.get("/api/staff/exhibitions/{id}", {
        path: { id: exhibition.id },
      });
      updateExhibition(updatedExhibition);
      setSelectedIds(updatedExhibition.exhibits.map((exhibit) => exhibit.id));

      if (failureStatus !== null) {
        setSaveError(
          failureStatus === 403
            ? "У вас немає дозволу змінювати склад виставки."
            : "Не вдалося зберегти всі зміни. Список оновлено за даними сервера.",
        );
      } else {
        setSaveMessage("Склад виставки збережено.");
      }
    } catch (error) {
      console.error("Failed to save exhibition exhibits:", error);
      setSaveError("Помилка з'єднання під час збереження експонатів.");
      try {
        const updatedExhibition = await api.get("/api/staff/exhibitions/{id}", {
          path: { id: exhibition.id },
        });
        updateExhibition(updatedExhibition);
        setSelectedIds(updatedExhibition.exhibits.map((exhibit) => exhibit.id));
      } catch (refreshError) {
        console.error("Failed to refresh exhibition after save:", refreshError);
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={saveChanges} className="flex flex-col gap-3">
      <H4>Експонати виставки</H4>
      {isEdit ? (
        <>
          <Input
            id={`exhibit-search-${exhibition.id}`}
            type="search"
            label="Пошук"
            placeholder="Введіть назву експоната"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />

          {loading ? (
            <p>Завантаження експонатів…</p>
          ) : loadError ? (
            <p role="alert" className="text-sm text-rose-600">
              {loadError}
            </p>
          ) : visibleExhibits.length === 0 ? (
            <p>Експонатів за цим запитом не знайдено.</p>
          ) : (
            <div className="flex max-h-64 flex-col gap-2 overflow-y-auto">
              {visibleExhibits.map((exhibit) => (
                <label
                  key={exhibit.id}
                  htmlFor={`exhibit-${exhibition.id}-${exhibit.id}`}
                  className="flex cursor-pointer flex-row items-center gap-2"
                >
                  <input
                    type="checkbox"
                    id={`exhibit-${exhibition.id}-${exhibit.id}`}
                    checked={selectedIds.includes(exhibit.id)}
                    disabled={saving}
                    onChange={() => toggleExhibit(exhibit.id)}
                  />
                  <span>{exhibit.name}</span>
                </label>
              ))}
            </div>
          )}
        </>
      ) : (
        <div className="flex flex-col gap-1">
          {exhibition.exhibits.map((exhibit) => (
            <p>{exhibit.name}</p>
          ))}
        </div>
      )}

      {saveError && (
        <p role="alert" className="text-sm text-rose-600">
          {saveError}
        </p>
      )}
      {saveMessage && (
        <p role="status" className="text-sm text-green-700">
          {saveMessage}
        </p>
      )}

      {isEdit ? (
        <>
          <Button
            type="submit"
            color="green"
            disabled={saving || loading || Boolean(loadError)}
          >
            {saving ? "Збереження…" : "Зберегти"}
          </Button>
          <Button
            type="button"
            color="gray"
            disabled={saving}
            onClick={cancelChanges}
          >
            Скасувати
          </Button>
        </>
      ) : (
        <Button onClick={(_) => setIsEdit(true)}>Редагувати</Button>
      )}
    </form>
  );
}

export default ExhibitionExhibitsEdit;
