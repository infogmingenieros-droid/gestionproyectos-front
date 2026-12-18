import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { useLocation, useNavigate } from "react-router";
import { useQueryClient } from "@tanstack/react-query";
import { projectPath } from "../../../../routes";
import { errorText } from "../../../../core/api/httpClient";
import { deleteProject } from "../../../../core/services/projectService";
import { useToast } from "../../../../hooks/useToast";
import type { ProjectSummary } from "../../../../core/interfaces/project.interface";

export interface ProjectRowState {
  menuId: number | null;
  setMenuId: (id: number | null) => void;
  canRename: boolean;
  renamingId: number | null;
  rename: (projectId: number | null) => void;
  favorite: (project: ProjectSummary) => void;
}

export function useProjectRow(
  project: ProjectSummary,
  currentPath: string,
  state: ProjectRowState,
) {
  const open = state.menuId === project.id;
  const renaming = state.renamingId === project.id;
  const path = projectPath(project.id);
  const active = currentPath === path || currentPath.startsWith(`${path}/`);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();
  const { addToast } = useToast();
  const [sharing, setSharing] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const close = useCallback(() => {
    state.setMenuId(null);
    state.rename(null);
  }, [state.setMenuId, state.rename]);

  useLayoutEffect(() => {
    if (!open || !triggerRef.current || !menuRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    menuRef.current.style.left = `${rect.right + 4}px`;
    menuRef.current.style.top = `${rect.top}px`;
  }, [open]);

  useEffect(() => {
    if (!open) return;
    function handleMouseDown(event: MouseEvent) {
      const target = event.target as Node;
      if (
        menuRef.current?.contains(target) ||
        triggerRef.current?.contains(target)
      )
        return;
      close();
    }
    document.addEventListener("mousedown", handleMouseDown);
    return () => document.removeEventListener("mousedown", handleMouseDown);
  }, [open, close]);

  async function remove() {
    if (deleting) return;
    setDeleting(true);
    try {
      await deleteProject(project.id);
      close();
      void queryClient.invalidateQueries({ queryKey: ["projects"] });
      void queryClient.invalidateQueries({ queryKey: ["project-areas"] });
      if (location.pathname.startsWith(path)) void navigate("/");
    } catch (error) {
      addToast({
        icon: "error",
        title: "No se pudo eliminar el proyecto",
        message: errorText(error),
      });
      setDeleting(false);
    }
  }

  return {
    open,
    renaming,
    active,
    path,
    triggerRef,
    menuRef,
    close,
    deleting,
    remove,
    sharing,
    setSharing,
  };
}
