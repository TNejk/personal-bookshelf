// ---------- API routes ----------

var BOOK_GET_ALL = "http://localhost:8000/v1/get_books";
var BOOK_ADD_URL = "http://localhost:8000/v1/add_book";
var BOOK_EDIT_URL = "http://localhost:8000/v1/edit_book";
var BOOK_DELETE_URL = "http://localhost:8000/v1/delete_book";

var AUTHOR_GET_ALL_URL = "http://localhost:8000/v1/get_authors";
var AUTHOR_ADD_URL = "http://localhost:8000/v1/add_author";

var STATUS_LABELS = {
  to_read: "To read",
  reading: "Reading",
  finished: "Finished",
  dropped: "Dropped",
};

// ---------- State ----------

let books = [];
let authors = [];
let currentStatus = "all";
let activeBookId = null;

// ---------- Element references ----------

const grid = document.getElementById("bookGrid");
const message = document.getElementById("noBooksMessage");

const panelFilters = document.getElementById("panel-filters");
const panelDetail = document.getElementById("panel-detail");
const panelAdd = document.getElementById("panel-add");

const addBookBtn = document.getElementById("addBookBtn");
const backFromAdd = document.getElementById("backFromAdd");
const cancelAdd = document.getElementById("cancelAdd");
const addForm = document.getElementById("addForm");
const newAuthorSelect = document.getElementById("newAuthorSelect");
const newAuthorNew = document.getElementById("newAuthorNew");
const newAuthorFirstName = document.getElementById("newAuthorFirstName");
const newAuthorLastName = document.getElementById("newAuthorLastName");

const backFromDetail = document.getElementById("backFromDetail");
const detailCover = document.getElementById("detailCover");
const detailTitle = document.getElementById("detailTitle");
const detailImage = document.getElementById("detailImage");
const detailAuthorSelect = document.getElementById("detailAuthorSelect");
const detailAuthorNew = document.getElementById("detailAuthorNew");
const detailAuthorFirstName = document.getElementById("detailAuthorFirstName");
const detailAuthorLastName = document.getElementById("detailAuthorLastName");
const saveDetailBtn = document.getElementById("saveDetail");
const deleteBookBtn = document.getElementById("deleteBook");

const filterAll = document.getElementById("filterAll");
const filterToRead = document.getElementById("filterToRead");
const filterReading = document.getElementById("filterReading");
const filterFinished = document.getElementById("filterFinished");
const filterDropped = document.getElementById("filterDropped");

const setToRead = document.getElementById("setToRead");
const setReading = document.getElementById("setReading");
const setFinished = document.getElementById("setFinished");
const setDropped = document.getElementById("setDropped");

// ---------- Panel switching ----------

function showPanel(name) {
  panelFilters.hidden = name !== "filters";
  panelDetail.hidden = name !== "detail";
  panelAdd.hidden = name !== "add";
}

// ---------- Loading books from the API ----------

function loadBooks() {
  let url = BOOK_GET_ALL;
  if (currentStatus !== "all") {
    url = BOOK_GET_ALL + "?status=" + currentStatus;
  }

  fetch(url)
    .then((response) => response.json())
    .then((data) => {
      books = data;

      if (books.length === 0) {
        message.hidden = false;
      } else {
        message.hidden = true;
      }
      renderGrid();
    });
}

// ---------- Loading authors from the API ----------

function loadAuthors() {
  fetch(AUTHOR_GET_ALL_URL)
    .then((response) => response.json())
    .then((data) => {
      authors = data;
      fillAuthorSelect(newAuthorSelect);
      fillAuthorSelect(detailAuthorSelect);
    });
}

// fills a <select> with one <option> per known author (value = author id),
// plus a "+ Add new author" option at the end with the sentinel "__new__"
function fillAuthorSelect(select) {
  const previousValue = select.value;
  select.innerHTML = "";

  authors.forEach((author) => {
    const option = document.createElement("option");
    option.value = author.id;
    option.textContent = author.first_name + " " + author.last_name;
    select.appendChild(option);
  });

  const newOption = document.createElement("option");
  newOption.value = "__new__";
  newOption.textContent = "+ Add new author";
  select.appendChild(newOption);

  if (previousValue) {
    select.value = previousValue;
  }
}

// Creates a new author, then refetches the author list to find its id
// (add_author's response shape isn't confirmed, so we look the author up
// by name afterwards instead of trusting a particular response field),

function addAuthorThenContinue(firstName, lastName, onDone) {
  fetch(AUTHOR_ADD_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ first_name: firstName, last_name: lastName }),
  })
    .then((response) => response.json())
    .then(() => fetch(AUTHOR_GET_ALL_URL))
    .then((response) => response.json())
    .then((data) => {
      authors = data;
      fillAuthorSelect(newAuthorSelect);
      fillAuthorSelect(detailAuthorSelect);

      const created = authors.find(
        (a) => a.first_name === firstName && a.last_name === lastName,
      );
      if (!created) {
        alert("Could not find the newly created author. Please try again.");
        return;
      }
      onDone(created.id);
    });
}

// ---------- Building one card ----------

function buildBookCard(book) {
  const card = document.createElement("article");
  card.className =
    "card status-" +
    book.status +
    (book.id === activeBookId ? " is-active" : "");
  card.tabIndex = 0;

  const cover = document.createElement("div");
  cover.className = "card-cover";

  if (book.image) {
    const img = document.createElement("img");
    img.className = "card-image";
    img.src = book.image;
    img.alt = "";
    cover.appendChild(img);
  } else {
    const initial = document.createElement("span");
    initial.className = "card-initial";
    initial.textContent = book.name.charAt(0).toUpperCase();
    cover.appendChild(initial);
  }

  const body = document.createElement("div");
  body.className = "card-body";

  const title = document.createElement("h3");
  title.className = "card-title";
  title.textContent = book.name;

  const author = document.createElement("p");
  author.className = "card-author";
  author.textContent = book.author || "Unknown author";

  const badge = document.createElement("span");
  badge.className = "status-badge";

  const dot = document.createElement("span");
  dot.className = "status-dot";

  const statusText = document.createElement("span");
  statusText.className = "status-text";
  statusText.textContent = STATUS_LABELS[book.status];

  badge.appendChild(dot);
  badge.appendChild(statusText);

  body.appendChild(title);
  body.appendChild(author);
  body.appendChild(badge);

  card.appendChild(cover);
  card.appendChild(body);

  card.addEventListener("click", () => {
    openDetail(book.id);
  });

  return card;
}

// ---------- Rendering the whole grid ----------

function renderGrid() {
  grid.innerHTML = "";
  if (books.length === 0) {
    // ukaz default spravu
  } else {
    books.forEach((book) => {
      grid.appendChild(buildBookCard(book));
    });
  }
}

// ---------- Side panel: book detail ----------

function openDetail(id) {
  const book = books.find((b) => b.id === id);
  if (!book) {
    return;
  }

  activeBookId = id;

  detailTitle.value = book.name;
  detailImage.value = book.image || "";
  detailAuthorSelect.value =
    book.author_id != null ? String(book.author_id) : "";
  detailAuthorNew.hidden = true;

  detailCover.innerHTML = "";
  detailCover.className = "detail-cover status-" + book.status;

  if (book.image) {
    const img = document.createElement("img");
    img.className = "card-image";
    img.src = book.image;
    detailCover.appendChild(img);
  } else {
    const initial = document.createElement("span");
    initial.textContent = book.name.charAt(0).toUpperCase();
    detailCover.appendChild(initial);
  }

  markActiveStatusButton(book.status);
  showPanel("detail");
  renderGrid();
}

function closeDetail() {
  activeBookId = null;
  showPanel("filters");
  renderGrid();
}

backFromDetail.addEventListener("click", closeDetail);

// ---------- Status buttons inside the detail panel ----------

function markActiveStatusButton(status) {
  setToRead.className = status === "to_read" ? "is-active" : "";
  setReading.className = status === "reading" ? "is-active" : "";
  setFinished.className = status === "finished" ? "is-active" : "";
  setDropped.className = status === "dropped" ? "is-active" : "";
}

function setBookStatus(newStatus) {
  if (!activeBookId) {
    return;
  }
  const book = books.find((b) => b.id === activeBookId);
  if (!book) {
    return;
  }
  book.status = newStatus;
  detailCover.className = "detail-cover status-" + book.status;
  markActiveStatusButton(newStatus);
  renderGrid();
}

setToRead.addEventListener("click", () => setBookStatus("to_read"));
setReading.addEventListener("click", () => setBookStatus("reading"));
setFinished.addEventListener("click", () => setBookStatus("finished"));
setDropped.addEventListener("click", () => setBookStatus("dropped"));

// ---------- Author picker: show/hide the "new author" mini-form ----------

newAuthorSelect.addEventListener("change", () => {
  newAuthorNew.hidden = newAuthorSelect.value !== "__new__";
});

detailAuthorSelect.addEventListener("change", () => {
  detailAuthorNew.hidden = detailAuthorSelect.value !== "__new__";
});

// ---------- Saving changes to the API ----------

saveDetailBtn.addEventListener("click", () => {
  if (!activeBookId) {
    return;
  }

  const name = detailTitle.value.trim();
  const image = detailImage.value.trim();

  if (detailAuthorSelect.value === "__new__") {
    const firstName = detailAuthorFirstName.value.trim();
    const lastName = detailAuthorLastName.value.trim();

    if (!firstName || !lastName) {
      return;
    }

    addAuthorThenContinue(firstName, lastName, (authorId) => {
      saveBookEdit(name, authorId, image);
    });
  } else {
    saveBookEdit(name, Number(detailAuthorSelect.value), image);
  }
});

function saveBookEdit(name, authorId, image) {
  const book = books.find((b) => b.id === activeBookId);
  if (!book) {
    return;
  }

  fetch(BOOK_EDIT_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      id: book.id,
      name: name,
      author: authorId,
      status: book.status,
      image: image,
    }),
  })
    .then((response) => response.json())
    .then(() => {
      closeDetail();
      loadBooks();
    });
}

// ---------- Deleting a book ----------

deleteBookBtn.addEventListener("click", () => {
  if (!activeBookId) {
    return;
  }
  const book = books.find((b) => b.id === activeBookId);
  if (!book) {
    return;
  }

  const confirmed = confirm('Delete "' + book.name + '" from your list?');
  if (!confirmed) {
    return;
  }

  fetch(BOOK_DELETE_URL, {
    method: "DELETE",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id: book.id }),
  })
    .then((response) => response.json())
    .then(() => {
      closeDetail();
      loadBooks();
    });
});

// ---------- Status filter buttons ----------

function markActiveFilterButton(button) {
  filterAll.className = "chip";
  filterToRead.className = "chip";
  filterReading.className = "chip";
  filterFinished.className = "chip";
  filterDropped.className = "chip";
  button.className = "chip is-active";
}

filterAll.addEventListener("click", () => {
  currentStatus = "all";
  markActiveFilterButton(filterAll);
  loadBooks();
});
filterToRead.addEventListener("click", () => {
  currentStatus = "to_read";
  markActiveFilterButton(filterToRead);
  loadBooks();
});
filterReading.addEventListener("click", () => {
  currentStatus = "reading";
  markActiveFilterButton(filterReading);
  loadBooks();
});
filterFinished.addEventListener("click", () => {
  currentStatus = "finished";
  markActiveFilterButton(filterFinished);
  loadBooks();
});
filterDropped.addEventListener("click", () => {
  currentStatus = "dropped";
  markActiveFilterButton(filterDropped);
  loadBooks();
});

// ---------- Add book panel ----------

addBookBtn.addEventListener("click", () => {
  addForm.reset();
  newAuthorSelect.selectedIndex = 0;
  newAuthorNew.hidden = newAuthorSelect.value !== "__new__";
  showPanel("add");
});

backFromAdd.addEventListener("click", () => {
  showPanel("filters");
});
cancelAdd.addEventListener("click", () => {
  showPanel("filters");
});

addForm.addEventListener("submit", (e) => {
  e.preventDefault();

  const name = document.getElementById("newName").value.trim();
  const status = document.getElementById("newStatus").value;
  const image = document.getElementById("newImage").value.trim();

  if (!name) {
    return;
  }

  if (newAuthorSelect.value === "__new__") {
    const firstName = newAuthorFirstName.value.trim();
    const lastName = newAuthorLastName.value.trim();

    if (!firstName || !lastName) {
      return;
    }

    addAuthorThenContinue(firstName, lastName, (authorId) => {
      createBook(name, authorId, status, image);
    });
  } else {
    createBook(name, Number(newAuthorSelect.value), status, image);
  }
});

function createBook(name, authorId, status, image) {
  fetch(BOOK_ADD_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: name,
      author_id: authorId,
      status: status,
      image: image,
    }),
  })
    .then((response) => response.json())
    .then(() => {
      showPanel("filters");
      loadBooks();
    });
}

// ---------- Start ----------

loadBooks();
loadAuthors();
