const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// In-memory data store
let books = [
    {
        id: 1,
        title: "The Great Gatsby",
        author: "F. Scott Fitzgerald",
        year: 1925,
        genre: "Fiction",
        pages: 180,
        description: "A classic American novel about the Jazz Age"
    },
    {
        id: 2,
        title: "To Kill a Mockingbird",
        author: "Harper Lee",
        year: 1960,
        genre: "Fiction",
        pages: 376,
        description: "A story of racial injustice and childhood innocence"
    },
    {
        id: 3,
        title: "1984",
        author: "George Orwell",
        year: 1949,
        genre: "Dystopian",
        pages: 328,
        description: "A dystopian novel about totalitarianism"
    }
];

let nextId = 4;

// API Routes
app.get('/api/books', (req, res) => {
    res.json({ success: true, data: books });
});

app.get('/api/books/:id', (req, res) => {
    const id = parseInt(req.params.id);
    const book = books.find(b => b.id === id);
    if (!book) {
        return res.status(404).json({ success: false, error: 'Book not found' });
    }
    res.json({ success: true, data: book });
});

app.post('/api/books', (req, res) => {
    const { title, author, year, genre, pages, description } = req.body;
    if (!title || !author) {
        return res.status(400).json({ success: false, error: 'Title and author required' });
    }

    const newBook = {
        id: nextId++,
        title: title.trim(),
        author: author.trim(),
        year: year ? parseInt(year) : null,
        genre: genre ? genre.trim() : null,
        pages: pages ? parseInt(pages) : null,
        description: description ? description.trim() : null
    };

    books.push(newBook);
    res.status(201).json({ success: true, data: newBook });
});

app.put('/api/books/:id', (req, res) => {
    const id = parseInt(req.params.id);
    const bookIndex = books.findIndex(b => b.id === id);

    if (bookIndex === -1) {
        return res.status(404).json({ success: false, error: 'Book not found' });
    }

    const { title, author, year, genre, pages, description } = req.body;
    if (!title || !author) {
        return res.status(400).json({ success: false, error: 'Title and author required' });
    }

    books[bookIndex] = {
        ...books[bookIndex],
        title: title.trim(),
        author: author.trim(),
        year: year ? parseInt(year) : null,
        genre: genre ? genre.trim() : null,
        pages: pages ? parseInt(pages) : null,
        description: description ? description.trim() : null
    };

    res.json({ success: true, data: books[bookIndex] });
});

app.delete('/api/books/:id', (req, res) => {
    const id = parseInt(req.params.id);
    const bookIndex = books.findIndex(b => b.id === id);

    if (bookIndex === -1) {
        return res.status(404).json({ success: false, error: 'Book not found' });
    }

    const deletedBook = books.splice(bookIndex, 1)[0];
    res.json({ success: true, data: deletedBook });
});

// Start server
app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
});