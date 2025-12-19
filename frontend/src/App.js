// frontend/src/App.js

import React, { useState } from 'react';
import axios from 'axios';
import './App.css'; // This is your React CSS file

function App() {
  // --- State Variables ---
  // 1. 'file' holds the file the user selects
  const [file, setFile] = useState(null);
  
  // 2. 'summary' will hold the text we get back from the API
  const [summary, setSummary] = useState('');
  
  // 3. 'loading' will show a "Waiting..." message
  const [loading, setLoading] = useState(false);
  // -------------------------

  // --- Event Handlers ---
  // 1. This runs when a user selects a file
  const handleFileChange = (event) => {
    setFile(event.target.files[0]);
  };

  const handleUpload = async () => {
    if (!file) {
      alert("Please select a file first!");
      return;
    }

    setLoading(true);
    setSummary('');

    const formData = new FormData();
    formData.append('file', file);

    try {
      // This sends the file to your backend server
      const response = await axios.post(
        'http://localhost:5000/summarize',
        formData
      );

      // This sets the summary from the backend's response
      setSummary(response.data.summary);

    } catch (error) {
      console.error('Error uploading file:', error);
      alert('Error uploading file. Ensure backend is running & PDF is valid.');
    }

    setLoading(false);
  };

  return (
    <div className="App">
      <header className="App-header">
        <h1>AI PDF Summarizer 📝</h1>
        <p>Upload a PDF and get a quick summary.</p>
        
        <div className="uploader-container">
          <input type="file" accept=".pdf" onChange={handleFileChange} />
          <button onClick={handleUpload} disabled={loading}>
            {loading ? 'Summarizing...' : 'Summarize'}
          </button>
        </div>

        {/* --- Display Area --- */}
        {/* We only show this 'results' box if a summary exists */}
        {summary && (
          <div className="results-container">
            <h2>Summary</h2>
            {/* We use <pre> to preserve line breaks from the AI */}
            <pre className="summary-text">{summary}</pre>
          </div>
        )}
        {/* -------------------- */}
        
      </header>
    </div>
  );
}

export default App;