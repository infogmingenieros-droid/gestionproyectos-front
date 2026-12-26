import { memo } from "react";
import DailyFigures from "./DailyFigures";
import DeadlineSummary from "./DeadlineSummary";
import { CategoryScale, Chart, Filler, LinearScale, LineElement, PointElement, Tooltip } from "chart.js";
import { Line } from "react-chartjs-2";
import type { DashboardStatistics } from "../../../../../core/interfaces/dashboard.interface";
import { buildLineOptions, useChartTheme } from "../../Overview/utils/chartConfig";
import { count, dateLabel } from "../utils/format";
import Panel from "./Panel";

Chart.register(CategoryScale, LinearScale, LineElement, PointElement, Filler, Tooltip);

function activitySeries(timeline: DashboardStatistics["timeline"], isDark: boolean) {
  const created = timeline.map((day) => day.created);
  const completed = timeline.map((day) => day.completed);
  return [
    {
      label: "Creadas",
      data: created,
      borderColor: isDark ? "#93c5fd" : "#2563eb",
      borderDash: [5, 3],
    },
    {
      label: "Cierres estimados",
      data: completed,
      borderColor: isDark ? "#5eead4" : "#0f766e",
      fill: true,
      backgroundColor: isDark ? "#14b8a620" : "#14b8a615",
    },
  ];
}

function Timeline({
  timeline,
  deadlines,
}: Pick<DashboardStatistics, "timeline" | "deadlines">) {
  const { isDark } = useChartTheme();
  const options = buildLineOptions(isDark, 7);
  const series = activitySeries(timeline, isDark);
  const first = timeline.at(0),
    last = timeline.at(-1);
  return (
    <Panel
      title="Actividad de tareas"
      className="@min-[54rem]:col-span-7 @min-[90rem]:col-span-6"
      action={
        first &&
        last && (
          <span className="text-xs text-neutral-600 dark:text-neutral-400">
            {dateLabel(first.date)} – {dateLabel(last.date)}
          </span>
        )
      }
    >
      <div className="mb-3 flex flex-wrap gap-x-5 gap-y-1 text-sm">
        {series.map((s) => (
          <span key={s.label} className="flex items-center gap-1.5">
            <span
              className="w-4 border-t-2"
              style={{ borderColor: s.borderColor, borderStyle: s.borderDash ? "dashed" : "solid" }}
            />
            {s.label}{" "}
            <strong className="font-semibold tabular-nums">
              {count.format(s.data.reduce((a, b) => a + b, 0))}
            </strong>
          </span>
        ))}
      </div>
      {series.some((s) => s.data.some(Boolean)) ? (
        <>
          <div className="relative h-44 min-w-0 @md/panel:h-52">
            <Line
              aria-label="Tareas creadas y cierres estimados por día"
              role="img"
              data={{
                labels: timeline.map((d) => dateLabel(d.date)),
                datasets: series.map((s) => ({ ...s, borderWidth: 2, pointRadius: timeline.length <= 7 ? 3 : 0, pointHoverRadius: 4 })),
              }}
              options={{ ...options, animation: false, plugins: { ...options.plugins, tooltip: {
                ...options.plugins?.tooltip,
                callbacks: { title: ([point]) => timeline[point.dataIndex].date.split("-").reverse().join("/") },
              } } }}
            />
          </div>
          <DailyFigures timeline={timeline} />
        </>
      ) : (
        <p className="py-4 text-sm text-neutral-600 dark:text-neutral-400">
          Sin actividad en el periodo.
        </p>
      )}
      <DeadlineSummary deadlines={deadlines} />
    </Panel>
  );
}

export default memo(Timeline);
