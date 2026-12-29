import { useEffect, useState } from "react";
import type { DashboardSelection } from "../../../../../core/interfaces/dashboard.interface";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useSearchParams } from "react-router";
import { getDashboardStatistics } from "../../../../../core/services/dashboardService";
import { useAuth } from "../../../../../hooks/useAuth";
import { useToast } from "../../../../../hooks/useToast";
import { useProjects } from "../../../hooks/useProjects";
import { changeFilters, readFilters } from "../utils/format";

export function useDashboard() {
  const [selection, inspect] = useState<DashboardSelection | null>(null);
  const { user } = useAuth();
  const { addToast } = useToast();
  const [params, setParams] = useSearchParams();
  const { days, filters } = readFilters(params);
  const { projects } = useProjects();
  const scope = projects.filter((project) => !["INCONCLUSO", "PUBLICADO", "ARCHIVADO"].includes(project.state_code));
  const areas = [...new Map(scope.flatMap((p) => p.areas.map((a) => [a.id, a] as const))).values()].sort(
    (a, b) => a.name.localeCompare(b.name, "es"),
  );
  const client = useQueryClient();
  // Mark all filter variants stale when leaving for a project workspace.
  useEffect(() => () => {
    void client.invalidateQueries({ queryKey: ["dashboardStatistics", user?.id], refetchType: "none" });
  }, [client, user?.id]);
  const query = useQuery({
    queryKey: ["dashboardStatistics", user?.id, filters],
    queryFn: ({ signal }) => getDashboardStatistics(filters, signal),
    enabled: !!user,
    staleTime: 60_000,
    retry: 1,
    placeholderData: (previous, last) => last?.queryKey[1] === user?.id ? previous : undefined,
  });
  useEffect(() => {
    if (query.error)
      addToast({
        icon: "error",
        title: "No se pudieron cargar las estadísticas",
        message: "Vuelve a intentarlo.",
      });
  }, [query.error, addToast]);

  function change(key: string, value: string) {
    setParams((previous) => changeFilters(previous, key, value));
  }

  return {
    query, selection, inspect,
    days,
    filters,
    change,
    areas,
    projects: scope.filter((p) => !filters.area_id || p.areas.some((a) => a.id === filters.area_id)),
    workers: query.data?.responsibles ?? [],
  };
}
