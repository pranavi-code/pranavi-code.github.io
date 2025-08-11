// ===== MAGICAL BOOKS LIBRARY JAVASCRIPT =====

class MagicalLibrary {
    constructor() {
        this.books = [];
        this.isLoading = false;
        this.editingBook = null;

        this.initializeElements();
        this.setupEventListeners();
        this.loadBooks();

        console.log('🪄 Magical Library initialized!');
    }

    // Initialize DOM elements
    initializeElements() {
        this.elements = {
            // Forms
            bookForm: document.getElementById('bookForm'),
            editForm: document.getElementById('editForm'),

            // Form inputs
            title: document.getElementById('title'),
            author: document.getElementById('author'),
            year: document.getElementById('year'),
            genre: document.getElementById('genre'),
            pages: document.getElementById('pages'),
            description: document.getElementById('description'),

            // Edit modal inputs
            editModal: document.getElementById('editModal'),
            editBookId: document.getElementById('editBookId'),
            editTitle: document.getElementById('editTitle'),
            editAuthor: document.getElementById('editAuthor'),
            editYear: document.getElementById('editYear'),
            editGenre: document.getElementById('editGenre'),
            editPages: document.getElementById('editPages'),
            editDescription: document.getElementById('editDescription'),

            // Display elements
            library: document.getElementById('library'),
            notifications: document.getElementById('notifications'),

            // Stats
            totalBooks: document.getElementById('totalBooks'),
            totalPages: document.getElementById('totalPages'),
            avgYear: document.getElementById('avgYear')
        };
    }

    // Setup event listeners
    setupEventListeners() {
        // Add book form
        this.elements.bookForm.addEventListener('submit', (e) => this.handleAddBook(e));

        // Edit book form  
        this.elements.editForm.addEventListener('submit', (e) => this.handleEditBook(e));

        // Library interactions - DIRECT DELEGATION
        this.elements.library.addEventListener('click', (e) => this.handleLibraryClick(e));

        // Modal close on outside click
        this.elements.editModal.addEventListener('click', (e) => {
            if (e.target === this.elements.editModal) {
                this.closeEditModal();
            }
        });

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.closeEditModal();
            }
        });
    }

    // API Methods
    async apiCall(endpoint, options = {}) {
        try {
            const response = await fetch(`/api${endpoint}`, {
                headers: {
                    'Content-Type': 'application/json',
                    ...options.headers
                },
                ...options
            });

            const data = await response.json();

            if (!data.success) {
                throw new Error(data.error || 'API call failed');
            }

            return data;
        } catch (error) {
            this.showNotification(error.message, 'error');
            throw error;
        }
    }

    // Load all books
    async loadBooks() {
        try {
            this.setLoading(true);
            const response = await this.apiCall('/books');
            this.books = response.data || [];
            this.renderBooks();
            this.updateStats();
        } catch (error) {
            console.error('Failed to load books:', error);
            this.renderError('Failed to load books');
        } finally {
            this.setLoading(false);
        }
    }

    // Handle add book form submission
    async handleAddBook(e) {
        e.preventDefault();

        const formData = this.getFormData();

        if (!formData.title.trim() || !formData.author.trim()) {
            this.showNotification('Title and author are required!', 'error');
            return;
        }

        try {
            await this.apiCall('/books', {
                method: 'POST',
                body: JSON.stringify(formData)
            });

            this.showNotification('📚 Book added to your magical library!', 'success');
            this.clearForm();
            this.loadBooks();
            this.addSparkleEffect();

        } catch (error) {
            console.error('Failed to add book:', error);
        }
    }

    // Handle edit book
    async handleEditBook(e) {
        e.preventDefault();

        const bookId = this.elements.editBookId.value;
        const formData = this.getEditFormData();

        if (!formData.title.trim() || !formData.author.trim()) {
            this.showNotification('Title and author are required!', 'error');
            return;
        }

        try {
            await this.apiCall(`/books/${bookId}`, {
                method: 'PUT',
                body: JSON.stringify(formData)
            });

            this.showNotification('✨ Book updated successfully!', 'success');
            this.closeEditModal();
            this.loadBooks();

        } catch (error) {
            console.error('Failed to update book:', error);
        }
    }

    // CRUCIAL: Direct button click handling with immediate response
    handleLibraryClick(e) {
        e.stopPropagation();

        // Find the actual button that was clicked
        let button = e.target;
        if (!button.classList.contains('action-btn')) {
            button = button.closest('.action-btn');
        }

        if (!button) return;

        // Get book ID from the card
        const bookCard = button.closest('.book-card');
        const bookId = bookCard?.dataset.bookId;

        if (!bookId) return;

        // Immediate visual feedback
        button.style.opacity = '0.6';
        setTimeout(() => button.style.opacity = '1', 150);

        // Handle button action
        if (button.classList.contains('edit-btn')) {
            this.openEditModal(bookId);
        } else if (button.classList.contains('delete-btn')) {
            this.deleteBook(bookId, button);
        }
    }

    // Delete book with immediate response
    async deleteBook(bookId, buttonElement) {
        const book = this.books.find(b => b.id == bookId);
        if (!book) return;

        // Show confirmation
        const confirmDelete = confirm(`🗑️ Are you sure you want to remove "${book.title}" from your magical library?`);
        if (!confirmDelete) return;

        try {
            // Immediate UI feedback
            const card = buttonElement.closest('.book-card');
            card.style.opacity = '0.3';
            card.style.transform = 'scale(0.95)';

            await this.apiCall(`/books/${bookId}`, {
                method: 'DELETE'
            });

            this.showNotification('🗑️ Book removed from library', 'success');
            this.loadBooks();

        } catch (error) {
            console.error('Failed to delete book:', error);
            // Restore card on error
            const card = buttonElement.closest('.book-card');
            card.style.opacity = '1';
            card.style.transform = 'scale(1)';
        }
    }

    // Open edit modal
    async openEditModal(bookId) {
        try {
            const response = await this.apiCall(`/books/${bookId}`);
            const book = response.data;

            // Populate edit form
            this.elements.editBookId.value = book.id;
            this.elements.editTitle.value = book.title || '';
            this.elements.editAuthor.value = book.author || '';
            this.elements.editYear.value = book.year || '';
            this.elements.editGenre.value = book.genre || '';
            this.elements.editPages.value = book.pages || '';
            this.elements.editDescription.value = book.description || '';

            // Show modal
            this.elements.editModal.classList.add('active');
            this.elements.editTitle.focus();

        } catch (error) {
            console.error('Failed to load book for editing:', error);
        }
    }

    // Close edit modal
    closeEditModal() {
        this.elements.editModal.classList.remove('active');
        this.editingBook = null;
    }

    // CRUCIAL: Render books properly
    renderBooks() {
        if (!this.elements.library) {
            console.error('Library container not found!');
            return;
        }

        if (this.books.length === 0) {
            this.renderEmptyState();
            return;
        }

        const booksHTML = this.books.map(book => this.createBookCard(book)).join('');
        this.elements.library.innerHTML = booksHTML;

        // Add staggered animation
        const cards = this.elements.library.querySelectorAll('.book-card');
        cards.forEach((card, index) => {
            card.style.animationDelay = `${index * 0.1}s`;
        });
    }

    // Create individual book card with working edit/delete buttons
    createBookCard(book) {
        const bookEmojis = ['📖', '📚', '📕', '📗', '📘', '📙', '📔'];
        const randomEmoji = bookEmojis[Math.floor(Math.random() * bookEmojis.length)];

        return `
            <div class="book-card" data-book-id="${book.id}">
                <div class="book-emoji">${randomEmoji}</div>
                <h3 class="book-title">${this.escapeHtml(book.title)}</h3>
                <p class="book-author">by ${this.escapeHtml(book.author)}</p>

                ${this.createMetaTags(book)}

                ${book.description ? `<p class="book-description">${this.escapeHtml(book.description)}</p>` : ''}

                <div class="book-actions">
                    <button class="action-btn edit-btn" type="button">
                        ✏️ Edit
                    </button>
                    <button class="action-btn delete-btn" type="button">
                        🗑️ Delete
                    </button>
                </div>
            </div>
        `;
    }

    // Create meta tags for book
    createMetaTags(book) {
        const tags = [];

        if (book.year) tags.push(`📅 ${book.year}`);
        if (book.genre) tags.push(`🏷️ ${book.genre}`);
        if (book.pages) tags.push(`📄 ${book.pages} pages`);

        if (tags.length === 0) return '';

        return `
            <div class="book-meta">
                ${tags.map(tag => `<span class="meta-tag">${this.escapeHtml(tag)}</span>`).join('')}
            </div>
        `;
    }

    // Render empty state
    renderEmptyState() {
        this.elements.library.innerHTML = `
            <div class="loading-spinner">
                <div class="book-loading">📚</div>
                <h3>Your magical library is empty</h3>
                <p>Add your first book above to get started! ✨</p>
            </div>
        `;
    }

    // Render error state
    renderError(message) {
        this.elements.library.innerHTML = `
            <div class="loading-spinner">
                <div class="book-loading">❌</div>
                <h3>Oops! Something went wrong</h3>
                <p>${message}</p>
                <button class="magic-button" onclick="window.location.reload()">
                    <span class="button-text">Try Again</span>
                    <span class="button-icon">🔄</span>
                </button>
            </div>
        `;
    }

    // Set loading state
    setLoading(isLoading) {
        this.isLoading = isLoading;

        if (isLoading) {
            this.elements.library.innerHTML = `
                <div class="loading-spinner">
                    <div class="book-loading">📚</div>
                    <p>Loading magical books...</p>
                </div>
            `;
        }
    }

    // Update statistics
    updateStats() {
        const totalBooks = this.books.length;
        const totalPages = this.books.reduce((sum, book) => sum + (book.pages || 0), 0);
        const yearsWithData = this.books.filter(book => book.year).map(book => book.year);
        const avgYear = yearsWithData.length > 0 
            ? Math.round(yearsWithData.reduce((sum, year) => sum + year, 0) / yearsWithData.length)
            : '-';

        // Update stats with animation
        this.animateNumber(this.elements.totalBooks, totalBooks);
        this.animateNumber(this.elements.totalPages, totalPages);
        this.elements.avgYear.textContent = avgYear;
    }

    // Animate number changes
    animateNumber(element, targetNumber) {
        const currentNumber = parseInt(element.textContent) || 0;
        if (currentNumber === targetNumber) return;

        const increment = targetNumber > currentNumber ? 1 : -1;
        const duration = Math.min(500, Math.abs(targetNumber - currentNumber) * 50);
        const step = Math.max(1, Math.abs(targetNumber - currentNumber) / 20);

        let current = currentNumber;
        const timer = setInterval(() => {
            current += increment * step;
            if ((increment > 0 && current >= targetNumber) || (increment < 0 && current <= targetNumber)) {
                current = targetNumber;
                clearInterval(timer);
            }
            element.textContent = Math.round(current);
        }, duration / 20);
    }

    // Get form data
    getFormData() {
        return {
            title: this.elements.title.value.trim(),
            author: this.elements.author.value.trim(),
            year: this.elements.year.value ? parseInt(this.elements.year.value) : null,
            genre: this.elements.genre.value.trim() || null,
            pages: this.elements.pages.value ? parseInt(this.elements.pages.value) : null,
            description: this.elements.description.value.trim() || null
        };
    }

    // Get edit form data
    getEditFormData() {
        return {
            title: this.elements.editTitle.value.trim(),
            author: this.elements.editAuthor.value.trim(),
            year: this.elements.editYear.value ? parseInt(this.elements.editYear.value) : null,
            genre: this.elements.editGenre.value.trim() || null,
            pages: this.elements.editPages.value ? parseInt(this.elements.editPages.value) : null,
            description: this.elements.editDescription.value.trim() || null
        };
    }

    // Clear form
    clearForm() {
        this.elements.bookForm.reset();
    }

    // Show notification
    showNotification(message, type = 'success') {
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.innerHTML = `<span>${message}</span>`;

        this.elements.notifications.appendChild(notification);

        // Auto remove after 4 seconds
        setTimeout(() => {
            notification.style.animation = 'slideOutRight 0.3s ease-in forwards';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        }, 4000);
    }

    // Add sparkle effect
    addSparkleEffect() {
        const sparkles = ['✨', '⭐', '🌟', '💫'];

        for (let i = 0; i < 8; i++) {
            const sparkle = document.createElement('div');
            sparkle.textContent = sparkles[Math.floor(Math.random() * sparkles.length)];
            sparkle.style.position = 'fixed';
            sparkle.style.left = Math.random() * window.innerWidth + 'px';
            sparkle.style.top = Math.random() * window.innerHeight + 'px';
            sparkle.style.fontSize = (Math.random() * 15 + 15) + 'px';
            sparkle.style.pointerEvents = 'none';
            sparkle.style.zIndex = '9999';
            sparkle.style.color = '#fbbf24';
            sparkle.style.animation = 'sparkle 1.5s ease-out forwards';

            document.body.appendChild(sparkle);

            setTimeout(() => {
                if (sparkle.parentNode) {
                    sparkle.parentNode.removeChild(sparkle);
                }
            }, 1500);
        }
    }

    // Escape HTML to prevent XSS
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text || '';
        return div.innerHTML;
    }
}

// Add sparkle animation CSS
const sparkleCSS = `
@keyframes sparkle {
    0% {
        opacity: 0;
        transform: scale(0) rotate(0deg);
    }
    50% {
        opacity: 1;
        transform: scale(1.2) rotate(180deg);
    }
    100% {
        opacity: 0;
        transform: scale(0) rotate(360deg);
    }
}

@keyframes slideOutRight {
    to {
        opacity: 0;
        transform: translateX(100%);
    }
}
`;

// Add CSS to head
const styleSheet = document.createElement('style');
styleSheet.textContent = sparkleCSS;
document.head.appendChild(styleSheet);

// Global functions for modal
window.closeEditModal = () => {
    if (window.library) {
        window.library.closeEditModal();
    }
};

// Initialize the magical library when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    window.library = new MagicalLibrary();

    // Console magic
    console.log('%c🪄 Welcome to the Magical Books Library! 🪄', 'font-size: 20px; color: #6366f1; font-weight: bold;');
});