import { useContext } from "react";
import { H2 } from "../../components/Layout/Headers";
import StatisticsCard from "../../components/Statistics/StatisticsCard";
import { StatisticsContext } from "../../features/StatisticsContext";
import { toIsoDate } from "../../features/helpers";

function StatisticsDashboardSubpage() {
  const context = useContext(StatisticsContext);
  if (!context) throw new Error("StatisticsContext is missing.");

  const { exhibits, exhibitions, halls, workers } = context;
  const today = toIsoDate(new Date());
  const activeExhibitions = exhibitions.filter((exhibition) => {
    const start = exhibition.start_date.slice(0, 10);
    const end = exhibition.end_date.slice(0, 10);
    return start <= today && today <= end;
  }).length;
  const exhibitsForRestoration = exhibits.filter(
    (exhibit) => exhibit.condition === "Потребує реставрації",
  ).length;

  const cards = [
    { title: "Експонати", value: exhibits.length },
    {
      title: "Активні виставки",
      value: activeExhibitions,
    },
    { title: "Зали", value: halls.length },
    { title: "Працівники", value: workers.length },
    {
      title: "Потребують реставрації",
      value: exhibitsForRestoration,
    },
  ];

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 px-4 py-6 grid grid-cols-4 gap-5">
      <div className="space-y-2 col-span-4">
        <H2>Дашборд</H2>
        <p className="text-center text-slate-600">
          Короткий огляд музейної колекції та роботи музею
        </p>
      </div>

      {cards.map(({ title, value }) => (
        <StatisticsCard key={title} title={title}>
          <p className="text-4xl font-bold text-slate-900">
            {value.toLocaleString("uk-UA")}
          </p>
        </StatisticsCard>
      ))}
    </div>
  );
}

export default StatisticsDashboardSubpage;
