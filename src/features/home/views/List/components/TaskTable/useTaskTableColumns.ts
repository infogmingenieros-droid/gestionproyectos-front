import { useCallback, useEffect, useRef, useState } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";

export type TaskColumnKey =
  | "name"
  | "assignee"
  | "startDate"
  | "dueDate"
  | "priority"
  | "status";

export interface TaskColumnDef {
  key: TaskColumnKey;
  label: string;
  width: number;
}

export const TASK_COLUMNS: TaskColumnDef[] = [
  { key: "name", label: "Nombre", width: 45 },
  { key: "assignee", label: "Persona asignada", width: 11 },
  { key: "startDate", label: "Fecha de inicio", width: 11 },
  { key: "dueDate", label: "Fecha límite", width: 11 },
  { key: "priority", label: "Prioridad", width: 11 },
  { key: "status", label: "Estado", width: 11 },
];

const STORAGE_KEY = "task-table-column-widths";
const MIN_WIDTH = 8;

export type TaskColumnWidths = Record<TaskColumnKey, number>;

function defaults(): TaskColumnWidths {
  return Object.fromEntries(
    TASK_COLUMNS.map((column) => [column.key, column.width]),
  ) as TaskColumnWidths;
}

function loadWidths(): TaskColumnWidths {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaults();
    const parsed = JSON.parse(raw) as Partial<Record<string, unknown>>;
    const base = defaults();
    for (const column of TASK_COLUMNS) {
      const value = Number(parsed[column.key]);
      if (Number.isFinite(value) && value >= MIN_WIDTH) base[column.key] = value;
    }
    return base;
  } catch {
    return defaults();
  }
}

export function useTaskTableColumns() {
  const [widths, setWidths] = useState<TaskColumnWidths>(loadWidths);
  const widthsRef = useRef(widths);

  useEffect(() => {
    widthsRef.current = widths;
  }, [widths]);

  const resize = useCallback(
    (left: TaskColumnKey, right: TaskColumnKey, leftWidth: number, rightWidth: number) => {
      setWidths((current) => {
        const next = { ...current, [left]: leftWidth, [right]: rightWidth };
        widthsRef.current = next;
        return next;
      });
    },
    [],
  );

  const startResize = useCallback(
    (index: number, event: ReactPointerEvent<HTMLElement>) => {
      event.preventDefault();
      const table = event.currentTarget.closest("table");
      const tableWidth = table?.getBoundingClientRect().width;
      const left = TASK_COLUMNS[index];
      const right = TASK_COLUMNS[index + 1];
      if (!tableWidth || !left || !right) return;
      const width = tableWidth;

      const startX = event.clientX;
      const startLeft = widthsRef.current[left.key];
      const startRight = widthsRef.current[right.key];

      function onMove(moveEvent: PointerEvent) {
        const delta = ((moveEvent.clientX - startX) / width) * 100;
        const nextLeft = Math.min(
          startLeft + startRight - MIN_WIDTH,
          Math.max(MIN_WIDTH, startLeft + delta),
        );
        const nextRight = startLeft + startRight - nextLeft;
        resize(left.key, right.key, nextLeft, nextRight);
      }

      function onUp() {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(widthsRef.current));
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerup", onUp);
      }

      window.addEventListener("pointermove", onMove);
      window.addEventListener("pointerup", onUp);
    },
    [resize],
  );

  return { columns: TASK_COLUMNS, widths, startResize };
}
