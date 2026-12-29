import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "../../../../../hooks/useAuth";
import { useToast } from "../../../../../hooks/useToast";
import { getDashboardTasks } from "../../../../../core/services/dashboardService";
import type { DashboardFilters, DashboardSelection, DashboardTask } from "../../../../../core/interfaces/dashboard.interface";

export function useDashboardDetail(selection: DashboardSelection, filters: DashboardFilters) {
  const { user } = useAuth();
  const { addToast } = useToast();
  const [page, setPage] = useState(1);
  const [task, select] = useState<DashboardTask | null>(null);
  const projectsOnly = selection.kind === "active" || selection.kind === "progress";
  const query = useQuery({
    queryKey: ["dashboardStatistics", user?.id, "tasks", filters, selection, page],
    queryFn: ({ signal }) => getDashboardTasks(filters, selection, page, signal),
    enabled: !!user && !projectsOnly,
    retry: 1,
  });
  useEffect(() => {
    if (query.error) addToast({ icon: "error", title: "No se pudieron cargar las tareas", message: "Vuelve a intentarlo." });
  }, [addToast, query.error]);
  return { page, setPage, task, select, projectsOnly, query };
}
