import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { ToastProvider } from "../hooks/useToast";
import { taskService } from "../services/taskService";
import type { Task, TaskListResponse } from "../types/task";
import { TasksPage } from "./TasksPage";

vi.mock("../services/taskService", () => ({
  taskService: {
    list: vi.fn(),
    complete: vi.fn(),
    reopen: vi.fn(),
    remove: vi.fn(),
  },
}));

const list = vi.mocked(taskService.list);

const task = (over: Partial<Task> = {}): Task => ({
  id: 1,
  title: "Write report",
  description: null,
  priority: "high",
  status: "pending",
  due_date: null,
  created_at: "2026-01-01T00:00:00Z",
  updated_at: "2026-01-01T00:00:00Z",
  ...over,
});

const page = (items: Task[]): TaskListResponse => ({ items, total: items.length, skip: 0, limit: 8 });

function renderPage() {
  return render(
    <MemoryRouter>
      <ToastProvider>
        <TasksPage />
      </ToastProvider>
    </MemoryRouter>,
  );
}

beforeEach(() => vi.resetAllMocks());

describe("TasksPage", () => {
  it("shows a loading indicator and then the tasks", async () => {
    list.mockResolvedValue(page([task()]));
    renderPage();
    expect(screen.getByRole("status")).toHaveTextContent("Loading tasks");
    expect(await screen.findByText("Write report")).toBeInTheDocument();
  });

  it("shows the empty state", async () => {
    list.mockResolvedValue(page([]));
    renderPage();
    expect(await screen.findByText("No tasks yet")).toBeInTheDocument();
  });

  it("shows an error state with retry", async () => {
    list.mockRejectedValueOnce(new Error("boom"));
    renderPage();
    expect(await screen.findByRole("alert")).toHaveTextContent("boom");

    list.mockResolvedValue(page([task()]));
    await userEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(await screen.findByText("Write report")).toBeInTheDocument();
  });

  it("completes a task through the API", async () => {
    list.mockResolvedValue(page([task()]));
    vi.mocked(taskService.complete).mockResolvedValue(task({ status: "completed" }));
    renderPage();
    await userEvent.click(await screen.findByRole("checkbox", { name: /complete write report/i }));
    await waitFor(() => expect(taskService.complete).toHaveBeenCalledWith(1));
    expect(await screen.findByText("Task completed")).toBeInTheDocument();
  });

  it("asks for confirmation before deleting", async () => {
    list.mockResolvedValue(page([task()]));
    vi.mocked(taskService.remove).mockResolvedValue();
    renderPage();
    await userEvent.click(await screen.findByRole("button", { name: /delete write report/i }));
    expect(taskService.remove).not.toHaveBeenCalled();

    await userEvent.click(screen.getByRole("button", { name: "Delete" }));
    await waitFor(() => expect(taskService.remove).toHaveBeenCalledWith(1));
  });

  it("passes status filter to the API", async () => {
    list.mockResolvedValue(page([task()]));
    renderPage();
    await screen.findByText("Write report");
    await userEvent.selectOptions(screen.getByLabelText("Filter by status"), "completed");
    await waitFor(() =>
      expect(list).toHaveBeenLastCalledWith(expect.objectContaining({ status: "completed" })),
    );
  });
});
