import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createArea,
  createSpecialty,
  listAreas,
} from "../../../../../core/services/organizationService";
import type {
  Area,
  AreaWriteData,
  SpecialtyWriteData,
} from "../../../../../core/interfaces/organization.interface";
import { useToast } from "../../../../../hooks/useToast";

export function useOrganizationNav() {
  const [areaModalOpen, setAreaModalOpen] = useState(false);
  const [projectModalOpen, setProjectModalOpen] = useState(false);
  const [specialtyModalOpen, setSpecialtyModalOpen] = useState(false);
  const queryClient = useQueryClient();
  const { addToast } = useToast();

  const { data: areas = [], isLoading } = useQuery<Area[]>({
    queryKey: ["areas"],
    queryFn: listAreas,
    select: (data) =>
      Array.isArray(data) ? data.filter((area) => area.active) : [],
  });

  const areaMutation = useMutation({
    mutationFn: (data: AreaWriteData) => createArea(data),
    onSuccess: async (_, data) => {
      setAreaModalOpen(false);
      addToast({
        icon: "success",
        title: "Área creada",
        message: `Área "${data.name}" creada.`,
      });
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["areas"] }),
        queryClient.invalidateQueries({ queryKey: ["projects"] }),
      ]);
    },
    onError: () => {
      addToast({
        icon: "error",
        title: "No se pudo crear el área",
        message: "Revisa los datos e inténtalo de nuevo.",
      });
    },
  });

  const specialtyMutation = useMutation({
    mutationFn: (data: SpecialtyWriteData) => createSpecialty(data),
    onSuccess: async (_, data) => {
      setSpecialtyModalOpen(false);
      addToast({
        icon: "success",
        title: "Especialidad creada",
        message: `"${data.name}" registrada.`,
      });
      await queryClient.invalidateQueries({ queryKey: ["specialties"] });
    },
    onError: () => {
      addToast({
        icon: "error",
        title: "No se pudo crear la especialidad",
        message: "Revisa los datos e inténtalo de nuevo.",
      });
    },
  });

  return {
    areas,
    isLoading,
    areaModal: areaModalOpen ? ({ mode: "create" } as const) : null,
    openAreaModal: () => setAreaModalOpen(true),
    closeAreaModal: () => setAreaModalOpen(false),
    saveArea: (data: AreaWriteData) => areaMutation.mutate(data),
    projectModal: projectModalOpen ? ({ mode: "create" } as const) : null,
    openProjectModal: () => setProjectModalOpen(true),
    closeProjectModal: () => setProjectModalOpen(false),
    specialtyModal: specialtyModalOpen,
    openSpecialtyModal: () => setSpecialtyModalOpen(true),
    closeSpecialtyModal: () => setSpecialtyModalOpen(false),
    saveSpecialty: (data: SpecialtyWriteData) => specialtyMutation.mutate(data),
    submitting: areaMutation.isPending || specialtyMutation.isPending,
  };
}
