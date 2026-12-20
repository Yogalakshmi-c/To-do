from datetime import date
from typing import Literal

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.models import Task, TaskPriority, TaskStatus
from app.schemas import TaskCreate, TaskStats, TaskUpdate

SortField = Literal["created_at", "updated_at", "due_date", "title"]
SortOrder = Literal["asc", "desc"]


def create_task(db: Session, data: TaskCreate) -> Task:
    task = Task(**data.model_dump())
    db.add(task)
    db.commit()
    db.refresh(task)
    return task


def get_task(db: Session, task_id: int) -> Task | None:
    return db.get(Task, task_id)


def list_tasks(
    db: Session,
    *,
    status: TaskStatus | None = None,
    priority: TaskPriority | None = None,
    search: str | None = None,
    sort_by: SortField = "created_at",
    order: SortOrder = "desc",
    skip: int = 0,
    limit: int = 10,
) -> tuple[list[Task], int]:
    stmt = select(Task)
    if status:
        stmt = stmt.where(Task.status == status)
    if priority:
        stmt = stmt.where(Task.priority == priority)
    if search and search.strip():
        escaped = search.strip().replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_")
        stmt = stmt.where(Task.title.ilike(f"%{escaped}%", escape="\\"))

    total = db.scalar(select(func.count()).select_from(stmt.subquery())) or 0

    column = getattr(Task, sort_by)
    ordering = column.asc() if order == "asc" else column.desc()
    stmt = stmt.order_by(ordering, Task.id.desc()).offset(skip).limit(limit)
    return list(db.scalars(stmt)), total


def update_task(db: Session, task: Task, data: TaskUpdate) -> Task:
    for key, value in data.model_dump().items():
        setattr(task, key, value)
    db.commit()
    db.refresh(task)
    return task


def set_status(db: Session, task: Task, status: TaskStatus) -> Task:
    task.status = status
    db.commit()
    db.refresh(task)
    return task


def delete_task(db: Session, task: Task) -> None:
    db.delete(task)
    db.commit()


def get_stats(db: Session) -> TaskStats:
    total = db.scalar(select(func.count(Task.id))) or 0
    completed = (
        db.scalar(select(func.count(Task.id)).where(Task.status == TaskStatus.completed)) or 0
    )
    overdue = (
        db.scalar(
            select(func.count(Task.id)).where(
                Task.status == TaskStatus.pending, Task.due_date < date.today()
            )
        )
        or 0
    )
    return TaskStats(total=total, completed=completed, pending=total - completed, overdue=overdue)
