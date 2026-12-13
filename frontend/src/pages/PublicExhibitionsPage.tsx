import { useContext, useEffect, useState } from "react";
import { H1 } from "../components/Layout/Headers";
import Input from "../components/Input";
import Select from "../components/Select";
import type { ExhibitionPage } from "../api/generated/client";
import { AppContext } from "../features/AppContext";
import Exhibition from "../components/Exhibition";
import FilterPanel from "../components/FilterPanel";
import Main from "../components/Main";

type ExhibitionSort = "title" | "start_date" | "end_date" | "responsible_id";

function limitSortMethod(value: string | null): ExhibitionSort | undefined {
  switch (value) {
    case "title":
    case "start_date":
    case "end_date":
    case "responsible_id":
      return value;
    default:
      return undefined;
  }
}

function PublicExhibitionPage() {
  const context = useContext(AppContext);
  if (!context) throw new Error("AppContext is missing.");

  const { api } = context;

  const [page, setPage] = useState(1);
  const [title, setTitle] = useState<string | null>(null);
  const [description, setDescription] = useState<string | null>(null);
  const [startDate, setStartDate] = useState<string | null>();
  const [endDate, setEndDate] = useState<string | null>(null);
  const [sortMethod, setSortMethod] = useState<string | null>("title");
  const [exhibitions, setExhibitions] = useState<ExhibitionPage["items"]>([]);

  useEffect(() => {
    const fetchExhibitions = async () => {
      try {
        const fetched = await api.get("/api/exhibitions", {
          query: {
            page,
            page_size: 15,
            title,
            description,
            start_date: startDate,
            end_date: endDate,
            sort: limitSortMethod(sortMethod),
          },
        });

        setExhibitions(fetched.items);
      } catch (error) {
        console.error(`GET /api/exhibitions: ${error}`);
        setExhibitions([]);
      }
    };

    fetchExhibitions();
  }, [api, description, endDate, page, sortMethod, startDate, title]);

  return (
    <Main>
      <H1>Виставки</H1>

      <FilterPanel>
        <Input
          id="exhibition-title-filter"
          label="Назва"
          onChange={(event) => {
            setTitle(event.target.value || null);
            setPage(1);
          }}
          fullWidth
        />
        <Input
          id="exhibition-description-filter"
          label="Опис"
          onChange={(event) => {
            setDescription(event.target.value || null);
            setPage(1);
          }}
          fullWidth
        />
        <Input
          id="exhibition-start-date-filter"
          label="Дата початку"
          type="date"
          onChange={(event) => {
            setStartDate(event.target.value || null);
            setPage(1);
          }}
          fullWidth
        />
        <Input
          id="exhibition-end-date-filter"
          label="Дата завершення"
          type="date"
          onChange={(event) => {
            setEndDate(event.target.value || null);
            setPage(1);
          }}
          fullWidth
        />
        <Select
          id="exhibition-sort"
          label="Сортування"
          value={sortMethod ?? "title"}
          onChange={(event) => setSortMethod(event.target.value)}
        >
          <option value="title">Назва</option>
          <option value="start_date">Дата початку</option>
          <option value="end_date">Дата завершення</option>
        </Select>
        <Input
          id="exhibition-page"
          label="Сторінка"
          type="number"
          min={1}
          value={page}
          onChange={(event) => {
            const value = Number(event.target.value);
            setPage(Number.isInteger(value) && value > 0 ? value : 1);
          }}
        />
      </FilterPanel>

      <div className="mx-auto flex w-full max-w-5xl flex-col gap-3 px-5">
        {exhibitions.length === 0 ? (
          <p className="text-center text-slate-600">Виставок не знайдено.</p>
        ) : (
          exhibitions.map((exhibition) => (
            <Exhibition key={exhibition.id} exhibition={exhibition} />
          ))
        )}
      </div>
    </Main>
  );
}

export default PublicExhibitionPage;
