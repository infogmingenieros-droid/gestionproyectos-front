export interface DashboardFilters {
  start?: string;
  end?: string;
  project_id?: number;
  area_id?: number;
  responsible_id?: number;
}

interface WorkCount {
  id: number;
  name: string;
  count: number;
}

export type Inspect = (selection: DashboardSelection) => void;

export type DashboardSelection =
  | { kind: "active" | "progress" | "pending" | "blocked" | "overdue"; label: string }
  | { kind: "area"; label: string; area_id: number }
  | { kind: "person"; label: string; person_id: number }
  | { kind: "state"; label: string; codes: string[] };

export interface DashboardTask {
  id: number;
  project_id: number;
  name: string;
  due_date: string | null;
}

export interface DashboardTaskPage {
  items: DashboardTask[];
  has_next: boolean;
}

interface DashboardQueue {
  total: number;
  items: DashboardTask[];
}

export interface DashboardStatistics {
  responsibles: { id: number; name: string }[];
  as_of: string;
  start: string;
  end: string;
  kpis: {
    active_projects: number;
    progress_percent: number | null;
    progress_task_count: number;
    pending_tasks: number;
    overdue_tasks: number;
    blocked_tasks: number;
  };
  timeline: { date: string; created: number; completed: number }[];
  states: { code: string; name: string; count: number }[];
  projects: {
    id: number;
    name: string;
    area_id: number;
    state_code: string;
    task_count: number;
    progress_task_count: number;
    progress_percent: number | null;
  }[];
  workload: { areas: WorkCount[]; responsibles: WorkCount[] };
  deadlines: {
    assessed: number;
    on_time: number;
    percent: number | null;
    without_deadline: number;
    uncertain_precision: number;
    without_finish_evidence: number;
  };
  attention: {
    upcoming: DashboardQueue;
    blocked_or_conditioned: DashboardQueue;
    unassigned: DashboardQueue;
    unscheduled: DashboardQueue;
  };
}
