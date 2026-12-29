import { Link } from "react-router";
import type { DashboardFilters, DashboardSelection, DashboardStatistics } from "../../../../../core/interfaces/dashboard.interface";
import Modal from "../../../../../shared/components/Modal/Modal";
import Skeleton from "../../../../../shared/components/Skeleton/Skeleton";
import Button from "../../../../../shared/components/Button/Button";
import TaskQuickDetail from "../../../shared/task-detail/TaskQuickDetail";
import { projectPath } from "../../../../../routes";
import { dateLabel, percent } from "../utils/format";
import { useDashboardDetail } from "../hooks/useDashboardDetail";

type Props = {
  selection: DashboardSelection;
  filters: DashboardFilters;
  data: DashboardStatistics;
  close: () => void;
};

export default function DashboardDetail({ selection, filters, data, close }: Props) {
  const { page, setPage, task, select, projectsOnly, query } = useDashboardDetail(selection, filters);
  const projects = data.projects.filter((p) => selection.kind === "active"
    ? p.state_code === "EN_CURSO" : p.progress_task_count > 0);
  const names = new Map(data.projects.map((p) => [p.id, p.name]));
  if (task) return <TaskQuickDetail projectId={task.project_id} taskId={task.id} onClose={() => select(null)} />;
  return (
    <Modal title={selection.label} onClose={close}>
      <div className="space-y-3 px-5 py-4 text-sm">
        {selection.kind === "progress" && (
          <p>El cálculo incluye {data.kpis.progress_task_count} tareas y subtareas. Las canceladas quedan fuera.</p>
        )}
        {projectsOnly ? (
          projects.length ? projects.map((p) => (
            <Link key={p.id} to={projectPath(p.id) + "?vista=overview"}
              className="flex justify-between gap-3 rounded-lg p-2 hover:bg-neutral-100 dark:hover:bg-neutral-800">
              <span className="wrap-anywhere">{p.name}</span>
              <span className="shrink-0 tabular-nums">{percent(p.progress_percent)}</span>
            </Link>
          )) : <p>Sin proyectos en esta selección.</p>
        ) : query.isPending ? (
          <Skeleton className="h-28" />
        ) : query.isError ? (
          <Button variant="secondary" onClick={() => void query.refetch()}>Reintentar</Button>
        ) : (
          <>
            <ul className="max-h-[55dvh] divide-y divide-neutral-200 overflow-auto dark:divide-neutral-800" key={page}>
              {query.data.items.map((item) => (
                <li key={item.id}>
                  <button type="button" onClick={() => select(item)}
                    className="flex w-full items-center justify-between gap-3 rounded-lg p-2 text-left hover:bg-neutral-100 dark:hover:bg-neutral-800">
                    <span className="wrap-anywhere">{item.name}
                      <span className="block text-xs text-neutral-600 dark:text-neutral-400">{names.get(item.project_id)}</span>
                    </span>
                    <span className="shrink-0 text-xs">{item.due_date ? dateLabel(item.due_date) : "Sin plazo"}</span>
                  </button>
                </li>
              ))}
            </ul>
            {!query.data.items.length && <p>{page === 1 ? "Sin tareas para estos filtros." : "Sin tareas en esta página."}</p>}
            {(page > 1 || query.data.has_next) && (
              <div className="flex items-center justify-between gap-2">
                <Button variant="secondary" disabled={page === 1} onClick={() => setPage(page - 1)}>Anterior</Button>
                <span>{page}</span>
                <Button variant="secondary" disabled={!query.data.has_next} onClick={() => setPage(page + 1)}>Siguiente</Button>
              </div>
            )}
          </>
        )}
      </div>
    </Modal>
  );
}
