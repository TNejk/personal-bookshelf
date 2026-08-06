from fastapi import FastAPI, HTTPException
from fastapi.responses import RedirectResponse
from fastapi.middleware.cors import CORSMiddleware
from typing import Optional

from request_models import *
from database import queries

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/v1/get_books")
def get_books(status: Optional[str] = None): # get all book in a simple json (status filter optional)
    if status:
        return queries.get_books_summary_by_status(status)
    return queries.get_all_books_summary()


@app.post("/v1/edit_book")
def edit_book(payload: BookUpdate): # edits book changes and return success message
    changes = payload.dict(exclude={"id"}, exclude_unset=True)
    if not changes:
        raise HTTPException(status_code=400, detail="No fields provided to update")

    book = queries.update_book(payload.id, changes)
    if not book:
        raise HTTPException(status_code=404, detail="Book not found")

    return {'success': True}


@app.delete("/v1/delete_book")
def delete_book(payload: BookDelete): # delets book and returns success message
    deleted = queries.delete_book(payload.id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Book not found")
    return {"success": True, "id": payload.id}


@app.post("/v1/add_book")
def add_book(payload: BookCreate): # adds a book and returns the success message
    book = queries.add_book(
        name=payload.name,
        author_id=payload.author_id,
        image=payload.image,
        status=payload.status,
        rating=payload.rating,
    )

    return {'success': book}


@app.post("/v1/add_author")
def add_author(payload: AuthorCreate): # adds an author and returns success message
    author = queries.add_author(
        first_name=payload.first_name,
        last_name=payload.last_name
    )

    return {'success': author}


@app.get("/v1/get_authors")
def get_authors(): # get all authors
    return queries.get_all_authors()