from sqlalchemy import Column, Integer, String, ForeignKey, CheckConstraint
from sqlalchemy.orm import declarative_base, relationship

Base = declarative_base()

class Author(Base):
    __tablename__ = "authors"

    id = Column(Integer, primary_key=True, autoincrement=True)
    first_name = Column(String)
    last_name = Column(String)

    books = relationship("Book", back_populates="author_rel")


class Book(Base):
    __tablename__ = "books"

    id = Column(Integer, primary_key=True, autoincrement=True)
    name = Column(String, nullable=False, unique=True)
    author = Column(Integer, ForeignKey("authors.id"), nullable=True)
    image = Column(String)
    status = Column(String, nullable=False, default="to_read")
    rating = Column(Integer, nullable=False, default=0) # not used

    __table_args__ = (
        CheckConstraint(
            "status IN ('dropped', 'finished', 'reading', 'to_read')",
            name="status_check"
        ),
    )

    author_rel = relationship("Author", back_populates="books")