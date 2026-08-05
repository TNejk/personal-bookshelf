from sqlalchemy.orm import joinedload
from .db_conn import get_session
from .models import Book, Author


def get_all_books_summary(): # book name, author name, status
    # name: string
    # author: string
    # status: string
    session = get_session()
    try:
        books = session.query(Book).options(joinedload(Book.author_rel)).all()
        return [
            {
                "id": b.id,
                "name": b.name,
                "author": f"{b.author_rel.first_name} {b.author_rel.last_name}" if b.author_rel else None,
                "status": b.status,
            }
            for b in books
        ]
    finally:
        session.close()


def get_books_summary_by_status(status: str): # book name, author name, status, filter by status
    # name: string
    # author: string
    # status: string
    session = get_session()
    try:
        books = (session.query(Book).options(joinedload(Book.author_rel)).filter(Book.status == status).all())
        return [
              {
                "name": b.name,
                "author": f"{b.author_rel.first_name} {b.author_rel.last_name}" if b.author_rel else None,
                "status": b.status,
              }
            for b in books
        ]
    finally:
        session.close()


def get_book_info(id: int): # book name, author name, image, status, rating
    # name: string
    # author: string
    # status: string
    session = get_session()
    try:
        book = session.query(Book).options(joinedload(Book.author_rel)).filter(Book.id == id).first()
        return [
            {
                "id": book.id,
                "name": book.name,
                "author": f"{book.author_rel.first_name} {book.author_rel.last_name}" if book.author_rel else None,
                "image": book.image,
                "status": book.status,
                "rating": book.rating,
            }
        ]
    finally:
        session.close()


def update_book(book_id: int, changes: dict): # update based on changes
    session = get_session()
    try:
        book = session.query(Book).filter(Book.id == book_id).first()
        if not book:
            return None

        for field, value in changes.items():
            setattr(book, field, value)

        session.commit()
        session.refresh(book)
        return True
    except Exception:
        session.rollback()
        raise
    finally:
        session.close()


def delete_book(book_id: int): # delete book :)
    session = get_session()
    try:
        book = session.query(Book).filter(Book.id == book_id).first()
        if not book:
            return False

        session.delete(book)
        session.commit()
        return True
    except Exception:
        session.rollback()
        raise
    finally:
        session.close()


def add_book(name: str, author_id: int = None, image: str = None, status: str = "to_read", rating: int = 0): # add book :]
    session = get_session()
    try:
        book = Book(
            name=name,
            author=author_id,
            image=image,
            status=status,
            rating=rating,
        )
        session.add(book)
        session.commit()
        session.refresh(book)
        return True
    except Exception:
        session.rollback()
        raise
    finally:
        session.close()


def add_author(first_name: str, last_name: str): # add author
    session = get_session()
    try: 
        author = Author(
            first_name=first_name,
            last_name=last_name
        )
        session.add(author)
        session.commit()
        session.refresh(author)
        return True
    except Exception:
        session.rollback()
        raise
    finally: session.close()


def delete_author(author_id: int): # delete author
    session = get_session()
    try:
        author = session.query(Author).filter(Author.id == author_id).first()
        if not author:
            return False

        session.delete(author)
        session.commit()
        return True
    except Exception:
        session.rollback()
        raise
    finally:
        session.close()


def update_author(author_id: int, changes: dict): # update based on changes
    session = get_session()
    try:
        author = session.query(Author).filter(Author.id == author_id).first()
        if not author:
            return None

        for field, value in changes.items():
            setattr(author, field, value)

        session.commit()
        session.refresh(author)
        return author
    except Exception:
        session.rollback()
        raise
    finally:
        session.close()

def get_all_authors():
    session = get_session()
    try:
        authors = session.query(Author).all()
        return [
            {
                "id": a.id,
                "first_name": a.first_name,
                "last_name": a.last_name,
            }
            for a in authors
        ]
    finally:
        session.close()