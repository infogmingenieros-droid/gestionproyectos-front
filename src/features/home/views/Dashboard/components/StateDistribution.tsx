import { ArcElement, Chart } from "chart.js";
import { Doughnut } from "react-chartjs-2";
import type { DashboardStatistics } from "../../../../../core/interfaces/dashboard.interface";
import { count, percent, stateShares } from "../utils/format";
import Panel from "./Panel";

Chart.register(ArcElement);

const colors: Record<string, string> = {
  "En curso": "#3b82f6", Cerrado: "#0d9488", Completada: "#0d9488",
  Pendiente: "#94a3b8", Bloqueada: "#e05265", Cancelada: "#78716c",
};
const accents = ["#8b72db", "#d99331", "#0891b2", "#6366f1", "#b35e97"];

export default function StateDistribution({ states }: Pick<DashboardStatistics, "states">) {
  const { rows, total } = stateShares(states);
  const palette = rows.map(({ name }, i) => colors[name] ?? accents[i % accents.length]);
  return (
    <Panel title="Distribución por estado" className="@min-[54rem]:col-span-5 @min-[90rem]:col-span-3">
      {total ? (
        <div className="grid flex-1 content-center items-center gap-4 @lg/panel:grid-cols-[2fr_3fr]">
          <div className="relative mx-auto size-36 @md/panel:size-40">
            <Doughnut
              aria-hidden="true"
              data={{ labels: rows.map((r) => r.name), datasets: [{
                data: rows.map((r) => r.count), backgroundColor: palette, borderWidth: 0, spacing: 2,
              }] }}
              options={{ cutout: "76%", animation: false, plugins: { legend: { display: false }, tooltip: { enabled: false } } }}
            />
            <div className="pointer-events-none absolute inset-0 grid content-center text-center">
              <span className="text-2xl font-semibold tabular-nums">{count.format(total)}</span>
              <span className="text-xs text-neutral-600 dark:text-neutral-400">Tareas</span>
            </div>
          </div>
          <ul className="max-h-44 min-w-0 divide-y divide-neutral-100 overflow-auto text-sm dark:divide-neutral-800 @lg/panel:max-h-64">
            {rows.map((row, i) => (
              <li key={row.name} className="flex items-center gap-2 py-1.5">
                <span className="size-2.5 shrink-0 rounded-sm" style={{ backgroundColor: palette[i] }} />
                <span className="min-w-0 flex-1 wrap-anywhere">{row.name}</span>
                <span className="font-medium tabular-nums">{count.format(row.count)}</span>
                <span className="w-14 text-right text-xs tabular-nums text-neutral-600 dark:text-neutral-400">
                  {percent(row.share)}
                </span>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <p className="text-sm text-neutral-600 dark:text-neutral-400">Sin tareas en la selección.</p>
      )}
    </Panel>
  );
}
