import { useContext, useEffect, useState } from "react";
import { Outlet } from "react-router";
import type {
  ExhibitRead,
  ExhibitionRead,
  FinanceStatistics,
  HallRead,
  SalesDynamics,
  WorkerRead,
} from "../api/generated/client";
import { H1 } from "../components/Layout/Headers";
import SubHeader, { SubLink } from "../components/Layout/SubHeader";
import Main from "../components/Main";
import { AppContext } from "../features/AppContext";
import { StatisticsContext } from "../features/StatisticsContext";

const PAGE_SIZE = 255;

function StatisticsPage() {
  const appContext = useContext(AppContext);
  if (!appContext) throw new Error("AppContext is missing.");
  const { api } = appContext;

  const [workers, setWorkers] = useState<WorkerRead[]>([]);
  const [exhibits, setExhibits] = useState<ExhibitRead[]>([]);
  const [halls, setHalls] = useState<HallRead[]>([]);
  const [exhibitions, setExhibitions] = useState<ExhibitionRead[]>([]);
  const [lastFinanceStats, setLastFinanceStats] =
    useState<FinanceStatistics | null>(null);
  const [salesDynamics, setSalesDynamics] = useState<SalesDynamics | null>(
    null,
  );

  useEffect(() => {
    let cancelled = false;

    async function loadStatisticsData() {
      try {
        const [
          loadedWorkers,
          loadedHalls,
          firstExhibitPage,
          firstExhibitionPage,
        ] = await Promise.all([
          api.get("/api/staff/workers/"),
          api.get("/api/staff/halls/"),
          api.get("/api/staff/exhibits/", {
            query: { page: 1, page_size: PAGE_SIZE },
          }),
          api.get("/api/staff/exhibitions/", {
            query: { page: 1, page_size: PAGE_SIZE },
          }),
        ]);

        const exhibitPageCount = Math.ceil(firstExhibitPage.total / PAGE_SIZE);
        const exhibitionPageCount = Math.ceil(
          firstExhibitionPage.total / PAGE_SIZE,
        );

        const [otherExhibitPages, otherExhibitionPages] = await Promise.all([
          Promise.all(
            Array.from(
              { length: Math.max(0, exhibitPageCount - 1) },
              (_, index) =>
                api.get("/api/staff/exhibits/", {
                  query: { page: index + 2, page_size: PAGE_SIZE },
                }),
            ),
          ),
          Promise.all(
            Array.from(
              { length: Math.max(0, exhibitionPageCount - 1) },
              (_, index) =>
                api.get("/api/staff/exhibitions/", {
                  query: { page: index + 2, page_size: PAGE_SIZE },
                }),
            ),
          ),
        ]);

        if (cancelled) return;
        setWorkers(loadedWorkers);
        setHalls(loadedHalls);
        setExhibits(
          [firstExhibitPage, ...otherExhibitPages].flatMap(
            (page) => page.items,
          ),
        );
        setExhibitions(
          [firstExhibitionPage, ...otherExhibitionPages].flatMap(
            (page) => page.items,
          ),
        );
      } catch (error) {
        if (cancelled) return;
        console.error("Failed to load statistics data:", error);
      }
    }

    loadStatisticsData();
    return () => {
      cancelled = true;
    };
  }, [api]);

  return (
    <>
      <SubHeader>
        <SubLink to="dashboard">Дашборд</SubLink>
        <SubLink to="finance">Фінансова статистика</SubLink>
        {/* <SubLink to="tickets">Статистика відвідуваності</SubLink> */}
        {/* <SubLink to="exhibition">Статистика виставок</SubLink> */}
        <SubLink to="exhibits">Музейний фонд</SubLink>
        {/* <SubLink to="workers">Звіти про працівників</SubLink> */}
      </SubHeader>
      <Main>
        <H1>Статистика</H1>
        <div>
          <StatisticsContext
            value={{
              workers,
              exhibits,
              halls,
              exhibitions,
              lastFinanceStats,
              setLastFinanceStats,
              salesDynamics,
              setSalesDynamics,
            }}
          >
            <Outlet />
          </StatisticsContext>
        </div>
      </Main>
    </>
  );
}

export default StatisticsPage;
