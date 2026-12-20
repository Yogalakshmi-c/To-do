import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { PriorityBadge, StatusBadge } from "../components/Badges";
import { ConfirmDialog } from "../components/ConfirmDialog";
import { ErrorState, Spinner } from "../components/Feedback";
import { btnPrimary, btnSecondary } from "../components/ui";
import { useAsync } from "../hooks/useAsync";
import { useToast } from "../hooks/useToast";
import { getErrorMessage } from "../services/api";
import { taskService } from "../services/taskService";
import { formatDateTime, formatDueDate } from "../utils/date";

export function TaskDetailPage() {
  const id = Number(useParams().id);
  const navigate = useNavigate();
  const toast = useToast();
  const { data: task, error, reload } = useAsync(() => taskService.get(id), [id]);
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);

  async function run(action: () => Promise<unknown>, success: string, after?: () => void) {
    setBusy(true);
    try {
      await action();
      toast.success(success);
      (after ?? reload)();
    } catch (e) {
      toast.error(getErrorMessage(e));
    } finally {
      setBusy(false);
      setConfirming(false);
    }
  }

  if (error) return <ErrorState message={error} onRetry={reload} />;
  if (!task) return <Spinner />;
  const done = task.status === "completed";

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <Link to="/tasks" className="text-sm text-slate-500 hover:text-slate-800">
        ← Back to tasks
      </Link>
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center gap-2">
          <PriorityBadge priority={task.priority} />
          <StatusBadge task={task} />
        </div>
        <h1
          className={`mt-3 break-words text-2xl font-semibold tracking-tight ${
            done ? "text-slate-400 line-through" : "text-slate-900"
          }`}
        >
          {task.title}
        </h1>
        <p className="mt-3 whitespace-pre-wrap break-words text-slate-600">
          {task.description ?? "No description provided."}
        </p>
        <dl className="mt-6 grid gap-4 border-t border-slate-100 pt-6 text-sm sm:grid-cols-3">
          <div>
            <dt className="text-slate-500">Due date</dt>
            <dd className="font-medium text-slate-900">
              {task.due_date ? formatDueDate(task.due_date) : "—"}
            </dd>
          </div>
          <div>
            <dt className="text-slate-500">Created</dt>
            <dd className="font-medium text-slate-900">{formatDateTime(task.created_at)}</dd>
          </div>
          <div>
            <dt className="text-slate-500">Updated</dt>
            <dd className="font-medium text-slate-900">{formatDateTime(task.updated_at)}</dd>
          </div>
        </dl>
        <div className="mt-6 flex flex-wrap gap-3">
          {done ? (
            <button
              className={btnSecondary}
              disabled={busy}
              onClick={() => run(() => taskService.reopen(id), "Task reopened")}
            >
              Reopen
            </button>
          ) : (
            <button
              className={btnPrimary}
              disabled={busy}
              onClick={() => run(() => taskService.complete(id), "Task completed")}
            >
              Mark as completed
            </button>
          )}
          <Link to={`/tasks/${id}/edit`} className={btnSecondary}>
            Edit
          </Link>
          <button className={`${btnSecondary} text-rose-600`} onClick={() => setConfirming(true)}>
            Delete
          </button>
        </div>
      </div>
      <ConfirmDialog
        open={confirming}
        title="Delete task?"
        message={`“${task.title}” will be permanently deleted. This cannot be undone.`}
        busy={busy}
        onConfirm={() => run(() => taskService.remove(id), "Task deleted", () => navigate("/tasks"))}
        onCancel={() => setConfirming(false)}
      />
    </div>
  );
}
