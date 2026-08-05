from fastapi import FastAPI, HTTPException
from fastapi.responses import RedirectResponse
from typing import Optional

from request_models import *
from database import queries

app = FastAPI()

@app.get('/')
async def index():
    return RedirectResponse(url="/v1/")

@app.get("/v1/")
def welcome():
    return {'message': "Welcome!", "routes": ["/v1/get_books", "/v1/get_books/<id of a book>", "/v1/edit_book", "/v1/add_book", "/v1/delete_book"]}


@app.get("/v1/get_books")
def get_books(status: Optional[str] = None): # get all book in a simple json (status filter optional)
    if status:
        return queries.get_books_summary_by_status(status)
    return queries.get_all_books_summary()


@app.get("/v1/get_books/{id}")
def get_book(id: int): # all book info with its author
    book = queries.get_book_info(id)
    if not book:
        raise HTTPException(status_code=404, detail="Book not found")
    return book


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


@app.post("/v1/edit_author")
def edit_author(payload: AuthorUpdate): # edits author changes and return success message
    changes = payload.dict(exclude={"id"}, exclude_unset=True)
    if not changes:
        raise HTTPException(status_code=400, detail="No fields provided to update")

    author = queries.update_author(payload.id, changes)
    if not author:
        raise HTTPException(status_code=404, detail="Author not found")

    return {'success': True}


@app.delete("/v1/delete_author")
def delete_book(payload: AuthorDelete): # delets book and returns success message
    deleted = queries.delete_author(payload.id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Author not found")
    return {"success": True, "id": payload.id}

@app.get("/v1/get_authors")
def get_authors(): # get all authors
    return queries.get_all_authors()