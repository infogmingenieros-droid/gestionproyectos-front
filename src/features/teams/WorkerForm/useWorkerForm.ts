import { useState } from "react";
import type { Worker, WorkerUpdateData } from "../../../core/interfaces/worker.interface";

export interface WorkerFormData {
  first_names: string;
  last_names: string;
  email: string;
  weekly_hours: string;
  areaIds: number[];
}

export function useWorkerForm(worker: Worker) {
  const [formData, setFormData] = useState<WorkerFormData>({
    first_names: worker.first_names || "",
    last_names: worker.last_names || "",
    email: worker.email || "",
    weekly_hours: worker.weekly_hours || "40.00",
    areaIds: (worker.areas || []).map((area) => area.id),
  });

  const updateField = <K extends keyof WorkerFormData>(field: K, value: WorkerFormData[K]) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const toggleArea = (areaId: number) => {
    setFormData((prev) => ({
      ...prev,
      areaIds: prev.areaIds.includes(areaId)
        ? prev.areaIds.filter((id) => id !== areaId)
        : [...prev.areaIds, areaId],
    }));
  };

  const setAllAreas = (areaIds: number[]) => {
    setFormData((prev) => ({ ...prev, areaIds }));
  };

  const toUpdateData = (): WorkerUpdateData => ({
    first_names: formData.first_names.trim(),
    last_names: formData.last_names.trim(),
    email: formData.email.trim(),
    weekly_hours: formData.weekly_hours,
    active: worker.active ?? true,
    area_ids: formData.areaIds,
  });

  return { formData, updateField, toggleArea, setAllAreas, toUpdateData };
}
