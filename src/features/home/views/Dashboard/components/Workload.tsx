import { useState } from "react";
import type { DashboardStatistics, Inspect } from "../../../../../core/interfaces/dashboard.interface";
import { count } from "../utils/format";
import Panel from "./Panel";

export default function Workload({
  workload, inspect,
}: Pick<DashboardStatistics, "workload"> & { inspect: Inspect }) {
  const [group, setGroup] = useState<"areas" | "responsibles">("responsibles");
  const rows = workload[group];
  const max = rows.reduce((n, row) => Math.max(n, row.count), 1);
  return (
    <Panel
      title="Carga de trabajo"
      className="@min-[54rem]:col-span-5 @min-[90rem]:col-span-3 @min-[90rem]:col-start-10 @min-[90rem]:row-start-1"
    >
      <div className="mb-3 flex w-fit flex-wrap rounded-lg bg-neutral-100 p-0.5 dark:bg-neutral-800">
        {(
          [
            ["areas", "Por área"],
            ["responsibles", "Por responsable"],
          ] as const
        ).map(([key, label]) => (
          <button
            type="button"
            key={key}
            aria-pressed={key === group}
            onClick={() => setGroup(key)}
            className="rounded px-2.5 py-1.5 text-xs hover:underline aria-pressed:bg-white aria-pressed:font-semibold dark:aria-pressed:bg-neutral-700"
          >
            {label}
          </button>
        ))}
      </div>
      <p className="mb-3 text-xs text-neutral-600 dark:text-neutral-400">
        {group === "areas"
          ? "Pendientes por área del proyecto"
          : "Pendientes por persona asignada"}
      </p>
      {rows.length ? (
        <ul className="max-h-64 space-y-3.5 overflow-auto">
          {rows.map((r) => (
            <li key={r.id} className="relative">
              <button type="button" className="block w-full rounded text-left hover:underline focus-visible:outline-offset-[-2px]"
                onClick={() => inspect(group === "areas"
                  ? { kind: "area", area_id: r.id, label: "Pendientes · " + r.name }
                  : { kind: "person", person_id: r.id, label: "Pendientes · " + r.name })}>
                <span className="mb-1 flex justify-between gap-2 text-sm">
                  <span className="min-w-0 wrap-anywhere">{r.name}</span>
                  <span className="tabular-nums">{count.format(r.count)}</span>
                </span>
                <span className="block h-1.5 rounded-full bg-neutral-100 dark:bg-neutral-800">
                  <span
                    className="block h-full rounded-full bg-blue-500 dark:bg-blue-400"
                    style={{ width: (100 * r.count) / max + "%" }}
                  />
                </span>
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm">Sin carga pendiente en esta agrupación.</p>
      )}
    </Panel>
  );
}
