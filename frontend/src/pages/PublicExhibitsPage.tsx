import { useContext, useEffect, useState } from "react";
import { H1 } from "../components/Layout/Headers";
import { PublicExhibitBrief } from "../api/generated/client";
import Exhibit from "../components/Exhibit";
import { AppContext } from "../features/AppContext";
import Input from "../components/Input";
import Select from "../components/Select";
import type { ExhibitCondition, ExhibitSort } from "../api/types";
import FilterPanel from "../components/FilterPanel";
import Main from "../components/Main";

function limitSortMethods(input: string | null): ExhibitSort {
  switch (input) {
    case "name":
    case "period":
    case "condition":
    case "hall_id":
      return input;
    default:
      return undefined;
  }
}

function PublicExhibitsPage() {
  const context = useContext(AppContext);
  if (!context) throw new Error("AppContext is missing.");

  const { api } = context;

  const [exhibitPage, setExhibitPage] = useState<number>(1);
  const [sortMethod, setSortMethod] = useState<string | null>(null);
  const [nameFilter, setNameFilter] = useState<string | null>(null);
  const [descriptionFilter, setDescriptionFilter] = useState<string | null>(
    null,
  );
  const [periodFilter, setPeriodFilter] = useState<string | null>(null);
  const [conditionFilter, setConditionFilter] =
    useState<ExhibitCondition>(null);

  const [exhibits, setExhibits] = useState<PublicExhibitBrief[]>([]);

  useEffect(() => {
    const fetchExhibits = async () => {
      try {
        const fetched = await api.get("/api/exhibits", {
          query: {
            page: exhibitPage,
            page_size: 15,
            condition: conditionFilter,
            name: nameFilter,
            description: descriptionFilter,
            period: periodFilter,
            sort: limitSortMethods(sortMethod),
          },
        });

        setExhibits(fetched.items);
      } catch (e) {
        console.error(`GET /api/exhibits: ${e}`);
      }
    };

    fetchExhibits();
  }, [
    conditionFilter,
    descriptionFilter,
    nameFilter,
    periodFilter,
    sortMethod,
    exhibitPage,
  ]);

  return (
    <Main>
      <H1>Експонати</H1>
      <FilterPanel>
        <Input
          onChange={(e) => {
            setDescriptionFilter(e.target.value || null);
          }}
          label="Опис"
          id="description-filter"
          fullWidth
        />
        <Input
          onChange={(e) => {
            setNameFilter(e.target.value || null);
          }}
          label="Назва"
          id="name-filter"
          fullWidth
        />
        <Input
          onChange={(e) => {
            setPeriodFilter(e.target.value || null);
          }}
          label="Період"
          id="period-filter"
          fullWidth
        />
        <Select
          id="condition-filter"
          label="Стан"
          value={conditionFilter ?? ""}
          onChange={(e) => {
            const value = e.target.value;
            setConditionFilter(
              value === "Потребує реставрації" ||
                value === "Задовільний" ||
                value === "Хороший" ||
                value === "Відмінний"
                ? value
                : null,
            );
          }}
          fullWidth
        >
          {[
            "Потребує реставрації",
            "Задовільний",
            "Хороший",
            "Відмінний",
            null,
          ].map((condition) => (
            <option key={condition ?? "all"} value={condition ?? ""}>
              {condition || "Усі стани"}
            </option>
          ))}
        </Select>
        <Select
          id="sort-input"
          label="Сортування"
          onChange={(e) => {
            setSortMethod(e.target.value);
          }}
        >
          <option value="name">Назва</option>
          <option value="condition">Стан</option>
        </Select>
        <Input
          onChange={(e) => {
            setExhibitPage(Number(e.target.value));
          }}
          type="number"
          min={1}
          id="page-input"
          label="Сторінка"
          value={exhibitPage}
        />
        {/* <Button className="w-full lg:w-auto">Пошук</Button> */}
      </FilterPanel>
      <div className="flex flex-row flex-wrap gap-5 justify-center mx-15 my-5">
        {exhibits.map((exh) => (
          <Exhibit
            key={exh.id}
            id={exh.id}
            photo={exh.photo}
            name={exh.name}
            description={exh.description}
            period={exh.period}
            condition={exh.condition}
            hall_id={exh.hall_id}
          />
        ))}
      </div>
    </Main>
  );
}

export default PublicExhibitsPage;
