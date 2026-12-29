import { useLayoutEffect, useState } from "react";
import type { Task } from "../../types";
import type { TaskGanttProps } from "./types";
import type { createGanttCalendarOperations } from "./ganttCalendarOperations";
import { dateChange, type CellAnchor } from "./ganttCellEdit";
import { useTaskProperty } from "./task-fields/useTaskProperty";
import { taskAssignees } from "../../utils/taskAssignees";
import { changedTaskFields } from "../../utils/useTaskCalendarEdit";
import PriorityPopup from "../../shared/task-popups/PriorityPopup/PriorityPopup";
import AssigneeSelector from "../../shared/task-popups/AssigneePopup/AssigneeSelector";
import StatePopup from "../../shared/task-popups/StatePopup/StatePopup";
import DatePicker from "../../shared/DatePicker";
import GanttDependencyPicker from "./GanttDependencyPicker";

interface EditorProps {
  anchor: CellAnchor;
  props: TaskGanttProps;
  calendar: ReturnType<typeof createGanttCalendarOperations>;
  changeLink: import("./GanttDependencyPicker").ChangeLink;
  onClose: () => void;
}

export default function GanttCellEditor(model: EditorProps) {
  const { anchor, props, onClose } = model;
  const task = props.tasks.find((item) => item.id === anchor.taskId);
  const { panel, trigger: triggerRef, setOpen, close } = useTaskProperty("gantt-cell");
  useLayoutEffect(() => {
    triggerRef.current = anchor.node;
    const node = panel.current;
    node?.showPopover();
    return () => node?.hidePopover();
  }, [anchor, panel, triggerRef]);

  if (!task) return null;
  return (
    <div
      ref={panel}
      role="dialog"
      aria-label={anchor.label + " · " + task.name}
      popover="auto"
      className="fixed inset-auto m-0 max-w-[calc(100vw-1rem)] overflow-auto rounded-xl bg-transparent p-0 backdrop:bg-transparent"
      onToggle={(event) => {
        if (event.newState === "open") setOpen(true);
        else onClose();
      }}
    >
      <fieldset disabled={props.actionsDisabled} aria-busy={props.actionsDisabled}>
        <CellOptions {...model} task={task} onClose={close} />
      </fieldset>
    </div>
  );
}

function CellOptions(model: EditorProps & { task: Task }) {
  const { task, anchor, props, onClose } = model;
  function patch(data: Parameters<TaskGanttProps["onPatch"]>[1]) {
    if (!Object.keys(changedTaskFields(task, data)).length) return;
    // The mutation hook already reports rejected edits through a toast.
    void props.onPatch(task, data).catch(() => {});
  }
  switch (anchor.column) {
    case "gmPriority":
      return <PriorityPopup catalogs={props.catalogs} value={task.priority ?? null}
        onChange={(priority) => {
          onClose();
          patch({ priority });
        }} />;
    case "gmResponsible":
      return <AssigneeSelector project={props.project}
        value={taskAssignees(task).map((person) => person.id)}
        onChange={(responsible_ids) => patch({ responsible_ids })} />;
    case "gmStateName":
      return <StatePopup
        options={(props.project.estados ?? []).map((state) => ({
          key: String(state.id), name: state.nombre, category: state.categoria,
          color: state.color, icon: state.icono,
        }))}
        selectedKey={String(task.estado_id ?? "")}
        onSelect={({ key }) => {
          onClose();
          if (Number(key) !== task.estado_id)
            void props.onState(task, { estado_id: Number(key) }).catch(() => {});
        }}
      />;
    case "gmDependencies":
      return <GanttDependencyPicker task={task} tasks={props.tasks}
        change={(...args) => {
          onClose();
          model.changeLink(...args);
        }} />;
    default:
      return <CellDate {...model} />;
  }
}

function CellDate({ task, anchor, props, calendar, onClose }: EditorProps & { task: Task }) {
  const [start, setStart] = useState("");
  const due = anchor.column === "gmDueDate";
  const needsStart = due && !task.start_date && !start;
  const parent = props.tasks.find((item) => item.id === task.parent_id);
  const min = [props.project.start_date, parent?.start_date, due && (task.start_date || start)]
    .filter(Boolean).sort().at(-1) || undefined;
  const max = [props.project.end_date, parent?.due_date, !due && task.due_date]
    .filter(Boolean).sort()[0] || undefined;
  return (
    <div className="max-sm:[&_.popup]:flex-col-reverse max-sm:[&_.w-54]:w-full max-sm:[&_.w-54]:max-h-36 max-sm:[&_.w-54]:overflow-y-auto">
      <DatePicker
        key={start}
        title={needsStart ? "Primero elige el inicio" : anchor.label}
        value={(due ? task.due_date : task.start_date) ?? ""}
        minDate={min}
        maxDate={max}
        allowClear={due && !needsStart}
        closeOnSelect={!needsStart}
        onChange={(value) => {
          if (needsStart) return setStart(value);
          calendar.commit(task, start ? { start_date: start, due_date: value } : dateChange(due, value));
        }}
        onClose={onClose}
      />
    </div>
  );
}
