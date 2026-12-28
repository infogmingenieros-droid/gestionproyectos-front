import { useWorkerForm } from "./useWorkerForm";
import type { Worker, WorkerUpdateData } from "../../../core/interfaces/worker.interface";
import type { Area } from "../../../core/interfaces/organization.interface";
import Form from "../../../shared/components/Form/Form";
import Input from "../../../shared/components/Input/Input";
import Button from "../../../shared/components/Button/Button";
import { GMAIL_PATTERN, GMAIL_TITLE } from "../../../utils/gmail";

interface WorkerFormProps {
  worker: Worker;
  areas: Area[];
  submitting: boolean;
  onClose: () => void;
  onSubmit: (data: WorkerUpdateData) => void;
}

function WorkerForm({ worker, areas, submitting, onClose, onSubmit }: WorkerFormProps) {
  const { formData, updateField, toggleArea, setAllAreas, toUpdateData } = useWorkerForm(worker);
  const allSelected = areas.length > 0 && formData.areaIds.length === areas.length;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(toUpdateData());
  };

  return (
    <Form
      title="Editar trabajador"
      submitLabel="Guardar"
      submitting={submitting}
      onClose={onClose}
      onSubmit={handleSubmit}
    >
      <div className="col-span-1 grid gap-1.5">
        <label className="text-xs text-neutral-800 dark:text-neutral-100">Nombres</label>
        <Input
          id="first_names"
          name="first_names"
          type="text"
          value={formData.first_names}
          onChange={(e) => updateField("first_names", e.target.value)}
          required
        />
      </div>

      <div className="col-span-1 grid gap-1.5">
        <label className="text-xs text-neutral-800 dark:text-neutral-100">Apellidos</label>
        <Input
          id="last_names"
          name="last_names"
          type="text"
          value={formData.last_names}
          onChange={(e) => updateField("last_names", e.target.value)}
          required
        />
      </div>

      <div className="col-span-2 grid gap-1.5">
        <label className="text-xs text-neutral-800 dark:text-neutral-100">Correo electrónico</label>
        <Input
          id="email"
          name="email"
          type="email"
          value={formData.email}
          onChange={(e) => updateField("email", e.target.value)}
          pattern={GMAIL_PATTERN}
          title={GMAIL_TITLE}
          required
        />
      </div>

      <div className="col-span-1 grid gap-1.5">
        <label className="text-xs text-neutral-800 dark:text-neutral-100">Horas por semana</label>
        <Input
          id="weekly_hours"
          name="weekly_hours"
          type="number"
          min="1"
          max="80"
          step="0.5"
          value={formData.weekly_hours}
          onChange={(e) => updateField("weekly_hours", e.target.value)}
          required
        />
      </div>

      <div className="col-span-2 grid gap-2">
        <div className="flex items-center justify-between gap-2">
          <label className="text-xs text-neutral-800 dark:text-neutral-100">Áreas</label>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="secondary"
              className="px-2 py-1 text-xs"
              onClick={() => setAllAreas(areas.map((area) => area.id))}
              disabled={allSelected}
            >
              Todas
            </Button>
            <Button
              type="button"
              variant="secondary"
              className="px-2 py-1 text-xs"
              onClick={() => setAllAreas([])}
              disabled={formData.areaIds.length === 0}
            >
              Ninguna
            </Button>
          </div>
        </div>
        <div className="grid gap-2 rounded-xl border border-neutral-200 p-3 dark:border-neutral-800 max-h-44 overflow-y-auto">
          {areas.map((area) => {
            const checked = formData.areaIds.includes(area.id);
            return (
              <label key={area.id} className="flex items-center gap-2 text-xs text-neutral-700 dark:text-neutral-200">
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggleArea(area.id)}
                  className="size-4 rounded border-neutral-300"
                />
                <span>{area.name}</span>
              </label>
            );
          })}
          {areas.length === 0 && (
            <p className="m-0 text-xs text-neutral-500 dark:text-neutral-400">No hay Áreas disponibles.</p>
          )}
        </div>
        <p className="m-0 text-xs text-neutral-500 dark:text-neutral-400">
          Selecciona todas las Áreas si el trabajador debe pertenecer a todas. Si se crea un Área nueva después, deberás agregarla manualmente.
        </p>
      </div>
    </Form>
  );
}

export default WorkerForm;
