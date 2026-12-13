import { useContext, useEffect, useState } from "react";
import { H2 } from "../../components/Layout/Headers";
import { StatisticsContext } from "../../features/StatisticsContext";
import type { ExhibitRead } from "../../api/generated/client";
import StatisticsCard from "../../components/Statistics/StatisticsCard";
import {
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts";

type Condition =
  | "Потребує реставрації"
  | "Задовільний"
  | "Хороший"
  | "Відмінний";

const CONDITIONS: Condition[] = [
  "Потребує реставрації",
  "Задовільний",
  "Хороший",
  "Відмінний",
];
const CONDITION_COLORS = ["#C10007", "#f54900", "#007a55", "#0069a8"];

type ExhibitStats = {
  totalCount: number;
  conditionRecords: Record<Condition, number>;
  noResponsible: ExhibitRead[];
  noExhibitions: ExhibitRead[];
};

function StatisticsExhibitsSubpage() {
  const context = useContext(StatisticsContext);
  if (!context) throw new Error("StatisticsContext is missing.");
  const { exhibits, exhibitions } = context;

  const [stats, setStats] = useState<ExhibitStats | null>(null);

  useEffect(() => {
    const totalCount = exhibits.length;
    const conditionRecords: Record<Condition, number> = {
      "Потребує реставрації": 0,
      Задовільний: 0,
      Хороший: 0,
      Відмінний: 0,
    };

    exhibits.map((exhibit) => {
      conditionRecords[exhibit.condition] += 1;
    });

    const noResponsible = exhibits.filter(
      (exhibit) => exhibit.responsible_id === null,
    );

    const noExhibitions = exhibits.filter((exhibit) => {
      exhibitions.map((exhibition) => {
        exhibition.exhibits.map((exh) => {
          if (exhibit.id === exh.id) true;
        });
      });

      return false;
    });

    setStats({
      totalCount,
      conditionRecords,
      noResponsible,
      noExhibitions,
    });
  }, [exhibits]);

  const conditionData = CONDITIONS.map((condition) => ({
    condition,
    count: stats?.conditionRecords[condition] ?? 0,
  }));

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 px-4 py-6 grid grid-cols-3 gap-5">
      <div className="space-y-2 col-span-4">
        <H2>Музейний фонд</H2>
        <p className="text-center text-slate-600">
          Статистика експонатів та їх станів
        </p>
      </div>

      <StatisticsCard title="Всього експонатів">
        <p className="text-3xl font-bold">{stats?.totalCount} шт</p>
      </StatisticsCard>
      <StatisticsCard title="Без відповідальних">
        {stats?.noResponsible.length === 0 ? (
          <p className="text-3xl font-bold text-emerald-700">Немає</p>
        ) : (
          <div>
            <p className="text-3xl font-bold text-red-700">
              {stats?.noResponsible.length} шт
            </p>
            <ul>
              {stats?.noResponsible.map((exh) => (
                <li className="text-red-700 text-sm">{exh.name}</li>
              ))}
            </ul>
          </div>
        )}
      </StatisticsCard>
      <StatisticsCard title="Без виставок">
        {stats?.noExhibitions.length === 0 ? (
          <p className="text-3xl font-bold text-emerald-700">Немає</p>
        ) : (
          <div>
            <p className="text-3xl font-bold text-red-700">
              {stats?.noExhibitions.length} шт
            </p>
            <ul>
              {stats?.noExhibitions.map((exh) => (
                <li className="text-red-700 text-sm">{exh.name}</li>
              ))}
            </ul>
          </div>
        )}
      </StatisticsCard>
      <StatisticsCard title="Стан фонду" className="col-span-3">
        <div className="h-80 w-full">
          {stats?.totalCount ? (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={conditionData}
                  dataKey="count"
                  nameKey="condition"
                  cx="50%"
                  cy="50%"
                  outerRadius="75%"
                  label
                >
                  {conditionData.map((entry, index) => (
                    <Cell
                      key={entry.condition}
                      fill={CONDITION_COLORS[index]}
                    />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <p className="flex h-full items-center justify-center text-slate-500">
              {stats ? "Експонатів поки немає" : "Завантаження статистики…"}
            </p>
          )}
        </div>
      </StatisticsCard>
    </div>
  );
}

export default StatisticsExhibitsSubpage;
