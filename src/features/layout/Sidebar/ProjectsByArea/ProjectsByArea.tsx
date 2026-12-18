import { useState } from "react";
import Avatar from "../../../../shared/components/Avatar/Avatar";
import { projectPath } from "../../../../routes";
import PlusIcon from "../../../../shared/icons/actions/PlusIcon";
import ProjectForm from "../../../organization/components/ProjectForm/ProjectForm";

import { useProjectsByArea } from "./useProjectsByArea";
import NavEmptyState from "../../../../shared/states/NavEmptyState/NavEmptyState";
import type { ProjectRowState } from "./ProjectRow/useProjectRow";
import ProjectRow from "./ProjectRow/ProjectRow";

interface ProjectsByAreaProps {
  currentPath: string;
}

export default function ProjectsByArea({ currentPath }: ProjectsByAreaProps) {
  const { groups, areas, projects, grouped, isAdmin, isLoading, addFavorite } =
    useProjectsByArea();
  const [expanded, setExpanded] = useState<Record<number, boolean>>({});
  const [creatingAreaId, setCreatingAreaId] = useState<number | null>(null);
  const [menuId, setMenuId] = useState<number | null>(null);
  const [renamingId, setRenamingId] = useState<number | null>(null);

  const rowState: ProjectRowState = {
    menuId,
    setMenuId,
    canRename: isAdmin,
    renamingId,
    rename: setRenamingId,
    favorite: addFavorite,
    areas,
  };

  if (isLoading) return null;

  if (projects.length === 0) {
    return (
      <NavEmptyState
        iconName="projects"
        title="Cuando te asignen a un proyecto, lo verás aquí."
        color="#8b5cf6"
      />
    );
  }

  if (!grouped) {
    return (
      <ul className="flex flex-col gap-0.5">
        {projects.map((project) => (
          <ProjectRow
            key={project.id}
            project={project}
            currentPath={currentPath}
            state={rowState}
          />
        ))}
      </ul>
    );
  }

  return (
    <>
      <ul className="flex flex-col gap-0.5">
        {groups.map((area) => {
          const hasActive = area.projects.some((project) => {
            const path = projectPath(project.id);
            return currentPath === path || currentPath.startsWith(`${path}/`);
          });
          const isOpen = expanded[area.id] ?? hasActive;

          return (
            <li key={area.id} className="min-w-0">
              <div className="group badge w-full min-w-0 [&:has(.nav-action:hover)]:bg-transparent dark:[&:has(.nav-action:hover)]:bg-transparent">
                <button
                  type="button"
                  onClick={() =>
                    setExpanded((current) => ({
                      ...current,
                      [area.id]: !isOpen,
                    }))
                  }
                  className="flex min-w-0 flex-1 items-center gap-2 text-left"
                >
                  <Avatar
                    name={area.name.trim().charAt(0)}
                    size="xs"
                    className="rounded-md lowercase"
                  />
                  <span className="min-w-0 flex-1 truncate">{area.name}</span>
                </button>
                {isAdmin && (
                  <button
                    type="button"
                    onClick={() => setCreatingAreaId(area.id)}
                    className="nav-action hidden group-hover:block shrink-0 rounded-md p-1 hover:bg-neutral-200 dark:hover:bg-neutral-700"
                  >
                    <PlusIcon className="size-3.5" />
                  </button>
                )}
              </div>

              {isOpen && (
                <ul className="ml-4 mt-1 flex flex-col gap-0.5 border-l border-neutral-200 pl-2 dark:border-neutral-800">
                  {area.projects.map((project) => (
                    <ProjectRow
                      key={project.id}
                      project={project}
                      currentPath={currentPath}
                      state={rowState}
                    />
                  ))}
                </ul>
              )}
            </li>
          );
        })}
      </ul>

      {creatingAreaId !== null && (
        <ProjectForm onClose={() => setCreatingAreaId(null)} />
      )}
    </>
  );
}
