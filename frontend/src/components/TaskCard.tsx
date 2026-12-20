import { Link } from "react-router-dom";
import type { Task } from "../types/task";
import { formatDueDate, isOverdue } from "../utils/date";
import { PriorityBadge, StatusBadge } from "./Badges";

interface Props {
  task: Task;
  onToggle?: (task: Task) => void;
  onDelete?: (task: Task) => void;
  busy?: boolean;
}

export function TaskCard({ task, onToggle, onDelete, busy }: Props) {
  const done = task.status === "completed";
  return (
    <article className="group flex items-start gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-brand-100 hover:shadow-md">
      {onToggle && (
        <button
          type="button"
          role="checkbox"
          aria-checked={done}
          aria-label={done ? `Reopen ${task.title}` : `Complete ${task.title}`}
          disabled={busy}
          onClick={() => onToggle(task)}
          className={`mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full border-2 text-xs text-white transition disabled:opacity-50 ${
            done ? "border-emerald-500 bg-emerald-500" : "border-slate-300 hover:border-brand-500"
          }`}
        >
          {done && "✓"}
        </button>
      )}
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <Link
            to={`/tasks/${task.id}`}
            className={`max-w-full truncate font-medium hover:text-brand-600 ${
              done ? "text-slate-400 line-through" : "text-slate-900"
            }`}
          >
            {task.title}
          </Link>
          <PriorityBadge priority={task.priority} />
          <StatusBadge task={task} />
        </div>
        {task.description && (
          <p className="mt-1 line-clamp-2 text-sm text-slate-500">{task.description}</p>
        )}
        {task.due_date && (
          <p className={`mt-2 text-xs ${isOverdue(task) ? "font-medium text-rose-600" : "text-slate-500"}`}>
            Due {formatDueDate(task.due_date)}
          </p>
        )}
      </div>
      {onDelete && (
        <div className="flex shrink-0 gap-1 transition sm:opacity-0 sm:group-focus-within:opacity-100 sm:group-hover:opacity-100">
          <Link
            to={`/tasks/${task.id}/edit`}
            className="rounded-lg px-2.5 py-1.5 text-sm text-slate-600 hover:bg-slate-100"
          >
            Edit
          </Link>
          <button
            onClick={() => onDelete(task)}
            className="rounded-lg px-2.5 py-1.5 text-sm text-rose-600 hover:bg-rose-50"
            aria-label={`Delete ${task.title}`}
          >
            Delete
          </button>
        </div>
      )}
    </article>
  );
}
