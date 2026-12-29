import { createContext } from "react";
import type { Task, ProjectCatalogs } from "../../types";
import type { CellAnchor } from "./ganttCellEdit";
import type { ganttDependencyCounts } from "./ganttQuery";

interface GanttActions {
  metadata?: {
    tasks: ReadonlyMap<number, Task>;
    priorities: ProjectCatalogs["priorities"];
    dependencies: ReturnType<typeof ganttDependencyCounts>;
    today: string;
    locked: boolean;
    busy: boolean;
    linkBusy: boolean;
    canManage: boolean;
    edit: (anchor: CellAnchor) => void;
    canEditDates: (task: Task) => boolean;
  };
  openTask: (id: number) => void;
  toggleBranch: (id: number, expanded: boolean) => void;
  filtered: boolean;
  createChild: (id: number) => void;
  canCreateChild: (id: number) => boolean;
  rename: (id: number) => void;
  canRename: (id: number) => boolean;
  createRoot: () => void;
  canMove: (id: number) => boolean;
}
export const TaskActions = createContext<GanttActions>({
  rename() {},
  canRename() {
    return false;
  },
  createRoot() {},
  canMove: () => false,
  openTask() {},
  toggleBranch() {},
  filtered: false,
  createChild() {},
  canCreateChild() {
    return false;
  },
});
