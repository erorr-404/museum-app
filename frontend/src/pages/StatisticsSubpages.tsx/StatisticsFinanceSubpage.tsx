import { useContext, useEffect, useState } from "react";
import { H2 } from "../../components/Layout/Headers";
import { StatisticsContext } from "../../features/StatisticsContext";
import { AppContext } from "../../features/AppContext";
import { formatPrice, toIsoDate } from "../../features/helpers";
import StatisticsCard from "../../components/Statistics/StatisticsCard";
import Input from "../../components/Input";
import Select from "../../components/Select";
import {
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  createHorizontalChart,
} from "recharts";
import type { SalesDynamicsPoint } from "../../api/generated/client";

type SamplingType = "day" | "week" | "month" | "year";

function ToSamplingType(
  value: string,
  defaultVal: SamplingType = "week",
): SamplingType {
  const allowed: SamplingType[] = ["day", "week", "month", "year"];
  const sampling = value.trim();

  return allowed.includes(sampling as SamplingType)
    ? (sampling as SamplingType)
    : defaultVal;
}

function parseIsoDate(value: string): Date {
  return new Date(`${value}T00:00:00`);
}

function FinanceStatisticsPage() {
  const apiContext = useContext(AppContext);
  if (!apiContext) throw new Error("AppContext is missing.");
  const { api } = apiContext;

  const context = useContext(StatisticsContext);
  if (!context) throw new Error("StatisticsContext is missing.");
  const {
    lastFinanceStats,
    setLastFinanceStats,
    salesDynamics,
    setSalesDynamics,
  } = context;

  let now = new Date();
  now.setMonth(now.getMonth() - 1);

  const [startDate, setStartDate] = useState<Date>(now);
  const [endDate, setEndDate] = useState<Date>(new Date());
  const [sampling, setSampling] = useState<SamplingType>("day");

  useEffect(() => {
    const getFinance = async () => {
      try {
        setLastFinanceStats(
          await api.get("/api/staff/statistics/finance/general", {
            query: {
              start: toIsoDate(startDate),
              end: toIsoDate(endDate),
            },
          }),
        );
      } catch (error) {
        console.error(error);
      }
    };

    const getDynamics = async () => {
      try {
        setSalesDynamics(
          await api.get("/api/staff/statistics/finance/dynamics", {
            query: {
              start: toIsoDate(startDate),
              end: toIsoDate(endDate),
              sampling,
            },
          }),
        );
      } catch (error) {
        console.error(error);
      }
    };

    Promise.all([getFinance(), getDynamics()]);
  }, [endDate, sampling, startDate]);

  type SalesDynamicsChartPoint = Omit<SalesDynamicsPoint, "total_income"> & {
    total_income: number;
  };

  const Typed = createHorizontalChart<
    SalesDynamicsChartPoint,
    string,
    number
  >()({
    XAxis,
    YAxis,
    Tooltip,
    Line,
  });
  const chartData: SalesDynamicsChartPoint[] = (salesDynamics?.data ?? []).map(
    (point) => ({
      ...point,
      total_income: Number(point.total_income),
    }),
  );

  return (
    <div className="mx-auto w-full max-w-6xl space-y-4 px-4 py-6 grid grid-cols-4 gap-5">
      <div className="space-y-2 col-span-4 ">
        <H2>Фінансова статистика</H2>
        <p className="text-center text-slate-600">
          Показники продажів і повернень за вибраний період
        </p>
      </div>

      <StatisticsCard title="Період" className="col-span-4">
        <div className="grid gap-4 sm:grid-cols-3">
          <Input
            label="Від"
            id="from-input"
            type="date"
            value={toIsoDate(startDate)}
            max={toIsoDate(endDate)}
            onChange={(event) => {
              if (event.target.value) {
                setStartDate(parseIsoDate(event.target.value));
              }
            }}
          />

          <Input
            label="До"
            id="to-input"
            type="date"
            value={toIsoDate(endDate)}
            min={toIsoDate(startDate)}
            onChange={(event) => {
              if (event.target.value) {
                setEndDate(parseIsoDate(event.target.value));
              }
            }}
          />
          <Select
            value={sampling}
            id="sampling-rate-select"
            label="Квантування"
            onChange={(e) => setSampling(ToSamplingType(e.target.value))}
          >
            <option value="year">Рік</option>
            <option value="month">Місяць</option>
            <option value="week">Тиждень</option>
            <option value="day">День</option>
          </Select>
        </div>
      </StatisticsCard>

      <StatisticsCard title="Загальний дохід">
        <p className="text-3xl font-bold text-emerald-700">
          {lastFinanceStats ? formatPrice(lastFinanceStats.total_income) : "—"}
        </p>
      </StatisticsCard>

      <StatisticsCard title="Продані квитки">
        <p className="text-3xl font-bold text-slate-900">
          {lastFinanceStats?.sold_tickets.toLocaleString("uk-UA") ?? "—"}
        </p>
      </StatisticsCard>

      <StatisticsCard title="Середня вартість квитка">
        <p className="text-3xl font-bold text-slate-900">
          {lastFinanceStats
            ? formatPrice(lastFinanceStats.average_ticket_cost)
            : "—"}
        </p>
      </StatisticsCard>

      <StatisticsCard title="Повернення">
        <p className="text-2xl font-bold text-slate-900">
          {lastFinanceStats?.refunded_count.toLocaleString("uk-UA") ?? "—"}
        </p>
        <p className="text-slate-600">
          Сума повернень:{" "}
          {lastFinanceStats
            ? formatPrice(lastFinanceStats.refunded_price)
            : "—"}
        </p>
      </StatisticsCard>

      <StatisticsCard
        title="Дохід за категоріями"
        className="sm:col-span-2 lg:col-span-4"
      >
        <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              label: "Дорослий",
              income: lastFinanceStats?.income_per_category.adult,
              tickets: lastFinanceStats?.per_category.adult,
            },
            {
              label: "Студентський",
              income: lastFinanceStats?.income_per_category.student,
              tickets: lastFinanceStats?.per_category.student,
            },
            {
              label: "Дитячий",
              income: lastFinanceStats?.income_per_category.child,
              tickets: lastFinanceStats?.per_category.child,
            },
            {
              label: "Пільговий",
              income: lastFinanceStats?.income_per_category.pilga,
              tickets: lastFinanceStats?.per_category.pilga,
            },
          ].map(({ label, income, tickets }) => (
            <div key={label} className="rounded-lg bg-slate-50 p-4">
              <p className="font-medium text-slate-700">{label}</p>
              <p className="mt-1 text-xl font-semibold text-slate-900">
                {income !== undefined ? formatPrice(income) : "—"}
              </p>
              <p className="mt-1 text-sm text-slate-500">
                {tickets !== undefined ? `${tickets} квитків` : "—"}
              </p>
            </div>
          ))}
        </dl>
      </StatisticsCard>

      <StatisticsCard title="Динаміка продажів" className="col-span-4">
        <Typed.LineChart
          style={{
            width: "100%",
            height: "100%",
            maxHeight: "70vh",
            aspectRatio: 2,
          }}
          responsive
          data={chartData}
          margin={{
            top: 5,
            right: 0,
            left: 0,
            bottom: 5,
          }}
        >
          <CartesianGrid />
          <Typed.XAxis dataKey="period" />
          <Typed.YAxis yAxisId="tickets" width="auto" color="#fffff" />
          <Typed.YAxis yAxisId="income" orientation="right" width={80} />
          <Tooltip />
          <Legend />
          <Typed.Line
            dataKey="sold_tickets"
            yAxisId="tickets"
            name="Продані квитки"
          />
          <Typed.Line dataKey="total_income" yAxisId="income" name="Дохід, ₴" />
        </Typed.LineChart>
      </StatisticsCard>
    </div>
  );
}

export default FinanceStatisticsPage;
