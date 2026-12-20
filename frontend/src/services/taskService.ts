import { api } from "./api";
import type { Task, TaskInput, TaskListResponse, TaskQuery, TaskStats } from "../types/task";

export const taskService = {
  async list(query: TaskQuery = {}): Promise<TaskListResponse> {
    const params = {
      search: query.search || undefined,
      status: query.status || undefined,
      priority: query.priority || undefined,
      order: query.order,
      skip: query.skip,
      limit: query.limit,
    };
    return (await api.get<TaskListResponse>("/tasks", { params })).data;
  },
  async stats(): Promise<TaskStats> {
    return (await api.get<TaskStats>("/tasks/stats")).data;
  },
  async get(id: number): Promise<Task> {
    return (await api.get<Task>(`/tasks/${id}`)).data;
  },
  async create(input: TaskInput): Promise<Task> {
    return (await api.post<Task>("/tasks", input)).data;
  },
  async update(id: number, input: TaskInput): Promise<Task> {
    return (await api.put<Task>(`/tasks/${id}`, input)).data;
  },
  async remove(id: number): Promise<void> {
    await api.delete(`/tasks/${id}`);
  },
  async complete(id: number): Promise<Task> {
    return (await api.patch<Task>(`/tasks/${id}/complete`)).data;
  },
  async reopen(id: number): Promise<Task> {
    return (await api.patch<Task>(`/tasks/${id}/pending`)).data;
  },
};
