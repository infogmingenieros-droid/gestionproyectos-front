import type { DashboardStatistics } from "../../../../../core/interfaces/dashboard.interface";
import { percent } from "../utils/format";

export default function DeadlineSummary({ deadlines }: Pick<DashboardStatistics, "deadlines">) {
  const { on_time, assessed, uncertain_precision, without_deadline, without_finish_evidence } = deadlines;
  const excluded = uncertain_precision + without_deadline;
  return (
    <div className="mt-auto pt-3 text-xs">
      <div className="flex flex-wrap items-baseline justify-between gap-1 border-t border-neutral-200 pt-3 dark:border-neutral-800">
        <span className="font-medium">Cumplimiento estimado</span>
        <span className="text-sm font-semibold tabular-nums">{percent(deadlines.percent)}</span>
      </div>
      {assessed > 0 && (
        <div className="my-1.5 h-1.5 overflow-hidden rounded-full bg-neutral-100 dark:bg-neutral-800">
          <div className="h-full bg-teal-600 dark:bg-teal-400" style={{ width: (100 * on_time / assessed) + "%" }} />
        </div>
      )}
      <p className="text-neutral-600 dark:text-neutral-400">
        {assessed ? `${on_time} de ${assessed} a tiempo.` : "Sin cierres evaluables."}
        {excluded > 0 && ` ${excluded} sin plazo o precisión suficiente.`}
        {without_finish_evidence > 0 && ` Sin fecha verificable: ${without_finish_evidence}.`}
        {" "}Se usa la última actualización para estimar el cierre.
      </p>
    </div>
  );
}
