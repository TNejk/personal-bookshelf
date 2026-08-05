const STATUS_LABEL = {
  "to-read": "To read",
  reading: "Reading",
  finished: "Finished",
  dnf: "Didn't finish",
};

/* ---------- State ---------- */
let books = [];
let nextId = 1;
let filters = { status: "all" };
let activeBookId = null;

/* ---------- Element refs ---------- */
const grid = document.getElementById("bookGrid");
const emptyState = document.getElementById("emptyState");
const cardTemplate = document.getElementById("cardTemplate");

const panelFilters = document.getElementById("panel-filters");
const panelDetail = document.getElementById("panel-detail");
const panelAdd = document.getElementById("panel-add");

const statusFilters = document.getElementById("statusFilters");

const addBookBtn = document.getElementById("addBookBtn");
const backFromAdd = document.getElementById("backFromAdd");
const cancelAdd = document.getElementById("cancelAdd");
const addForm = document.getElementById("addForm");

const backFromDetail = document.getElementById("backFromDetail");
const detailCover = document.getElementById("detailCover");
const detailInitial = document.getElementById("detailInitial");
const detailTitle = document.getElementById("detailTitle");
const detailAuthor = document.getElementById("detailAuthor");
const statusSegmented = document.getElementById("statusSegmented");
const saveDetailBtn = document.getElementById("saveDetail");
const deleteBookBtn = document.getElementById("deleteBook");

/* ---------- Panel switching ---------- */
function showPanel(name) {
  panelFilters.hidden = name !== "filters";
  panelDetail.hidden = name !== "detail";
  panelAdd.hidden = name !== "add";
}

function openDetail(id) {
  const book = books.find((b) => b.id === id);
  if (!book) return;
  activeBookId = id;

  detailInitial.textContent = book.title.charAt(0).toUpperCase();
  detailTitle.textContent = book.title;
  detailAuthor.textContent = book.author;

  [...statusSegmented.children].forEach((btn) => {
    btn.classList.toggle("is-active", btn.dataset.status === book.status);
  });
  detailCover.className = "detail-cover status-" + book.status;

  showPanel("detail");
  highlightActiveCard();
}

function closeDetail() {
  activeBookId = null;
  showPanel("filters");
  highlightActiveCard();
}

function highlightActiveCard() {
  [...grid.children].forEach((card) => {
    card.classList.toggle(
      "is-active",
      Number(card.dataset.id) === activeBookId,
    );
  });
}

/* ---------- Rendering ---------- */

function renderGrid() {
  fetch("http://localhost:8000/v1/get_books")
    .then((response) => response.json())
    .then((data) => {
      grid.innerHTML = "";
      emptyState.hidden = list.length !== 0;

      list.forEach((book) => {
        const node = cardTemplate.content.firstElementChild.cloneNode(true);
        node.dataset.id = book.id;
        node.classList.add("status-" + book.status);
        node.classList.toggle("is-active", book.id === activeBookId);

        node.querySelector(".card-initial").textContent = book.title
          .charAt(0)
          .toUpperCase();
        node.querySelector(".card-title").textContent = book.title;
        node.querySelector(".card-author").textContent = book.author;
        node.querySelector(".status-text").textContent =
          STATUS_LABEL[book.status];

        node.addEventListener("click", () => openDetail(book.id));
        node.addEventListener("keydown", (e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            openDetail(book.id);
          }
        });

        grid.appendChild(node);
      });
    });
}

/* ---------- Filters ---------- */
statusFilters.addEventListener("click", (e) => {
  const chip = e.target.closest(".chip");
  if (!chip) return;
  filters.status = chip.dataset.status;
  [...statusFilters.children].forEach((c) =>
    c.classList.toggle("is-active", c === chip),
  );
  renderGrid();
});

/* ---------- Detail panel actions ---------- */
backFromDetail.addEventListener("click", closeDetail);

statusSegmented.addEventListener("click", (e) => {
  const btn = e.target.closest("button");
  if (!btn || !activeBookId) return;
  const book = books.find((b) => b.id === activeBookId);
  book.status = btn.dataset.status;
  [...statusSegmented.children].forEach((b) =>
    b.classList.toggle("is-active", b === btn),
  );
  detailCover.className = "detail-cover status-" + book.status;
  renderGrid();
  highlightActiveCard();
});

saveDetailBtn.addEventListener("click", closeDetail);

deleteBookBtn.addEventListener("click", () => {
  if (!activeBookId) return;
  const book = books.find((b) => b.id === activeBookId);
  if (!confirm(`Delete "${book.title}" from your list?`)) return;
  books = books.filter((b) => b.id !== activeBookId);
  closeDetail();
  renderGrid();
});

/* ---------- Add book panel ---------- */
addBookBtn.addEventListener("click", () => {
  addForm.reset();
  showPanel("add");
  document.getElementById("newTitle").focus();
});

backFromAdd.addEventListener("click", () => showPanel("filters"));
cancelAdd.addEventListener("click", () => showPanel("filters"));

addForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const title = document.getElementById("newTitle").value.trim();
  const author = document.getElementById("newAuthor").value.trim();
  const status = document.getElementById("newStatus").value;
  if (!title || !author) return;

  books.push({
    id: nextId++,
    title,
    author,
    status,
  });
  showPanel("filters");
  renderGrid();
});

/* ---------- Init ---------- */
renderGrid();
