import type { Task } from "../../types";
import type { GanttColumnId } from "./ganttColumns";
import type { GanttDateChanges } from "./ganttCalendarOperations";

export interface CellAnchor {
  taskId: number;
  column: Exclude<GanttColumnId, "gmCreator">;
  node: HTMLButtonElement;
  label: string;
}

export function canEditCell(
  column: GanttColumnId,
  task: Task,
  context: { canManage: boolean; linkBusy: boolean; canEditDates: (task: Task) => boolean },
) {
  switch (column) {
    case "gmPriority": return task.permissions.edit;
    case "gmResponsible": return context.canManage && task.permissions.assign;
    case "gmStateName": return task.permissions.state;
    case "gmDependencies": return task.permissions.dependencies && !context.linkBusy;
    case "gmStartDate":
    case "gmDueDate": return context.canEditDates(task);
    case "gmCreator": return false;
  }
}

export function dateChange(due: boolean, value: string): GanttDateChanges {
  return due ? { due_date: value || null } : { start_date: value };
}
