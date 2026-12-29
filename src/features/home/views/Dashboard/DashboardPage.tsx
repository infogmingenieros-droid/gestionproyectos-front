import SectionHeader from "../../../layout/SectionHeader/SectionHeader";
import Button from "../../../../shared/components/Button/Button";
import { useDashboard } from "./hooks/useDashboard";
import DashboardFilters from "./components/DashboardFilters";
import DashboardKpis from "./components/DashboardKpis";
import DashboardSkeleton from "./components/DashboardSkeleton";
import Timeline from "./components/Timeline";
import StateDistribution from "./components/StateDistribution";
import Portfolio from "./components/Portfolio";
import Workload from "./components/Workload";
import DashboardDetail from "./components/DashboardDetail";
import Attention from "./components/Attention";

const timestamp = new Intl.DateTimeFormat("es-PE", {
  day: "numeric",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "America/Lima",
});

export default function DashboardPage() {
  const model = useDashboard();
  const { data, isPending, isError, refetch } = model.query;
  return (
    <div className="@container flex h-full min-w-0 flex-col overflow-hidden bg-neutral-50/70 dark:bg-neutral-950/30">
      <SectionHeader
        title={
          <h1 className="text-lg font-semibold tracking-tight dark:text-neutral-100">Dashboard general</h1>
        }
        action={
          data && (
            <span className="text-right text-xs text-neutral-600 dark:text-neutral-400">
              Al {timestamp.format(new Date(data.as_of))} · Lima
            </span>
          )
        }
      />
      <div className="mx-auto grid min-h-0 flex-1 content-start overflow-y-auto w-full max-w-[120rem] min-w-0 gap-3 px-3 pt-3 pb-5 @3xl:gap-4 @3xl:px-5">
        <DashboardFilters model={model} />
        <div className="-my-1 flex flex-wrap items-center justify-between gap-1 text-xs text-neutral-600 dark:text-neutral-400">
          <span>Estado actual · El periodo solo afecta a actividad y plazos.</span>
          <button type="button" className="rounded px-2 py-1 hover:underline disabled:opacity-75"
            disabled={model.days === 30 && !model.filters.project_id && !model.filters.area_id && !model.filters.responsible_id}
            onClick={() => model.change("reset", "")}>Restablecer filtros</button>
        </div>
        {isPending ? (
          <DashboardSkeleton />
        ) : isError && !data ? (
          <div className="flex flex-wrap items-center gap-3 py-4 text-sm">
            <Button variant="secondary" onClick={() => void refetch()}>
              Reintentar
            </Button>
          </div>
        ) : (
          data && (
            <div className="grid min-w-0 gap-3 @3xl:gap-4 aria-busy:opacity-60" aria-busy={model.query.isPlaceholderData}
              inert={model.query.isPlaceholderData}>
              <DashboardKpis kpis={data.kpis} inspect={model.inspect} />
              <div className="grid min-w-0 gap-3 @min-[54rem]:grid-cols-12 @min-[54rem]:gap-4">
                <Timeline timeline={data.timeline} deadlines={data.deadlines} />
                <StateDistribution states={data.states} inspect={model.inspect} />
                <Portfolio projects={data.projects} />
                <Workload workload={data.workload} inspect={model.inspect} />
                <Attention attention={data.attention} />
              </div>
              {model.selection && <DashboardDetail selection={model.selection} filters={model.filters}
                data={data} close={() => model.inspect(null)} />}
            </div>
          )
        )}
      </div>
    </div>
  );
}
