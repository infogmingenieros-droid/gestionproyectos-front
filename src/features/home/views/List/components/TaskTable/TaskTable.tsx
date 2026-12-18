import type { ReactNode } from "react";

function TaskTableCols() {
  return (
    <colgroup>
      <col style={{ width: "45%" }} />
      <col style={{ width: "11%" }} />
      <col style={{ width: "11%" }} />
      <col style={{ width: "11%" }} />
      <col style={{ width: "11%" }} />
      <col style={{ width: "11%" }} />
    </colgroup>
  );
}

export function TaskTableHeader() {
  return (
    <div className="sticky top-0 z-20 bg-white dark:bg-neutral-950">
      <table className="w-full table-fixed border-collapse text-xs text-neutral-700 dark:text-neutral-100">
        <TaskTableCols />
        <thead className="border-b border-neutral-200 text-left text-neutral-400 dark:border-neutral-800 dark:text-neutral-500">
          <tr>
            <th className="py-2 px-2 text-left">Nombre</th>
            <th className="py-2 px-2">Persona asignada</th>
            <th className="py-2 px-2">Fecha de inicio</th>
            <th className="py-2 px-2">Fecha límite</th>
            <th className="py-2 px-2">Prioridad</th>
            <th className="py-2 px-2">Estado</th>
          </tr>
        </thead>
      </table>
    </div>
  );
}

export default function TaskTable({ children }: { children: ReactNode }) {
  return (
    <table className="w-full table-fixed border-collapse text-xs text-neutral-700 dark:text-neutral-100">
      <TaskTableCols />
      <tbody>{children}</tbody>
    </table>
  );
}
