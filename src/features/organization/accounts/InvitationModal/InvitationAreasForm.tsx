import type { FormEvent } from "react";
import type { SessionArea } from "../../../../core/interfaces/auth.interface";
import Button from "../../../../shared/components/Button/Button";
import Form from "../../../../shared/components/Form/Form";
import Select from "../../../../shared/components/Select/Select";

interface AreaSelection {
  key: number;
  value: string;
}

interface InvitationAreasFormProps {
  areas: SessionArea[];
  selections: AreaSelection[];
  busy: boolean;
  onAreaChange: (key: number, value: string) => void;
  onAddArea: () => void;
  onRemoveArea: (key: number) => void;
  onSelectAll: () => void;
  onClear: () => void;
  onClose: () => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}

export default function InvitationAreasForm({
  areas,
  selections,
  busy,
  onAreaChange,
  onAddArea,
  onRemoveArea,
  onSelectAll,
  onClear,
  onClose,
  onSubmit,
}: InvitationAreasFormProps) {
  const selectedIds = selections.map((item) => item.value).filter(Boolean);
  const canAdd =
    selections.every((item) => item.value) && selections.length < areas.length;

  return (
    <Form
      title="Asignar áreas"
      submitLabel="Guardar y enviar invitación"
      submitting={busy}
      onClose={onClose}
      onSubmit={onSubmit}
    >
      <div className="col-span-2 flex items-center justify-between gap-2">
        <label className="text-xs text-neutral-700 dark:text-neutral-100">
          Áreas
        </label>
        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            type="button"
            className="px-2.5 py-1 text-xs"
            onClick={onSelectAll}
            disabled={areas.length === 0 || selectedIds.length === areas.length}
          >
            Todas
          </Button>
          <Button
            variant="secondary"
            type="button"
            className="px-2.5 py-1 text-xs"
            onClick={onClear}
            disabled={selectedIds.length === 0}
          >
            Ninguna
          </Button>
        </div>
      </div>

      {selections.map((selection, index) => (
        <div className="col-span-2 grid gap-1.5" key={selection.key}>
          <label className="text-xs text-neutral-700 dark:text-neutral-100">
            {index === 0 ? "Área" : `Área ${index + 1}`}
          </label>
          <div className="flex items-center gap-2 w-full">
            <div className="flex-1 min-w-0">
              <Select
                required={index === 0}
                value={selection.value}
                onChange={(e) => onAreaChange(selection.key, e.target.value)}
              >
                <option value="">Selecciona un área</option>
                {areas
                  .filter(
                    (area) =>
                      !selections.some(
                        (item) =>
                          item.key !== selection.key &&
                          item.value === String(area.id),
                      ),
                  )
                  .map((area) => (
                    <option value={area.id} key={area.id}>
                      {area.name}
                    </option>
                  ))}
              </Select>
            </div>
            {selections.length > 1 && (
              <Button
                variant="secondary"
                type="button"
                className="px-2.5 py-1 text-xs shrink-0"
                onClick={() => onRemoveArea(selection.key)}
              >
                Retirar
              </Button>
            )}
          </div>
        </div>
      ))}

      {canAdd && (
        <div className="col-span-2">
          <Button
            variant="secondary"
            type="button"
            onClick={onAddArea}
            className="px-2.5 py-1 text-xs"
          >
            Agregar área
          </Button>
        </div>
      )}
    </Form>
  );
}
