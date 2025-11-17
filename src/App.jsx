import React, { useState, useEffect } from 'react';
import './App.css';

const API_BASE = 'https://ugeyldry14.execute-api.us-west-2.amazonaws.com/dev';

function App() {
  const [books, setBooks] = useState([]);
  const [selectedBook, setSelectedBook] = useState(null);
  const [domain, setDomain] = useState('');
  const [category, setCategory] = useState('');
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [loading, setLoading] = useState(false);
  const [pageKeys, setPageKeys] = useState([null]);
  const [currentPage, setCurrentPage] = useState(0);
  const [hasNext, setHasNext] = useState(false);

  useEffect(() => {
    setBooks([]);
    setPageKeys([null]);
    setCurrentPage(0);
    setHasNext(false);
    fetchBooks(0);
  }, [domain, category, title, author]);

  const fetchBooks = async (page) => {
    setLoading(true);
    const params = new URLSearchParams();
    if (domain) params.append('domain', domain);
    if (category) params.append('category', category);
    if (title) params.append('title', title);
    if (author) params.append('author', author);
    if (pageKeys[page]) params.append('lastEvaluatedKey', pageKeys[page]);
    
    try {
      const response = await fetch(`${API_BASE}/books?${params}`);
      const data = await response.json();
      setBooks(data.items || []);
      setHasNext(!!data.lastEvaluatedKey);
      
      if (data.lastEvaluatedKey && !pageKeys[page + 1]) {
        setPageKeys(prev => [...prev, data.lastEvaluatedKey]);
      }
    } catch (error) {
      console.error('Error fetching books:', error);
    }
    setLoading(false);
  };

  const goToPage = (page) => {
    setCurrentPage(page);
    fetchBooks(page);
  };

  const fetchBookDetail = async (id) => {
    try {
      const response = await fetch(`${API_BASE}/books/${id}`);
      const data = await response.json();
      setSelectedBook(data);
    } catch (error) {
      console.error('Error fetching book detail:', error);
    }
  };

  return (
    <div className="app">
      <h1>Books Library</h1>
      
      <div className="filters">
        <input
          type="text"
          placeholder="Domain"
          value={domain}
          onChange={(e) => setDomain(e.target.value)}
        />
        <input
          type="text"
          placeholder="Category"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        />
        <input
          type="text"
          placeholder="Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <input
          type="text"
          placeholder="Author"
          value={author}
          onChange={(e) => setAuthor(e.target.value)}
        />
      </div>

      <div className="content">
        <div className="books-list">
          <h2>Books ({books.length})</h2>
          {loading ? <p>Loading...</p> : (
            <>
              <ul>
                {books.map((book) => (
                  <li key={book.id} onClick={() => fetchBookDetail(book.id)} style={{display: 'flex', alignItems: 'center', gap: '10px'}}>
                    {book.image_uri && (
                      <img src={book.image_uri} alt={book.title} style={{width: '40px', height: '60px', objectFit: 'cover'}} />
                    )}
                    <span>{book.title} ({book.publish_year})</span>
                  </li>
                ))}
              </ul>
              <div className="pagination">
                <button 
                  onClick={() => goToPage(currentPage - 1)} 
                  disabled={currentPage === 0 || loading}
                >
                  Previous
                </button>
                <span>Page {currentPage + 1}</span>
                <button 
                  onClick={() => goToPage(currentPage + 1)} 
                  disabled={!hasNext || loading}
                >
                  Next
                </button>
              </div>
            </>
          )}
        </div>

        <div className="book-detail">
          <h2>Details</h2>
          {selectedBook ? (
            <div>
              {selectedBook.image_uri && (
                <img src={selectedBook.image_uri} alt={selectedBook.title} style={{maxWidth: '200px', marginBottom: '10px'}} />
              )}
              <h3>{selectedBook.title}</h3>
              <p><strong>Author:</strong> {selectedBook.authors}</p>
              <p><strong>Domain:</strong> {selectedBook.domain}</p>
              <p><strong>Category:</strong> {selectedBook.category}</p>
              <p><strong>Published:</strong> {selectedBook.publish_year}</p>
              {selectedBook.amazon_uri && (
                <p><a href={selectedBook.amazon_uri} target="_blank" rel="noopener noreferrer">View on Amazon</a></p>
              )}
            </div>
          ) : (
            <p>Select a book to view details</p>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;
