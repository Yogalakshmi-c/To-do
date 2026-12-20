from datetime import date, datetime, timezone
from typing import Annotated

from pydantic import BaseModel, ConfigDict, Field, StringConstraints, field_validator

from app.models.task import TaskPriority, TaskStatus

Title = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=200)]


class TaskBase(BaseModel):
    title: Title
    description: str | None = Field(default=None, max_length=2000)
    priority: TaskPriority = TaskPriority.medium
    due_date: date | None = None

    @field_validator("description")
    @classmethod
    def _blank_description_to_none(cls, v: str | None) -> str | None:
        if v is None:
            return None
        v = v.strip()
        return v or None


class TaskCreate(TaskBase):
    pass


class TaskUpdate(TaskBase):
    """Full replacement (PUT). Status changes use the dedicated PATCH endpoints."""


class TaskRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    title: str
    description: str | None
    priority: TaskPriority
    status: TaskStatus
    due_date: date | None
    created_at: datetime
    updated_at: datetime

    @field_validator("created_at", "updated_at")
    @classmethod
    def _assume_utc(cls, v: datetime) -> datetime:
        """SQLite drops tzinfo; timestamps are stored as UTC, so restore it."""
        return v.replace(tzinfo=timezone.utc) if v.tzinfo is None else v


class TaskList(BaseModel):
    items: list[TaskRead]
    total: int
    skip: int
    limit: int


class TaskStats(BaseModel):
    total: int
    completed: int
    pending: int
    overdue: int
