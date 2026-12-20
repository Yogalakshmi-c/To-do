import { Link } from "react-router-dom";
import { EmptyState, ErrorState, Spinner } from "../components/Feedback";
import { ProgressBar } from "../components/ProgressBar";
import { StatCard } from "../components/StatCard";
import { TaskCard } from "../components/TaskCard";
import { btnPrimary } from "../components/ui";
import { useAsync } from "../hooks/useAsync";
import { taskService } from "../services/taskService";

export function DashboardPage() {
  const stats = useAsync(() => taskService.stats(), []);
  const recent = useAsync(() => taskService.list({ limit: 5, order: "desc" }), []);

  const reloadAll = () => {
    stats.reload();
    recent.reload();
  };

  const error = stats.error ?? recent.error;
  if (error) return <ErrorState message={error} onRetry={reloadAll} />;
  if (!stats.data || !recent.data) return <Spinner label="Loading dashboard…" />;
  const s = stats.data;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Dashboard</h1>
        <p className="text-sm text-slate-500">Your productivity at a glance.</p>
      </div>
      <section aria-label="Overview" className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Total tasks" value={s.total} tone="brand" />
        <StatCard label="Completed" value={s.completed} tone="emerald" />
        <StatCard label="Pending" value={s.pending} tone="amber" />
        <StatCard label="Overdue" value={s.overdue} tone="rose" />
      </section>
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <ProgressBar completed={s.completed} total={s.total} />
      </section>
      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-900">Recent tasks</h2>
          <Link to="/tasks" className="text-sm font-medium text-brand-600 hover:text-brand-700">
            View all →
          </Link>
        </div>
        {recent.data.items.length === 0 ? (
          <EmptyState
            title="No tasks yet"
            message="Create your first task to start tracking your work."
            action={
              <Link to="/tasks/new" className={btnPrimary}>
                Create task
              </Link>
            }
          />
        ) : (
          <div className="space-y-3">
            {recent.data.items.map((t) => (
              <TaskCard key={t.id} task={t} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
