import { Link } from "react-router";
import NavLinks from "../NavLinks/NavLinks";
import NavGroup from "../NavGroup/NavGroup";
import Avatar from "../../../../../shared/components/Avatar/Avatar";
import PlusIcon from "../../../../../shared/icons/actions/PlusIcon";
import FileIcon from "../../../../../shared/icons/FileIcon";
import AreaProjectsModals from "../../../../organization/AreaProjects/AreaProjectsModals";
import { areaProjectsPath } from "../../../../../routes";
import { useOrganizationNav } from "./useOrganizationNav";
import type { SubRoute } from "../../../../../routes";
import BuildingIcon from "../../../../../shared/icons/BuildingIcon";

interface OrganizationNavProps {
  items: SubRoute[];
  pathname: string;
}

export default function OrganizationNav({
  items,
  pathname,
}: OrganizationNavProps) {
  const {
    areas,
    isLoading,
    areaModal,
    openAreaModal,
    closeAreaModal,
    saveArea,
    projectModal,
    openProjectModal,
    closeProjectModal,
    specialtyModal,
    openSpecialtyModal,
    closeSpecialtyModal,
    saveSpecialty,
    submitting,
  } = useOrganizationNav();

  return (
    <>
      <div className="mb-1 flex flex-col gap-1">
        <button
          type="button"
          onClick={openProjectModal}
          className="badge w-full text-left"
        >
          <PlusIcon className="size-4 shrink-0" />
          <span className="min-w-0 flex-1 truncate">Crear proyecto</span>
        </button>
        <button
          type="button"
          onClick={openSpecialtyModal}
          className="badge w-full text-left"
        >
          <FileIcon className="size-4 shrink-0" />
          <span className="min-w-0 flex-1 truncate">Crear especialidad</span>
        </button>
      </div>

      <NavLinks items={items} pathname={pathname} />
      <button
        type="button"
        onClick={openAreaModal}
        className="badge mb-1 w-full text-left"
      >
        <BuildingIcon className="size-4 shrink-0" />
        <span className="min-w-0 flex-1 truncate">Crear área</span>
      </button>

      <NavGroup title="Áreas">
        {!isLoading && areas.length > 0 && (
          <ul className="flex flex-col gap-0.5">
            {areas.map((area) => {
              const path = areaProjectsPath(area.id);
              const active =
                pathname === path || pathname.startsWith(`${path}/`);
              return (
                <li key={area.id} className="min-w-0">
                  <Link
                    to={path}
                    className={`badge min-w-0 ${active ? "bg-neutral-100 text-neutral-700 dark:bg-neutral-800 dark:text-neutral-100" : ""}`}
                  >
                    <Avatar
                      name={area.name.slice(0, 1)}
                      size="xs"
                      className="rounded-md lowercase"
                    />
                    <span className="min-w-0 flex-1 truncate">{area.name}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </NavGroup>

      <AreaProjectsModals
        areaModal={areaModal}
        onCloseArea={closeAreaModal}
        onSaveArea={saveArea}
        specialtyModal={specialtyModal}
        onCloseSpecialty={closeSpecialtyModal}
        onSaveSpecialty={saveSpecialty}
        projectModal={projectModal}
        onCloseProject={closeProjectModal}
        submitting={submitting}
      />
    </>
  );
}
