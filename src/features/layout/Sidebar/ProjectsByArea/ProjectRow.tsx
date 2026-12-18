import { useState } from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router";
import DotsIcon from "../../../../shared/icons/actions/DotsIcon";
import EditIcon from "../../../../shared/icons/actions/EditIcon";
import ListIcon from "../../../../shared/icons/nav/ListIcon";
import StarIcon from "../../../../shared/icons/StarIcon";
import TrashIcon from "../../../../shared/icons/actions/TrashIcon";
import Input from "../../../../shared/components/Input/Input";
import Button from "../../../../shared/components/Button/Button";

import { useProjectRow, type ProjectRowState } from "./useProjectRow";
import type { ProjectSummary } from "../../../../core/interfaces/project.interface";
import { usePanel } from "../../../home/hooks/usePanel";
import { useProject } from "../../../home/hooks/useProject";
import ShareProjectModal from "../../../home/components/ShareProjectModal/ShareProjectModal";

function RenameRow({
  project,
  onDone,
}: {
  project: ProjectSummary;
  onDone: () => void;
}) {
  const panel = usePanel(project.id);
  const [name, setName] = useState(project.name);
  return (
    <div className="px-1 py-0.5">
      <Input
        value={name}
        onChange={(event) => setName(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter") {
            panel.saveName(name, project.name);
            onDone();
          }
          if (event.key === "Escape") onDone();
        }}
        autoFocus
        className="w-full"
      />
    </div>
  );
}

function ProjectShareModal({
  projectId,
  onClose,
}: {
  projectId: number;
  onClose: () => void;
}) {
  const { project, addParticipants } = useProject(projectId);
  if (!project) return null;
  return (
    <ShareProjectModal
      project={project}
      onClose={onClose}
      onAddParticipants={addParticipants}
    />
  );
}

export default function ProjectRow({
  project,
  currentPath,
  state,
}: {
  project: ProjectSummary;
  currentPath: string;
  state: ProjectRowState;
}) {
  const {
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
  } = useProjectRow(project, currentPath, state);

  return (
    <li className="min-w-0">
      {renaming ? (
        <RenameRow project={project} onDone={close} />
      ) : (
        <div
          className={`group relative badge w-full min-w-0 [&:has(.nav-action:hover)]:bg-transparent dark:[&:has(.nav-action:hover)]:bg-transparent ${active ? "bg-neutral-100 text-neutral-700 dark:bg-neutral-800 dark:text-neutral-100" : ""}`}
        >
          <Link to={path} className="flex min-w-0 flex-1 items-center gap-2">
            <ListIcon className="size-4 shrink-0" />
            <span className="min-w-0 flex-1 truncate">{project.name}</span>
          </Link>
          <button
            ref={triggerRef}
            type="button"
            onClick={() => state.setMenuId(open ? null : project.id)}
            className={`nav-action shrink-0 rounded-md p-1 hover:bg-neutral-200 dark:hover:bg-neutral-700 ${open ? "block" : "hidden group-hover:block"}`}
          >
            <DotsIcon className="size-3.5 rotate-90" />
          </button>
        </div>
      )}

      {open &&
        createPortal(
          <div
            ref={menuRef}
            className="popup fixed z-50 w-60 p-1.5 flex flex-col gap-1"
          >
            {state.canRename && (
              <button
                type="button"
                onClick={() => {
                  close();
                  state.rename(project.id);
                }}
                className="badge w-full"
              >
                <EditIcon className="size-4 shrink-0 text-neutral-500 dark:text-neutral-400" />
                Cambiar nombre
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                close();
                state.favorite(project);
              }}
              className="badge w-full"
            >
              <StarIcon className="size-4 shrink-0 text-neutral-500 dark:text-neutral-400" />
              Añadir a favoritos
            </button>
            <button
              type="button"
              disabled={!project.permissions.manage || deleting}
              onClick={() => void remove()}
              className={"badge" + " disabled:opacity-50 w-full"}
            >
              <TrashIcon className="size-4 shrink-0 text-neutral-500 dark:text-neutral-400" />
              {deleting ? "Eliminando..." : "Eliminar"}
            </button>
            <div className="border-b border-neutral-200 dark:border-neutral-800 pt-1" />
            <div className="pt-1">
              <Button
                type="button"
                size="sm"
                className="w-full justify-center"
                onClick={() => {
                  close();
                  setSharing(true);
                }}
              >
                Uso compartido y permisos
              </Button>
            </div>
          </div>,
          document.body,
        )}

      {sharing && (
        <ProjectShareModal
          projectId={project.id}
          onClose={() => setSharing(false)}
        />
      )}
    </li>
  );
}
