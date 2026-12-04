import { useContext, useEffect, useState } from "react";
import { H1 } from "../components/Headers";
import { PublicExhibitBrief } from "../api/generated/client";
import Exhibit from "../components/Exhibit";
import { AppContext } from "../features/AppContext";
import Input from "../components/Input";
import Button from "../components/Button";
import Select from "../components/Select";
import type { ExhibitCondition, ExhibitSort } from "../api/types";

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

function ExhibitsPage() {
  const appContext = useContext(AppContext);

  const [exhibitPage, setExhibitPage] = useState<number>(1);
  const [sortMethod, setSortMethod] = useState<string | null>(null);
  const [nameFilter, setNameFilter] = useState<string | null>(null);
  const [periodFilter, setPeriodFilter] = useState<string | null>(null);
  const [conditionFilter, setConditionFilter] =
    useState<ExhibitCondition>(null);

  const [exhibits, setExhibits] = useState<PublicExhibitBrief[]>([]);

  const api = appContext.api;

  useEffect(() => {
    const fetchExhibits = async () => {
      try {
        const fetched = await api.get("/api/exhibits", {
          query: {
            page: exhibitPage,
            page_size: 15,
            condition: conditionFilter,
            name: nameFilter,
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
  }, [conditionFilter, nameFilter, periodFilter, sortMethod, exhibitPage]);

  return (
    <main className="flex flex-col gap-7 py-7">
      <H1>Експонати</H1>
      <div className="mx-auto  max-w-5xl  gap-3 px-5 flex flex-row justify-center items-end">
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
          id="page-input"
          label="Сторінка"
          value={exhibitPage}
        />
        {/* <Button className="w-full lg:w-auto">Пошук</Button> */}
      </div>
      <div className="flex flex-row flex-wrap gap-5 justify-center mx-15 my-5">
        {exhibits.map((exh) => (
          <Exhibit
            key={exh.id}
            id={exh.id}
            photo={exh.photo}
            name={exh.name}
            period={exh.period}
            condition={exh.condition}
            hall_id={exh.hall_id}
          />
        ))}
      </div>
    </main>
  );
}

export default ExhibitsPage;
