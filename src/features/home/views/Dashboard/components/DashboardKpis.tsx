import type { DashboardStatistics } from "../../../../../core/interfaces/dashboard.interface";
import { getIcon } from "../../../../../shared/icons/icon-catalog";
import { count, percent } from "../utils/format";

export default function DashboardKpis({ kpis }: { kpis: DashboardStatistics["kpis"] }) {
  const items = [
    {
      label: "Proyectos activos",
      value: count.format(kpis.active_projects),
      icon: "folder",
      color: "bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300",
    },
    {
      label: "Avance global",
      value: percent(kpis.progress_percent),
      icon: "activity",
      color: "bg-teal-50 text-teal-700 dark:bg-teal-950 dark:text-teal-300",
      detail: `Calculado sobre ${count.format(kpis.progress_task_count)} tareas`,
    },
    {
      label: "Tareas pendientes",
      value: count.format(kpis.pending_tasks),
      icon: "stack",
      color: "bg-neutral-100 text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300",
    },
    {
      label: "Tareas vencidas",
      value: count.format(kpis.overdue_tasks),
      icon: "calendar",
      color: "bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-300",
    },
    {
      label: "Tareas bloqueadas",
      value: count.format(kpis.blocked_tasks),
      icon: "alert-circle",
      color: "bg-rose-50 text-rose-700 dark:bg-rose-950 dark:text-rose-300",
    },
  ];
  return (
    <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-neutral-200 bg-neutral-200 dark:border-neutral-800 dark:bg-neutral-800 @min-[42rem]:grid-cols-5">
      {items.map(({ label, value, icon, color, detail }) => {
        const Icon = getIcon(icon);
        return (
          <div
            key={label}
            className="flex min-w-0 flex-col justify-between bg-white p-3 @4xl:px-5 last:col-span-full dark:bg-neutral-900 @min-[42rem]:last:col-span-1"
          >
            <dt className="flex flex-row-reverse items-center justify-between gap-1 text-xs font-medium @5xl:text-sm text-neutral-700 dark:text-neutral-300">
              <span className={`rounded-lg p-1.5 ${color}`}>
                <Icon className="size-4 shrink-0" />
              </span>
              {label}
            </dt>
            <dd className="mt-1 text-2xl font-semibold tracking-tight tabular-nums @3xl:text-3xl">{value}{detail && <span className="sr-only"> {detail}</span>}</dd>
          </div>
        );
      })}
    </dl>
  );
}
