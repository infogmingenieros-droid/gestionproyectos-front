import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { RefObject } from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router";
import { projectPath } from "../../../../routes";
import DotsIcon from "../../../../shared/icons/actions/DotsIcon";
import EditIcon from "../../../../shared/icons/actions/EditIcon";
import ListIcon from "../../../../shared/icons/nav/ListIcon";
import StarIcon from "../../../../shared/icons/StarIcon";
import Input from "../../../../shared/components/Input/Input";
import { usePanel } from "../../../home/hooks/usePanel";
import type { ProjectSummary } from "../../../../core/interfaces/project.interface";

export interface ProjectRowState {
  menuId: number | null;
  setMenuId: (id: number | null) => void;
  canRename: boolean;
  renamingId: number | null;
  rename: (projectId: number | null) => void;
  favorite: (project: ProjectSummary) => void;
}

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

const ITEM_CLASS =
  "flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-left text-xs hover:bg-neutral-100 dark:hover:bg-neutral-800";

interface ProjectRowMenuProps {
  project: ProjectSummary;
  state: ProjectRowState;
  triggerRef: RefObject<HTMLButtonElement | null>;
  onClose: () => void;
}

function ProjectRowMenu({
  project,
  state,
  triggerRef,
  onClose,
}: ProjectRowMenuProps) {
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleMouseDown(event: MouseEvent) {
      const target = event.target as Node;
      if (
        menuRef.current?.contains(target) ||
        triggerRef.current?.contains(target)
      )
        return;
      onClose();
    }
    document.addEventListener("mousedown", handleMouseDown);
    return () => document.removeEventListener("mousedown", handleMouseDown);
  }, [triggerRef, onClose]);

  useLayoutEffect(() => {
    const trigger = triggerRef.current;
    const menu = menuRef.current;
    if (!trigger || !menu) return;
    const rect = trigger.getBoundingClientRect();
    const below = rect.bottom + 4;
    menu.style.left = `${Math.max(
      8,
      Math.min(rect.right - menu.offsetWidth, window.innerWidth - menu.offsetWidth - 8),
    )}px`;
    menu.style.top = `${
      below + menu.offsetHeight > window.innerHeight - 8
        ? Math.max(8, rect.top - 4 - menu.offsetHeight)
        : below
    }px`;
  }, [triggerRef]);

  return createPortal(
    <div ref={menuRef} className="popup fixed w-44">
      {state.canRename && (
        <button
          type="button"
          onClick={() => {
            onClose();
            state.rename(project.id);
          }}
          className={ITEM_CLASS}
        >
          <EditIcon className="size-4 shrink-0 text-neutral-500 dark:text-neutral-400" />
          Cambiar nombre
        </button>
      )}
      <button
        type="button"
        onClick={() => {
          onClose();
          state.favorite(project);
        }}
        className={ITEM_CLASS}
      >
        <StarIcon className="size-4 shrink-0 text-neutral-500 dark:text-neutral-400" />
        Añadir a favoritos
      </button>
    </div>,
    document.body,
  );
}

interface ProjectRowProps {
  project: ProjectSummary;
  currentPath: string;
  state: ProjectRowState;
}

export default function ProjectRow({
  project,
  currentPath,
  state,
}: ProjectRowProps) {
  const open = state.menuId === project.id;
  const triggerRef = useRef<HTMLButtonElement>(null);
  const path = projectPath(project.id);
  const active = currentPath === path || currentPath.startsWith(`${path}/`);
  const close = () => { state.setMenuId(null); state.rename(null); };
  const renaming = state.renamingId === project.id;

  return (
    <li className="min-w-0">
      {renaming ? (
        <RenameRow project={project} onDone={close} />
      ) : (
        <div
          className={`group badge min-w-0 [&:has(.nav-action:hover)]:bg-transparent dark:[&:has(.nav-action:hover)]:bg-transparent ${
            active
              ? "bg-neutral-100 text-neutral-700 dark:bg-neutral-800 dark:text-neutral-100"
              : ""
          }`}
        >
          <Link to={path} className="flex min-w-0 flex-1 items-center gap-2">
            <ListIcon className="size-4 shrink-0" />
            <span className="min-w-0 flex-1 truncate">{project.name}</span>
          </Link>

          <button
            ref={triggerRef}
            type="button"
            onClick={() => state.setMenuId(open ? null : project.id)}
            className={`nav-action shrink-0 rounded-md p-1 hover:bg-neutral-200 dark:hover:bg-neutral-700 ${
              open ? "block" : "hidden group-hover:block"
            }`}
          >
            <DotsIcon className="size-3.5 rotate-90" />
          </button>
        </div>
      )}

      {open && (
        <ProjectRowMenu
          project={project}
          state={state}
          triggerRef={triggerRef}
          onClose={close}
        />
      )}
    </li>
  );
}

