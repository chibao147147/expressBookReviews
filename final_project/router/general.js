const express =require('express');
const axios = require('axios');
let books = require("./booksdb.js");
let isValid = require("./auth_users.js").isValid;
let users = require("./auth_users.js").users;
const public_users = express.Router();

public_users.post("/register", (req, res) => {
  const username = req.body.username;
  const password = req.body.password;
  if (username && password) {
    if (isValid(username)) {
      users.push({ "username": username, "password": password });
      return res.status(200).json({ message: "User successfully registered. Now you can login" });
    } else {
      return res.status(404).json({ message: "User already exists!" });
    }
  }
  return res.status(404).json({ message: "Unable to register user." });
});

// Get the book list available in the shop
public_users.get('/', async function (req, res) {
  try {
    const getBooks = () => Promise.resolve(books);
    const bookList = await getBooks();
    return res.status(200).send(JSON.stringify(bookList, null, 4));
  } catch (error) {
    return res.status(500).json({ message: "Error retrieving books" });
  }
});

// Get book details based on ISBN
public_users.get('/isbn/:isbn', function (req, res) {
  const isbn = req.params.isbn;
  new Promise((resolve, reject) => {
    if (books[isbn]) {
      resolve(books[isbn]);
    } else {
      reject({ status: 404, message: "Book not found" });
    }
  })
    .then((book) => res.status(200).send(JSON.stringify(book, null, 4)))
    .catch((err) => res.status(err.status || 404).json({ message: err.message }));
});

// Get book details based on author
public_users.get('/author/:author', async function (req, res) {
  const author = req.params.author;
  try {
    const getByAuthor = () => new Promise((resolve) => {
      const keys = Object.keys(books);
      const matching = [];
      keys.forEach((key) => {
        if (books[key].author.toLowerCase() === author.toLowerCase()) {
          matching.push({ isbn: key, title: books[key].title, reviews: books[key].reviews });
        }
      });
      resolve(matching);
    });
    const booksbyauthor = await getByAuthor();
    if (booksbyauthor.length > 0) {
      return res.status(200).send(JSON.stringify({ booksbyauthor }, null, 4));
    }
    return res.status(404).json({ message: "No books found by this author" });
  } catch (error) {
    return res.status(500).json({ message: "Error retrieving books by author" });
  }
});

// Get all books based on title
public_users.get('/title/:title', async function (req, res) {
  const title = req.params.title;
  try {
    const getByTitle = () => new Promise((resolve) => {
      const keys = Object.keys(books);
      const matching = [];
      keys.forEach((key) => {
        if (books[key].title.toLowerCase() === title.toLowerCase()) {
          matching.push({ isbn: key, author: books[key].author, reviews: books[key].reviews });
        }
      });
      resolve(matching);
    });
    const booksbytitle = await getByTitle();
    if (booksbytitle.length > 0) {
      return res.status(200).send(JSON.stringify({ booksbytitle }, null, 4));
    }
    return res.status(404).json({ message: "No books found with this title" });
  } catch (error) {
    return res.status(500).json({ message: "Error retrieving books by title" });
  }
});

// Get book review
public_users.get('/review/:isbn', function (req, res) {
  const isbn = req.params.isbn;
  if (books[isbn]) {
    return res.status(200).send(JSON.stringify(books[isbn].reviews, null, 4));
  }
  return res.status(404).json({ message: "Book not found" });
});

// Task 10: Get all books using async/await with Axios
async function getAllBooksAxios() {
  try {
    const response = await axios.get("http://localhost:5000/");
    console.log(response.data);
    return response.data;
  } catch (error) {
    console.error("Error fetching all books:", error.message);
  }
}

// Task 11: Get book details by ISBN using Promises with Axios
function getBookByISBNAxios(isbn) {
  return axios.get(`http://localhost:5000/isbn/${isbn}`)
    .then((response) => {
      console.log(response.data);
      return response.data;
    })
    .catch((error) => {
      console.error("Error fetching book by ISBN:", error.message);
    });
}

// Task 12: Get book details by Author using async/await with Axios
async function getBooksByAuthorAxios(author) {
  try {
    const response = await axios.get(`http://localhost:5000/author/${encodeURIComponent(author)}`);
    console.log(response.data);
    return response.data;
  } catch (error) {
    console.error("Error fetching books by author:", error.message);
  }
}

// Task 13: Get book details by Title using async/await with Axios
async function getBooksByTitleAxios(title) {
  try {
    const response = await axios.get(`http://localhost:5000/title/${encodeURIComponent(title)}`);
    console.log(response.data);
    return response.data;
  } catch (error) {
    console.error("Error fetching books by title:", error.message);
  }
}

module.exports.general = public_users;
module.exports.getAllBooksAxios = getAllBooksAxios;
module.exports.getBookByISBNAxios = getBookByISBNAxios;
module.exports.getBooksByAuthorAxios = getBooksByAuthorAxios;
module.exports.getBooksByTitleAxios = getBooksByTitleAxios;
