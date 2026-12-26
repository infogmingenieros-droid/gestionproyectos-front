import { httpClient } from "../api/httpClient";
import type {
  DashboardFilters,
  DashboardSelection,
  DashboardTaskPage,
  DashboardStatistics,
} from "../interfaces/dashboard.interface";

export async function getDashboardStatistics(
  filters: DashboardFilters = {},
  signal?: AbortSignal,
): Promise<DashboardStatistics> {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(filters)) {
    if (value !== undefined) query.set(key, String(value));
  }
  const { data } = await httpClient.get<DashboardStatistics>(
    `projects/dashboard/statistics/${query.size ? "?" + query : ""}`,
    { signal },
  );
  return data;
}

export async function getDashboardTasks(
  filters: DashboardFilters,
  selection: DashboardSelection,
  page: number,
  signal: AbortSignal,
): Promise<DashboardTaskPage> {
  const query = new URLSearchParams({ kind: selection.kind === "area" ? "pending" : selection.kind, page: String(page) });
  for (const key of ["project_id", "area_id", "responsible_id"] as const) {
    if (filters[key]) query.set(key, String(filters[key]));
  }
  if (selection.kind === "area") query.set("area_id", String(selection.area_id));
  if (selection.kind === "state") selection.codes.forEach((code) => query.append("codes", code));
  if (selection.kind === "person") query.set("person_id", String(selection.person_id));
  const { data } = await httpClient.get<DashboardTaskPage>("projects/dashboard/tasks/?" + query, { signal });
  return data;
}
