# Personal Bookshelf

A simple web application for managing and tracking your personal reading list.

## How to Run the Application

First, clone the repository to your computer using GitHub or the following command:

```bash
git clone https://github.com/TNejk/personal-bookshelf
```

Navigate to the backend directory, create a virtual environment, and install the required dependencies:

```bash
cd backend
python -m venv .venv
pip install -r req.txt
```

Start the API server using:

```bash
uvicorn api:app
```

Finally, open the `frontend` folder and launch `index.html` in your browser.

Enjoy exploring your personal bookshelf!

## Implemented Features and Design Choices

The application currently allows users to:

- Add new books
- Add authors during book creation and editing
- Edit existing books
- Delete books
- Filter books by reading status

I decided to keep the implementation relatively lightweight because the project scope grew quickly during development. As a result, I removed some features that were either incomplete or would have required more time to implement properly, such as:

- Book ratings
- Personal notes
- Genres
- Searchbar

## Future Improvements

If I had more time to continue developing this project, I would add:

- Book ratings
- Notes and annotations
- Genre categorization
- Searchbar
- Author editing and deletion
- Light theme support
- User accounts and authentication
- PostgreSQL instead of SQLite
- A frontend framework such as React or Vue instead of plain HTML, CSS, and JavaScript
