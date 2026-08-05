from pydantic import BaseModel, field_validator
from typing import Optional

VALID_STATUSES = {'dropped', 'reading', 'finished', 'to_read'}

class BookCreate(BaseModel):
    name: str
    author_id: Optional[int] = None
    image: Optional[str] = None
    status: str = "to_read"
    rating: int = 0
    @field_validator("status")
    @classmethod
    def status_must_be_valid(cls, v):
        if v not in VALID_STATUSES:
            raise ValueError(f"Invalid status '{v}'. Must be one of: {', '.join(sorted(VALID_STATUSES))}")
        return v


class BookUpdate(BaseModel):
    id: int
    name: Optional[str] = None
    author: Optional[int] = None
    image: Optional[str] = None
    status: Optional[str] = None
    rating: Optional[int] = None
    @field_validator("status")
    @classmethod
    def status_must_be_valid(cls, v):
        if v is not None and v not in VALID_STATUSES:
            raise ValueError(f"Invalid status '{v}'. Must be one of: {', '.join(sorted(VALID_STATUSES))}")
        return v


class BookDelete(BaseModel):
    id: int


class AuthorCreate(BaseModel):
    first_name: Optional[str]
    last_name: Optional[str]


class AuthorUpdate(BaseModel):
    id: int
    first_name: Optional[str] = None
    last_name: Optional[str] = None


class AuthorDelete(BaseModel):
    id: int