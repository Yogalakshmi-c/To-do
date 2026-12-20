import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ConfirmDialog } from "../components/ConfirmDialog";
import { EmptyState, ErrorState, Spinner } from "../components/Feedback";
import { Pagination } from "../components/Pagination";
import { TaskCard } from "../components/TaskCard";
import { btnPrimary, inputCls } from "../components/ui";
import { useAsync } from "../hooks/useAsync";
import { useDebounce } from "../hooks/useDebounce";
import { useToast } from "../hooks/useToast";
import { getErrorMessage } from "../services/api";
import { taskService } from "../services/taskService";
import type { SortOrder, Task, TaskPriority, TaskStatus } from "../types/task";

const PAGE_SIZE = 8;

export function TasksPage() {
  const [params, setParams] = useSearchParams();
  const toast = useToast();

  const status = (params.get("status") ?? "") as TaskStatus | "";
  const priority = (params.get("priority") ?? "") as TaskPriority | "";
  const order = (params.get("order") ?? "desc") as SortOrder;
  const skip = Number(params.get("skip") ?? 0) || 0;
  const urlSearch = params.get("search") ?? "";

  const [searchText, setSearchText] = useState(urlSearch);
  const debounced = useDebounce(searchText, 300);
  const [pendingDelete, setPendingDelete] = useState<Task | null>(null);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [deleting, setDeleting] = useState(false);

  function update(changes: Record<string, string>, resetPage = true) {
    const next = new URLSearchParams(params);
    for (const [k, v] of Object.entries(changes)) {
      if (v) next.set(k, v);
      else next.delete(k);
    }
    if (resetPage) next.delete("skip");
    setParams(next, { replace: true });
  }

  useEffect(() => {
    if (debounced !== urlSearch) update({ search: debounced });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debounced]);

  const { data, loading, error, reload } = useAsync(
    () => taskService.list({ search: urlSearch, status, priority, order, skip, limit: PAGE_SIZE }),
    [urlSearch, status, priority, order, skip],
  );

  // Step back a page if the last item on a page was removed.
  useEffect(() => {
    if (data && data.items.length === 0 && skip > 0) {
      update({ skip: String(Math.max(0, skip - PAGE_SIZE)) }, false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data]);

  async function toggle(task: Task) {
    const wasDone = task.status === "completed";
    setBusyId(task.id);
    try {
      if (wasDone) await taskService.reopen(task.id);
      else await taskService.complete(task.id);
      toast.success(wasDone ? "Task reopened" : "Task completed");
      reload();
    } catch (e) {
      toast.error(getErrorMessage(e));
    } finally {
      setBusyId(null);
    }
  }

  async function confirmDelete() {
    if (!pendingDelete) return;
    setDeleting(true);
    try {
      await taskService.remove(pendingDelete.id);
      toast.success("Task deleted");
      setPendingDelete(null);
      reload();
    } catch (e) {
      toast.error(getErrorMessage(e));
    } finally {
      setDeleting(false);
    }
  }

  const filtered = Boolean(urlSearch || status || priority);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Tasks</h1>
        <p className="text-sm text-slate-500">
          {data ? `${data.total} task${data.total === 1 ? "" : "s"}` : " "}
        </p>
      </div>

      <div className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:grid-cols-2 lg:grid-cols-4">
        <input
          type="search"
          aria-label="Search tasks"
          placeholder="Search by title…"
          className={inputCls}
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
        />
        <select
          aria-label="Filter by status"
          className={inputCls}
          value={status}
          onChange={(e) => update({ status: e.target.value })}
        >
          <option value="">All statuses</option>
          <option value="pending">Pending</option>
          <option value="completed">Completed</option>
        </select>
        <select
          aria-label="Filter by priority"
          className={inputCls}
          value={priority}
          onChange={(e) => update({ priority: e.target.value })}
        >
          <option value="">All priorities</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>
        <select
          aria-label="Sort by created date"
          className={inputCls}
          value={order}
          onChange={(e) => update({ order: e.target.value === "desc" ? "" : e.target.value })}
        >
          <option value="desc">Newest first</option>
          <option value="asc">Oldest first</option>
        </select>
      </div>

      {error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : !data ? (
        <Spinner label="Loading tasks…" />
      ) : data.items.length === 0 ? (
        filtered ? (
          <EmptyState title="No matching tasks" message="Try adjusting your search or filters." />
        ) : (
          <EmptyState
            title="No tasks yet"
            message="Create your first task to get started."
            action={
              <Link to="/tasks/new" className={btnPrimary}>
                Create task
              </Link>
            }
          />
        )
      ) : (
        <div className={`space-y-3 transition-opacity ${loading ? "opacity-60" : ""}`}>
          {data.items.map((t) => (
            <TaskCard key={t.id} task={t} busy={busyId === t.id} onToggle={toggle} onDelete={setPendingDelete} />
          ))}
          <Pagination
            skip={skip}
            limit={PAGE_SIZE}
            total={data.total}
            onChange={(s) => update({ skip: s ? String(s) : "" }, false)}
          />
        </div>
      )}

      <ConfirmDialog
        open={pendingDelete !== null}
        title="Delete task?"
        message={`“${pendingDelete?.title ?? ""}” will be permanently deleted. This cannot be undone.`}
        busy={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  );
}
