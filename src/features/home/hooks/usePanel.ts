import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { errorText } from "../../../core/api/httpClient";
import type { Area } from "../../../core/interfaces/organization.interface";
import type {
  CreateProjectPayload,
  Project,
} from "../../../core/interfaces/task.interface";
import { listAreas } from "../../../core/services/organizationService";
import { updateProject } from "../../../core/services/projectService";
import { useToast } from "../../../hooks/useToast";

export function usePanel(projectId: number) {
  const queryClient = useQueryClient();
  const { addToast } = useToast();

  const { data: areas = [] } = useQuery<Area[]>({
    queryKey: ["areas"],
    queryFn: listAreas,
    select: (data) =>
      Array.isArray(data) ? data.filter((area) => area.active) : [],
  });

  const save = useMutation({
    mutationFn: (patch: Partial<CreateProjectPayload>) =>
      updateProject(projectId, patch),
    onSuccess: (updated, patch) => {
      queryClient.setQueryData<Project | null>(
        ["project", projectId],
        (prev) => (prev ? { ...prev, ...updated } : updated),
      );
      void queryClient.invalidateQueries({ queryKey: ["projects"] });
      if (patch.name !== undefined) {
        addToast({ icon: "success", title: "Nombre actualizado", message: "El nombre del proyecto se guardó correctamente." });
      }
    },
    onError: (err) => {
      addToast({
        icon: "error",
        title: "No se pudo actualizar el proyecto",
        message: errorText(err),
      });
    },
  });

  return {
    areas,
    saveName: (value: string, current: string) => {
      const name = value.trim();
      if (name && name !== current.trim()) save.mutate({ name });
    },
    saveDescription: (value: string, current: string) => {
      const description = value.trim();
      if (description !== current.trim()) save.mutate({ description });
    },
    updateArea: (areaId: number | null) =>
      save.mutate({ area_ids: areaId ? [areaId] : [] }),
    updateStartDate: (value: string, endDate?: string | null) => {
      if (value && endDate && value > endDate.slice(0, 10)) {
        addToast({
          icon: "alert",
          title: "Fecha de inicio invÃ¡lida",
          message: "El inicio no puede ser posterior a la fecha lÃ­mite.",
        });
        return false;
      }
      save.mutate({ start_date: value || null });
      return true;
    },
    updateEndDate: (value: string, startDate?: string | null) => {
      if (value && startDate && value < startDate.slice(0, 10)) {
        addToast({
          icon: "alert",
          title: "Fecha lÃ­mite invÃ¡lida",
          message: "La fecha lÃ­mite no puede ser anterior al inicio.",
        });
        return false;
      }
      save.mutate({ end_date: value || null });
      return true;
    },
  };
}


