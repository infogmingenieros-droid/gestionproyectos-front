import { memo } from "react";
import { ArcElement, Chart, Tooltip } from "chart.js";
import { Doughnut } from "react-chartjs-2";
import type { DashboardStatistics, Inspect } from "../../../../../core/interfaces/dashboard.interface";
import { count, percent, stateShares, stateLabel } from "../utils/format";
import Panel from "./Panel";

Chart.register(ArcElement, Tooltip);

const colors: Record<string, string> = {
  "En curso": "#3b82f6", "En proceso": "#3b82f6", Completado: "#0d9488", Cerrado: "#0d9488", Completada: "#0d9488",
  Pendiente: "#94a3b8", Bloqueada: "#e05265", Cancelada: "#78716c",
};
const accents = ["#8b72db", "#d99331", "#0891b2", "#6366f1", "#b35e97"];

function StateDistribution({ states, inspect }: Pick<DashboardStatistics, "states"> & { inspect: Inspect }) {
  const { rows, total } = stateShares(states);
  const palette = rows.map(({ name }, i) => colors[name] ?? accents[i % accents.length]);
  return (
    <Panel title="Distribución por estado" className="@min-[54rem]:col-span-5 @min-[90rem]:col-span-3">
      {total ? (
        <div className="grid flex-1 content-center items-center gap-4 @lg/panel:grid-cols-[2fr_3fr]">
          <div className="relative mx-auto size-40 @md/panel:size-44 [&_canvas]:relative [&_canvas]:z-10">
            <Doughnut
              aria-hidden="true"
              data={{ labels: rows.map((r) => r.name), datasets: [{
                data: rows.map((r) => r.count), backgroundColor: palette, borderWidth: 0, spacing: 2,
              }] }}
              options={{ cutout: "76%", animation: false, plugins: { legend: { display: false }, tooltip: {
                callbacks: { label: ({ dataIndex }) => {
                  const row = rows[dataIndex];
                  return count.format(row.count) + " de " + count.format(total) + " · " + percent(row.share);
                } },
              } } }}
            />
            <div className="pointer-events-none absolute inset-0 grid content-center text-center">
              <span className="text-2xl font-semibold tabular-nums">{count.format(total)}</span>
              <span className="text-xs text-neutral-600 dark:text-neutral-400">Tareas</span>
            </div>
          </div>
          <ul className="max-h-44 min-w-0 divide-y divide-neutral-100 overflow-auto text-sm dark:divide-neutral-800 @lg/panel:max-h-64">
            {rows.map((row, i) => (
              <li key={row.name} className="relative flex items-center gap-2 py-1.5 hover:underline">
                <span className="size-2.5 shrink-0 rounded-sm" style={{ backgroundColor: palette[i] }} />
                <button type="button" className="min-w-0 flex-1 wrap-anywhere text-left after:absolute after:inset-0"
                  onClick={() => inspect({ kind: "state", label: row.name,
                    codes: states.filter((s) => stateLabel(s.name) === row.name).map((s) => s.code) })}>
                  {row.name}
                </button>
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

export default memo(StateDistribution);
