import { useNavigate, useParams } from "react-router-dom";
import { ErrorState, Spinner } from "../components/Feedback";
import { TaskForm } from "../components/TaskForm";
import { useAsync } from "../hooks/useAsync";
import { useToast } from "../hooks/useToast";
import { getErrorMessage } from "../services/api";
import { taskService } from "../services/taskService";
import type { TaskInput } from "../types/task";

export function TaskFormPage() {
  const { id } = useParams();
  const editId = id ? Number(id) : null;
  const navigate = useNavigate();
  const toast = useToast();
  const { data, loading, error, reload } = useAsync(
    async () => (editId !== null ? taskService.get(editId) : null),
    [editId],
  );

  async function submit(input: TaskInput) {
    try {
      if (editId !== null) {
        await taskService.update(editId, input);
        toast.success("Task updated");
        navigate(`/tasks/${editId}`);
      } else {
        const created = await taskService.create(input);
        toast.success("Task created");
        navigate(`/tasks/${created.id}`);
      }
    } catch (e) {
      toast.error(getErrorMessage(e));
    }
  }

  if (loading) return <Spinner />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-6 text-2xl font-semibold tracking-tight text-slate-900">
        {editId !== null ? "Edit task" : "New task"}
      </h1>
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <TaskForm
          initial={data ?? undefined}
          submitLabel={editId !== null ? "Save changes" : "Create task"}
          onSubmit={submit}
          onCancel={() => navigate(-1)}
        />
      </div>
    </div>
  );
}
