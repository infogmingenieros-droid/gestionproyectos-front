import type { ReactNode, PointerEvent as ReactPointerEvent } from "react";
import { TASK_COLUMNS, type TaskColumnWidths } from "./useTaskTableColumns";

function TaskTableCols({ widths }: { widths: TaskColumnWidths }) {
  return (
    <colgroup>
      {TASK_COLUMNS.map((column) => (
        <col key={column.key} style={{ width: `${widths[column.key]}%` }} />
      ))}
    </colgroup>
  );
}

export function TaskTableHeader({
  widths,
  onResizeStart,
}: {
  widths: TaskColumnWidths;
  onResizeStart: (index: number, event: ReactPointerEvent<HTMLElement>) => void;
}) {
  return (
    <div className="sticky top-0 z-20 bg-white dark:bg-neutral-950">
      <table className="w-full table-fixed border-collapse text-xs text-neutral-700 dark:text-neutral-100">
        <TaskTableCols widths={widths} />
        <thead className="border-b border-neutral-200 text-left text-neutral-400 dark:border-neutral-800 dark:text-neutral-500">
          <tr>
            {TASK_COLUMNS.map((column, index) => (
              <th key={column.key} className="relative py-2 px-2">
                {column.label}
                {index < TASK_COLUMNS.length - 1 && (
                  <div
                    className="absolute right-0 top-0 h-full w-2 cursor-col-resize border-r border-transparent hover:border-neutral-300 dark:hover:border-neutral-600"
                    onPointerDown={(event) => onResizeStart(index, event)}
                  />
                )}
              </th>
            ))}
          </tr>
        </thead>
      </table>
    </div>
  );
}

export default function TaskTable({
  widths,
  children,
}: {
  widths: TaskColumnWidths;
  children: ReactNode;
}) {
  return (
    <table className="w-full table-fixed border-collapse text-xs text-neutral-700 dark:text-neutral-100">
      <TaskTableCols widths={widths} />
      <tbody>{children}</tbody>
    </table>
  );
}
