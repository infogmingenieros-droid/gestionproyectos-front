import { useState } from "react";
import type { DashboardStatistics } from "../../../../../core/interfaces/dashboard.interface";
import { dateLabel } from "../utils/format";

export default function DailyFigures({ timeline }: Pick<DashboardStatistics, "timeline">) {
  const [open, setOpen] = useState(false);
  return (
    <details
      onToggle={(event) => setOpen(event.currentTarget.open)}
      className="mt-1 text-xs text-neutral-600 dark:text-neutral-400"
    >
      <summary className="w-fit cursor-pointer hover:underline">Ver cifras por día</summary>
      {open && (
        <div className="mt-2 max-h-48 overflow-auto">
          <table className="w-full text-right tabular-nums">
            <thead>
              <tr>
                <th className="text-left">Fecha</th>
                <th>Creadas</th>
                <th>Cierres estimados</th>
              </tr>
            </thead>
            <tbody>
              {timeline.map((d) => (
                <tr key={d.date}>
                  <td className="text-left">{dateLabel(d.date)}</td>
                  <td>{d.created}</td>
                  <td>{d.completed}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </details>
  );
}
