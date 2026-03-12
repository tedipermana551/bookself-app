const books = [];
const RENDER_EVENT = 'render-book';

document.addEventListener('DOMContentLoaded', function () {
    const submitBookForm = document.getElementById('bookForm');
    submitBookForm.addEventListener('submit', function (event) {
        event.preventDefault();
        addBook();
        showPopup('Buku berhasil ditambahkan');
        submitBookForm.reset();
    });
    if (isStorageExist()) {
    loadDataFromStorage();
  }
});

function addBook() {
    const bookTitle = document.getElementById('bookFormTitle').value;
    const bookAuthor = document.getElementById('bookFormAuthor').value;
    const bookYear = parseInt(document.getElementById('bookFormYear').value);
    const isComplete = document.getElementById('bookFormIsComplete').checked;
    
    const generatedID = generateId();
    const bookObject = generateBookObject(generatedID, bookTitle, bookAuthor, bookYear, isComplete);
    books.push(bookObject);

    document.dispatchEvent(new Event(RENDER_EVENT));
    saveData();
}

function generateId() {
    return +new Date();
}

function generateBookObject(id, title, author, year, isComplete) {
    return {
        id,
        title,
        author,
        year,
        isComplete
    };
}

document.addEventListener(RENDER_EVENT, function () {
    const uncompletedBookList = document.getElementById('incompleteBookList');
    uncompletedBookList.innerHTML = '';

    const completedBookList = document.getElementById('completeBookList');
    completedBookList.innerHTML = '';

    for (const bookItem of books) {
        const bookElement = makeBook(bookItem);
        if (!bookItem.isComplete) {
            uncompletedBookList.append(bookElement);
        } else {
            completedBookList.append(bookElement);
        }
    }
});

function makeBook(bookObject) {
    const bookHTML =  `
      <div data-bookid="${bookObject.id}" data-testid="bookItem">
        <h3 data-testid="bookItemTitle">${bookObject.title}</h3>
        <p data-testid="bookItemAuthor">Penulis: ${bookObject.author}</p>
        <p data-testid="bookItemYear">Tahun: ${bookObject.year}</p>
        <div>
          <button data-testid="bookItemIsCompleteButton" id="bookItemIsCompleteButton">
            ${bookObject.isComplete ? 'Belum selesai dibaca' : 'Selesai dibaca'}
          </button>
          <button data-testid="bookItemDeleteButton" id="BookItemDeleteButton">Hapus Buku</button>
          <button data-testid="bookItemEditButton" id="bookItemEditButton">Edit Buku</button>
        </div>
      </div>
    `;
    const template = document.createElement('div');
    template.insertAdjacentHTML('beforeend',bookHTML);

    const completeButton = template.querySelector('#bookItemIsCompleteButton'); 
    completeButton.addEventListener('click', function () {
        if (bookObject.isComplete) {
            undoBookFromCompleted(bookObject.id);
        } else {
            addBooktoCompleted(bookObject.id);
        }
    });  

    const deleteButton = template.querySelector('#BookItemDeleteButton');
    deleteButton.addEventListener('click', function () {
        removeBookFromCompleted(bookObject.id);
    });

    const editButton = template.querySelector('#bookItemEditButton');
    editButton.addEventListener('click', function () {
        editBook(bookObject.id);
    });

    return template.firstElementChild;
}

function addBooktoCompleted(bookId) {
    const bookTarget = findBook(bookId);
    if (bookTarget == null) return;

    bookTarget.isComplete = true;
    document.dispatchEvent(new Event(RENDER_EVENT));
    saveData();
}

function findBook(bookId) {
    for (const bookItem of books) {
        if (bookItem.id === bookId) {
            return bookItem;
        }
    }
    return null;
}

function removeBookFromCompleted(bookId) {
    const bookTarget = findBookIndex(bookId);
    
    if (bookTarget === -1) return;
    books.splice(bookTarget, 1);
    document.dispatchEvent(new Event(RENDER_EVENT));
    saveData();
}

function findBookIndex(bookId) {
    for (const index in books) {
        if (books[index].id === bookId) {
            return index;
        }
    }
    return -1;
}

const editModal = document.getElementById('editModal');
const editForm = document.getElementById('editBookForm');

function editBook(bookId) {
    const bookTarget = findBook(bookId);
    if (bookTarget == null) return;
    
    openEditModal(bookId);
}

function openEditModal(bookId) {
    const book = findBook(bookId);
    if (book) {
        document.getElementById('editBookId').value = book.id;
        document.getElementById('editBookTitle').value = book.title;
        document.getElementById('editBookAuthor').value = book.author;
        document.getElementById('editBookYear').value = book.year;
        
        editModal.classList.add('open');
    }
}

editForm.addEventListener('submit', function(event) {
    event.preventDefault();
    
    const id = parseInt(document.getElementById('editBookId').value);
    const bookIndex = books.findIndex(b => b.id === id);

    if (bookIndex !== -1) {
        // Update data di array
        books[bookIndex].title = document.getElementById('editBookTitle').value;
        books[bookIndex].author = document.getElementById('editBookAuthor').value;
        books[bookIndex].year = parseInt(document.getElementById('editBookYear').value);

                // Tutup modal dan render ulang
                editModal.classList.remove('open');
        document.dispatchEvent(new Event(RENDER_EVENT));
        saveData();
        showPopup("Data buku berhasil diperbarui!");
    }
});

// Close modal when clicking the cancel button
const cancelEditBtn = document.getElementById('cancelEdit');
if (cancelEditBtn) {
    cancelEditBtn.addEventListener('click', function () {
        editModal.classList.remove('open');
    });
}

function undoBookFromCompleted(bookId) {
    const bookTarget = findBook(bookId);
    if (bookTarget == null) return;

    bookTarget.isComplete = false;
    document.dispatchEvent(new Event(RENDER_EVENT));
    saveData();
}

function showPopup(message) {
    const popup = document.createElement('div');
    popup.classList.add('popup');
    popup.innerText = message;

    document.body.appendChild(popup);

    setTimeout(() => {
        popup.remove();
    }, 3000);
}

const searchForm = document.getElementById('searchBook');

searchForm.addEventListener('submit', function (event) {
    event.preventDefault();
    const query = document.getElementById('searchBookTitle').value.toLowerCase();
    const searchResults = books.filter(book => book.title.toLowerCase().includes(query));
    
    renderSearchResults(searchResults);
    searchForm.reset();
});

function renderSearchResults(filteredBooks = books) {
    const uncompletedBookList = document.getElementById('incompleteBookList');
    uncompletedBookList.innerHTML = '';

    const completedBookList = document.getElementById('completeBookList');
    completedBookList.innerHTML = '';

    for (const book of filteredBooks) {
        const bookElement = makeBook(book);
        if (!book.isComplete) {
            uncompletedBookList.append(bookElement);
        } else {
            completedBookList.append(bookElement);
        }
    }
}

function saveData() {
  if (isStorageExist()) {
    const parsed = JSON.stringify(books);
    localStorage.setItem(STORAGE_KEY, parsed);
    document.dispatchEvent(new Event(SAVED_EVENT));
  }
}

const SAVED_EVENT = 'saved-book';
const STORAGE_KEY = 'BOOKSHELF_APPS';

function isStorageExist() {
  if (typeof (Storage) === undefined) {
    alert('Browser kamu tidak mendukung local storage');
    return false;
  }
  return true;
}

document.addEventListener(SAVED_EVENT, function () {
  console.log(localStorage.getItem(STORAGE_KEY));
});

function loadDataFromStorage() {
  const serializedData = localStorage.getItem(STORAGE_KEY);
  let data = JSON.parse(serializedData);

  if (data !== null) {
    for (const book of data) {
      books.push(book);
    }
  }

  document.dispatchEvent(new Event(RENDER_EVENT));
}
