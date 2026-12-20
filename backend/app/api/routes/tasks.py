from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Query, Response, status
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models import Task, TaskPriority, TaskStatus
from app.schemas import TaskCreate, TaskList, TaskRead, TaskStats, TaskUpdate
from app.services import task_service as svc

router = APIRouter(prefix="/tasks", tags=["tasks"])

DbSession = Annotated[Session, Depends(get_db)]


def _get_or_404(db: Session, task_id: int) -> Task:
    task = svc.get_task(db, task_id)
    if task is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, f"Task {task_id} not found")
    return task


@router.post("", response_model=TaskRead, status_code=status.HTTP_201_CREATED)
def create_task(payload: TaskCreate, db: DbSession) -> Task:
    return svc.create_task(db, payload)


@router.get("", response_model=TaskList)
def list_tasks(
    db: DbSession,
    status_: Annotated[TaskStatus | None, Query(alias="status")] = None,
    priority: TaskPriority | None = None,
    search: Annotated[str | None, Query(max_length=200)] = None,
    sort_by: svc.SortField = "created_at",
    order: svc.SortOrder = "desc",
    skip: Annotated[int, Query(ge=0)] = 0,
    limit: Annotated[int, Query(ge=1, le=100)] = 10,
) -> TaskList:
    items, total = svc.list_tasks(
        db,
        status=status_,
        priority=priority,
        search=search,
        sort_by=sort_by,
        order=order,
        skip=skip,
        limit=limit,
    )
    return TaskList(items=items, total=total, skip=skip, limit=limit)  # type: ignore[arg-type]


@router.get("/stats", response_model=TaskStats)
def task_stats(db: DbSession) -> TaskStats:
    return svc.get_stats(db)


@router.get("/{task_id}", response_model=TaskRead)
def get_task(task_id: int, db: DbSession) -> Task:
    return _get_or_404(db, task_id)


@router.put("/{task_id}", response_model=TaskRead)
def update_task(task_id: int, payload: TaskUpdate, db: DbSession) -> Task:
    return svc.update_task(db, _get_or_404(db, task_id), payload)


@router.delete("/{task_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_task(task_id: int, db: DbSession) -> Response:
    svc.delete_task(db, _get_or_404(db, task_id))
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@router.patch("/{task_id}/complete", response_model=TaskRead)
def complete_task(task_id: int, db: DbSession) -> Task:
    return svc.set_status(db, _get_or_404(db, task_id), TaskStatus.completed)


@router.patch("/{task_id}/pending", response_model=TaskRead)
def reopen_task(task_id: int, db: DbSession) -> Task:
    return svc.set_status(db, _get_or_404(db, task_id), TaskStatus.pending)
