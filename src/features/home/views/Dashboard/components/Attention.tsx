import { useState } from "react";
import type { DashboardStatistics } from "../../../../../core/interfaces/dashboard.interface";
import { dateLabel, count } from "../utils/format";
import Panel from "./Panel";
import TaskQuickDetail from "../../../shared/task-detail/TaskQuickDetail";

const queues = [
  ["upcoming", "Vencen en 7 días"],
  ["blocked_or_conditioned", "Bloqueadas o condicionadas"],
  ["unassigned", "Sin responsable"],
  ["unscheduled", "Sin programación"],
] as const;

type SelectedTask = { projectId: number; taskId: number };

export default function Attention({
  attention,
}: Pick<DashboardStatistics, "attention">) {
  const [selected, setSelected] = useState<SelectedTask | null>(null);

  return (
    <Panel
      title="Atención operativa"
      className="@min-[54rem]:col-span-12 @min-[90rem]:col-span-4"
    >
      <div className="grid items-start gap-2 @lg/panel:grid-cols-2 @5xl/panel:grid-cols-4">
        {queues.map(([key, label]) => {
          const queue = attention[key];
          return (
            <details
              key={key}
              open={key === "upcoming" && queue.total > 0}
              className="min-w-0 rounded-lg bg-neutral-50 dark:bg-neutral-800/60"
            >
              <summary className="cursor-pointer px-3 py-3 text-sm hover:underline">
                {label}
                <span className="float-right ml-2 rounded bg-neutral-200/70 px-2 text-sm font-semibold tabular-nums dark:bg-neutral-700">
                  {count.format(queue.total)}
                </span>
              </summary>
              {queue.total ? (
                <ul className="max-h-32 space-y-1 overflow-auto px-3 pb-3">
                  {queue.items.map((task) => (
                    <li key={task.id}>
                      <button
                        type="button"
                        onClick={() =>
                          setSelected({
                            projectId: task.project_id,
                            taskId: task.id,
                          })
                        }
                        className="block w-full wrap-anywhere py-1 text-left text-sm hover:underline"
                      >
                        {task.name}
                        {task.due_date && (
                          <span className="ml-2 text-xs text-neutral-600 dark:text-neutral-400">
                            {dateLabel(task.due_date)}
                          </span>
                        )}
                      </button>
                    </li>
                  ))}
                  {queue.total > queue.items.length && (
                    <li className="text-xs text-neutral-600 dark:text-neutral-400">
                      Primeras {queue.items.length} de{" "}
                      {count.format(queue.total)}
                    </li>
                  )}
                </ul>
              ) : (
                <p className="px-3 pb-3 text-xs">Sin tareas en esta lista.</p>
              )}
            </details>
          );
        })}
      </div>
      {selected && (
        <TaskQuickDetail
          projectId={selected.projectId}
          taskId={selected.taskId}
          onClose={() => setSelected(null)}
        />
      )}
    </Panel>
  );
}
