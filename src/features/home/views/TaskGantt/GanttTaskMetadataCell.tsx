import { canEditCell } from "./ganttCellEdit";
import { ganttColumnChoices } from "./ganttColumns";
import { useContext } from "react";
import type { Task } from "../../types";
import type { CSSProperties } from "react";
import type { IColumnConfig } from "@svar-ui/react-gantt";
import type { GanttColumnId } from "./ganttColumns";
import type { GanttRow } from "./types";
import { TaskActions } from "./ganttActionsContext";
import { StateLabel } from "./TaskCell";
import TaskDateValue from "./task-fields/TaskDateValue";
import { taskDueGroup } from "../../utils/taskGrouping";
import { taskAssignees } from "../../utils/taskAssignees";
import Avatar from "../../../../shared/components/Avatar/Avatar";
import Tooltip from "../../../../shared/Tooltip";
import FlagIcon from "../../../../shared/icons/FlagIcon";
import UserIcon from "../../../../shared/icons/user/UserIcon";
import RelationIcon from "../../../../shared/icons/RelationIcon";
import CalendarIcon from "../../../../shared/icons/CalendarIcon";
import { getPriority } from "../../../../shared/components/PriorityBadge/priorityMeta";

type CellProps = Parameters<NonNullable<IColumnConfig["cell"]>>[0];
const dash = <span className="text-neutral-500 dark:text-neutral-400">—</span>;

export function taskMetadataCell(
  column: GanttColumnId,
): NonNullable<IColumnConfig["cell"]> {
  const title = ganttColumnChoices.find((item) => item.id === column)!.label;
  return function MetadataCell({ row }: CellProps) {
    const actions = useContext(TaskActions);
    const gantt = row as unknown as GanttRow;
    const metadata = actions.metadata;
    const task = metadata?.tasks.get(gantt.id);
    if (!task || !metadata) return null;
    const editable = !metadata.locked && canEditCell(column, task, metadata);
    const content = renderValue(task, gantt, metadata, editable);
    if (!editable || column === "gmCreator") return content;
    return (
      <button
        type="button"
        aria-label={title + " · " + task.name}
        disabled={metadata.busy}
        aria-haspopup="dialog"
        className="flex w-full min-w-0 items-center rounded-lg border border-transparent px-1 py-1 text-left hover:border-neutral-300 focus-visible:outline-2 focus-visible:-outline-offset-2 dark:hover:border-neutral-600"
        onClick={(event) => {
          event.stopPropagation();
          metadata.edit({ taskId: task.id, column, node: event.currentTarget, label: title });
        }}
      >
        {content}
      </button>
    );
  };

  function renderValue(
    task: Task,
    gantt: GanttRow,
    metadata: NonNullable<React.ContextType<typeof TaskActions>["metadata"]>,
    editable: boolean,
  ) {
    if (column === "gmPriority") {
      const priorityMeta = getPriority(task.priority);
      const name = metadata.priorities.find(
        ({ code }) => code === task.priority,
      )?.name;
      return (
        <Tooltip label={name ?? priorityMeta.label}>
          {(id) => (
            <span tabIndex={editable ? undefined : 0} aria-describedby={id} className="rounded-sm">
              <FlagIcon
                fill={task.priority !== null}
                className={`size-4 ${priorityMeta.textClass}`}
              />
            </span>
          )}
        </Tooltip>
      );
    }
    if (column === "gmDependencies") {
      const counts = metadata.dependencies.get(task.id);
      if (!counts) return dash;
      const label = [
        counts.outgoing && `Bloquea: ${counts.outgoing}`,
        counts.incoming && `Bloqueada por: ${counts.incoming}`,
      ]
        .filter(Boolean)
        .join(" · ");
      return (
        <Tooltip label={label}>
          {(id) => (
            <span
              tabIndex={editable ? undefined : 0}
              aria-describedby={id}
              className="inline-flex items-center gap-1 whitespace-nowrap rounded-lg border border-neutral-200 px-1 py-0.5  dark:border-neutral-700"
            >
              <RelationIcon className="size-4 text-neutral-500 dark:text-neutral-400" />
              <span aria-hidden="true">
                {counts.outgoing > 0 && <span>↑ {counts.outgoing}</span>}
                {counts.incoming > 0 && (
                  <span className={counts.outgoing ? "ml-1" : undefined}>
                    ↓ {counts.incoming}
                  </span>
                )}
              </span>
            </span>
          )}
        </Tooltip>
      );
    }
    if (column === "gmResponsible") {
      const people = taskAssignees(task);
      return (
        <Tooltip
          label={
            people.map((person) => person.name).join(", ") ||
            "Sin persona asignada"
          }
        >
          {(id) => (
            <span
              tabIndex={editable ? undefined : 0}
              aria-describedby={id}
              className="inline-flex items-center gap-0.5 rounded-sm"
            >
              {people.length ? (
                people
                  .slice(0, 2)
                  .map((person) => (
                    <Avatar
                      key={person.id}
                      name={person.name}
                      size="xs"
                      className="rounded-full text-xs"
                    />
                  ))
              ) : (
                <UserIcon className="size-4 text-neutral-400 dark:text-neutral-500" />
              )}
              {people.length > 2 && (
                <span className="">+{people.length - 2}</span>
              )}
            </span>
          )}
        </Tooltip>
      );
    }
    if (column === "gmCreator") {
      return task.created_by_name ? (
        <Tooltip label={task.created_by_name}>
          {(id) => (
            <span
              tabIndex={0}
              aria-describedby={id}
              className="min-w-0 truncate rounded-sm"
            >
              {task.created_by_name}
            </span>
          )}
        </Tooltip>
      ) : (
        dash
      );
    }
    if (column === "gmStateName") {
      return (
        <span
          style={{ "--gm-state-color": gantt.gmState.color } as CSSProperties}
          className="inline-flex min-w-0 items-center rounded-lg bg-[color-mix(in_srgb,var(--gm-state-color)_12%,transparent)] px-1.5 py-0.5 dark:bg-[color-mix(in_srgb,var(--gm-state-color)_23%,transparent)]"
        >
          <StateLabel {...gantt.gmState} />
        </span>
      );
    }
    const due = column === "gmDueDate";
    const value = due ? gantt.gmDueDate : gantt.gmStartDate;
    if (!value) return editable ? <CalendarIcon className="size-4" /> : dash;
    const late =
      due &&
      taskDueGroup({ ...task, due_date: value }, metadata.today ?? "")
        .key === "overdue";
    return (
      <time
        dateTime={value}
        className={`whitespace-nowrap  ${late ? "text-red-700 dark:text-red-400" : ""}`}
      >
        <TaskDateValue value={value} createdAt={task.created_at} short />
        {late && <span className="sr-only"> · Con atraso</span>}
      </time>
    );
  }
}
