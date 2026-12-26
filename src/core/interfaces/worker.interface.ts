export interface WorkerSpecialty {
  id: number;
  name?: string;
  level: number;
}

export interface WorkerArea {
  id: number;
  name: string;
}

export interface Worker {
  id: number;
  first_names: string;
  last_names: string;
  email: string;
  weekly_hours: string;
  active: boolean;
  specialties: WorkerSpecialty[];
  areas: WorkerArea[];
}

export interface WorkerUpdateData {
  first_names?: string;
  last_names?: string;
  email?: string;
  weekly_hours?: string;
  active?: boolean;
  area_ids?: number[];
}

export interface WorkerFilters {
  search?: string;
  disponible?: boolean;
}

export interface MySpecialty {
  id: number;
  name: string;
  level: number;
}

export interface MySpecialtyWriteData {
  specialty_id: number;
  level?: number;
}
