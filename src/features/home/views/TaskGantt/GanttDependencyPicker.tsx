import { useMemo, useState } from "react";
import type { DependencyType, Task } from "../../types";
import { dependencyTypes } from "../../utils/taskSchedule";
import Input from "../../../../shared/components/Input/Input";
import DependencyTypeSelect from "./task-fields/DependencyTypeSelect";
import { ganttConnectionTargets } from "./ganttConnectionTarget";

export type ChangeLink = (
  source: number, target: number, type?: DependencyType, previous?: DependencyType | null,
) => void;

interface Props {
  tasks: Task[];
  task: Task;
  change: ChangeLink;
}

export default function GanttDependencyPicker({ tasks, task, change }: Props) {
  const [incoming, setIncoming] = useState(false);
  const [type, setType] = useState<DependencyType | "">("");
  const [search, setSearch] = useState("");
  const [limit, setLimit] = useState(50);
  const eligible = useMemo(
    () => ganttConnectionTargets(tasks, task.id, incoming),
    [tasks, task.id, incoming],
  );
  const linked = useMemo(() => {
    const predecessors = new Set(task.dependencies);
    return tasks.filter((item) => incoming
      ? predecessors.has(item.id)
      : item.dependencies.includes(task.id));
  }, [tasks, task, incoming]);
  const term = search.trim().toLocaleLowerCase("es");
  const matches = tasks.filter((item) =>
    eligible.has(item.id) && item.name.toLocaleLowerCase("es").includes(term));
  const connect = (other: number, kind?: DependencyType) =>
    incoming ? change(other, task.id, kind) : change(task.id, other, kind);

  return (
    <div className="popup grid w-72 gap-2 text-xs">
      <div className="flex gap-1">
        {["Bloquea", "Bloqueada por"].map((label, index) => (
          <button key={label} type="button" aria-pressed={incoming === Boolean(index)}
            className="badge flex-1 justify-center aria-pressed:badge-selected"
            onClick={() => { setIncoming(Boolean(index)); setLimit(50); }}>{label}</button>
        ))}
      </div>
      {linked.length > 0 && (
        <div className="grid max-h-32 gap-1 overflow-y-auto">
          {linked.map((item) => {
            const [source, target] = incoming ? [item, task] : [task, item];
            const link = target.dependency_links?.find((edge) => edge.predecessor_id === source.id);
            return <div className="flex items-center gap-2 px-2" key={item.id}>
              <span className="min-w-0 flex-1 break-words">{item.name}</span>
              {item.permissions.dependencies && link && (
                <select aria-label={"Tipo de dependencia con " + item.name}
                  className="max-w-20 rounded border border-neutral-200 bg-transparent p-1 dark:border-neutral-700"
                  value={link.type ?? ""}
                  onChange={(event) => {
                    const next = event.target.value as DependencyType;
                    if (next && next !== link.type) change(source.id, target.id, next, link.type);
                  }}>
                  {!link.type && <option value="" disabled>Histórica</option>}
                  {Object.entries(dependencyTypes).map(([key, label]) =>
                    <option key={key} value={key}>{label}</option>)}
                </select>
              )}
              {item.permissions.dependencies && (
                <button type="button" className="badge shrink-0"
                  aria-label={"Quitar dependencia con " + item.name}
                  onClick={() => connect(item.id)}>Quitar</button>
              )}
            </div>;
          })}
        </div>
      )}
      <DependencyTypeSelect value={type} onChange={setType} />
      <Input type="search" placeholder="Buscar tarea o subtarea" value={search}
        onChange={(event) => { setSearch(event.target.value); setLimit(50); }} />
      <div className="grid max-h-44 overflow-y-auto">
        {matches.slice(0, limit).map((item) => (
          <button key={item.id} type="button" disabled={!type}
            className="rounded-lg px-2 py-1.5 text-left break-words hover:bg-neutral-100 disabled:cursor-default disabled:opacity-60 dark:hover:bg-neutral-800"
            onClick={() => type && connect(item.id, type)}>{item.name}</button>
        ))}
        {matches.length > limit && (
          <button type="button" className="badge" onClick={() => setLimit(limit + 50)}>
            Mostrar más tareas
          </button>
        )}
        {!matches.length && <p className="p-2">Sin tareas disponibles.</p>}
      </div>
    </div>
  );
}
