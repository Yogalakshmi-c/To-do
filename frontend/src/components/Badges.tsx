import type { Task, TaskPriority } from "../types/task";
import { isOverdue } from "../utils/date";

const priorityStyles: Record<TaskPriority, string> = {
  low: "bg-sky-50 text-sky-700 ring-sky-600/20",
  medium: "bg-amber-50 text-amber-700 ring-amber-600/20",
  high: "bg-rose-50 text-rose-700 ring-rose-600/20",
};

const base =
  "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset";

export function PriorityBadge({ priority }: { priority: TaskPriority }) {
  return (
    <span className={`${base} ${priorityStyles[priority]}`}>
      <span className="size-1.5 rounded-full bg-current" />
      <span className="capitalize">{priority}</span>
    </span>
  );
}

export function StatusBadge({ task }: { task: Pick<Task, "status" | "due_date"> }) {
  if (task.status === "completed")
    return <span className={`${base} bg-emerald-50 text-emerald-700 ring-emerald-600/20`}>Completed</span>;
  if (isOverdue(task))
    return <span className={`${base} bg-rose-50 text-rose-700 ring-rose-600/20`}>Overdue</span>;
  return <span className={`${base} bg-slate-100 text-slate-600 ring-slate-500/20`}>Pending</span>;
}
