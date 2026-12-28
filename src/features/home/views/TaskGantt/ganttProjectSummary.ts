import type { Project, Task } from "../../types";

export function ganttProjectSummary(project: Project, tasks: Task[]) {
  const states = project.task_states?.states ?? [];
  const categories = new Map(
    states.map((state) => [String(state.id ?? state.code), state.category]),
  );
  const finished = tasks.filter((task) => {
    // Overview resuelve el estado por ID. Solo los datos antiguos omiten ese campo.
    if (task.estado_id !== undefined) {
      return task.estado_id !== null && categories.get(String(task.estado_id)) === "CERRADO";
    }
    const category = categories.get(task.state_code) ?? task.state_category;
    return category === "CERRADO" || category === "done" || category === "closed";
  }).length;
  // La API entrega dos decimales y Overview muestra el entero más cercano.
  const percent = tasks.length
    ? Math.round(Math.round((finished / tasks.length) * 10000) / 100)
    : null;
  const starts = tasks
    .map((task) => task.start_date)
    .filter(Boolean)
    .sort();
  const ends = tasks
    .map((task) => task.due_date)
    .filter((date): date is string => date !== null)
    .sort();
  const start = project.start_date ?? starts[0] ?? null;
  const end = project.end_date ?? ends.at(-1) ?? null;
  const scope = `${finished} de ${tasks.length} tareas y subtareas en la categoría Cerrado. Incluye las ocultas por filtros o grupos contraídos.`;
  const range = `Inicio de ${project.start_date ? "proyecto" : "tareas autorizadas"}; fin de ${project.end_date ? "proyecto" : "tareas autorizadas"}.`;
  return {
    percent,
    start,
    end,
    reliable: Boolean(start && end && start <= end),
    tooltip: scope + " " + range,
  };
}
