import { useId } from "react";
import type { useDashboard } from "../hooks/useDashboard";

type Options = { id: number; name: string }[];

function Filter({
  label,
  value,
  all,
  options,
  disabled,
  change,
}: {
  label: string;
  value?: number;
  all?: string;
  options: Options;
  disabled?: boolean;
  change: (value: string) => void;
}) {
  const id = useId();
  return (
    <div className="flex min-w-0 flex-col gap-1 text-xs font-medium text-neutral-600 dark:text-neutral-400">
      <label htmlFor={id}>{label}</label>
      <select
        className="w-full min-w-0 rounded-lg border border-neutral-200 bg-white px-2 py-1.5 text-sm text-neutral-800 focus-visible:outline-2 focus-visible:outline-blue-500 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-100"
        disabled={disabled}
        id={id}
        value={value ?? ""}
        onChange={(e) => change(e.target.value)}
      >
        {all && <option value="">{all}</option>}
        {value && !options.some((opt) => opt.id === value) && (
          <option value={value}>Sin coincidencia · {value}</option>
        )}
        {options.map((opt) => (
          <option key={opt.id} value={opt.id}>
            {opt.name}
          </option>
        ))}
      </select>
    </div>
  );
}

export default function DashboardFilters({
  model,
}: {
  model: ReturnType<typeof useDashboard>;
}) {
  const { filters, days, change, areas, projects, workers } = model;
  return (
    <div className="grid min-w-0 grid-cols-2 gap-2 @2xl:grid-cols-[1fr_1.1fr_1.55fr_1.35fr] @3xl:gap-3">
      <Filter
        label="Actividad y plazos"
        value={days}
        options={[7, 30, 90, 365].map((id) => ({
          id,
          name: `${id} días`,
        }))}
        change={(v) => change("dias", v)}
      />
      <Filter
        label="Área"
        value={filters.area_id}
        all="Todas"
        options={areas}
        change={(v) => change("area_id", v)}
      />
      <Filter
        label="Proyecto"
        value={filters.project_id}
        all="Todos"
        options={projects}
        change={(v) => change("project_id", v)}
      />
      <Filter
        label="Responsable"
        value={filters.responsible_id}
        all="Todos"
        disabled={model.query.isPlaceholderData || model.query.isPending}
        options={workers}
        change={(v) => change("responsible_id", v)}
      />
    </div>
  );
}
