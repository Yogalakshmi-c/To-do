export type TaskPriority = "low" | "medium" | "high";
export type TaskStatus = "pending" | "completed";
export type SortOrder = "asc" | "desc";

export interface Task {
  id: number;
  title: string;
  description: string | null;
  priority: TaskPriority;
  status: TaskStatus;
  due_date: string | null;
  created_at: string;
  updated_at: string;
}

export interface TaskInput {
  title: string;
  description: string | null;
  priority: TaskPriority;
  due_date: string | null;
}

export interface TaskListResponse {
  items: Task[];
  total: number;
  skip: number;
  limit: number;
}

export interface TaskStats {
  total: number;
  completed: number;
  pending: number;
  overdue: number;
}

export interface TaskQuery {
  search?: string;
  status?: TaskStatus | "";
  priority?: TaskPriority | "";
  order?: SortOrder;
  skip?: number;
  limit?: number;
}
