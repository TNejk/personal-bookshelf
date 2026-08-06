PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS authors (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  first_name TEXT,
  last_name TEXT
);

CREATE TABLE IF NOT EXISTS books (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL UNIQUE,
  author INTEGER,
  image TEXT,
  status TEXT NOT NULL DEFAULT 'to_read'
    CHECK (status IN ('dropped', 'finished', 'reading', 'to_read')),
  FOREIGN KEY (author) REFERENCES authors (id)
    ON DELETE NO ACTION
    ON UPDATE NO ACTION
);

CREATE INDEX IF NOT EXISTS book_author_idx ON books (author);