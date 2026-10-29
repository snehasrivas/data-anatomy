import React, { useState, useRef } from 'react';
import axios from 'axios';

export default function Chat() {
  const [selectedFile, setSelectedFile] = useState(null);
  const [inputQuery, setInputQuery] = useState('');
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef(null);

  const handleFileSelect = (file) => {
    if (file) setSelectedFile(file);
  };

  const handleSendMessage = async (e) => {
    if (e) e.preventDefault();
    if (!inputQuery.trim() || loading) return;

    const query = inputQuery;
    setInputQuery('');
    setMessages((prev) => [...prev, { sender: 'user', text: query }]);
    setLoading(true);

    const formData = new FormData();
    formData.append('user_query', query);
    
    if (selectedFile) {
      formData.append('file', selectedFile);
    }

    try {
      const res = await axios.post('http://127.0.0.1:8000/api/chat', formData, {
        headers: { 
          'Content-Type': 'multipart/form-data' 
        },
      });

      // Response Text + Download Filename Handle
      setMessages((prev) => [
        ...prev, 
        { 
          sender: 'agent', 
          text: res.data.response,
          downloadFile: res.data.download_filename || null
        }
      ]);
    } catch (err) {
      console.error("Chat Error:", err);
      setMessages((prev) => [
        ...prev,
        { sender: 'agent', text: '❌ Error: ' + (err.response?.data?.detail || err.message) }
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="chat-page">
      <div className="chat-container">
        <div className="chat-icon" aria-hidden="true">💬</div>
        <h1>Agent Chat</h1>
        <p>Drop your raw database and ask anything.</p>

        {/* Selected File Badge */}
        {selectedFile && (
          <div style={{
            background: '#ecfdf5',
            border: '1px solid #10b981',
            borderRadius: '8px',
            padding: '8px 14px',
            marginBottom: '12px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            fontSize: '13px',
            color: '#047857'
          }}>
            <span>📎 Attached Database: <strong>{selectedFile.name}</strong></span>
            <button 
              type="button"
              onClick={() => setSelectedFile(null)}
              style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#ef4444', fontWeight: 'bold' }}
            >
              ✕
            </button>
          </div>
        )}

        {/* Chat Messages Window */}
        <div className="chat-messages" style={{ width: '100%', maxHeight: '400px', overflowY: 'auto', marginBottom: '20px' }}>
          {messages.map((msg, index) => (
            <div key={index} style={{ textAlign: msg.sender === 'user' ? 'right' : 'left', margin: '12px 0' }}>
              <div style={{
                display: 'inline-block',
                padding: '12px 16px',
                borderRadius: '16px',
                background: msg.sender === 'user' ? '#7c3aed' : '#f3f4f6',
                color: msg.sender === 'user' ? '#fff' : '#000',
                maxWidth: '85%',
                whiteSpace: 'pre-wrap',
                textAlign: 'left'
              }}>
                <div>{msg.text}</div>

                {/* Download Button Component */}
                {msg.downloadFile && (
                  <div style={{ marginTop: '12px', paddingTop: '10px', borderTop: '1px solid #d1d5db' }}>
                    <a
                      href={`http://127.0.0.1:8000/api/download/${msg.downloadFile}`}
                      download
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        padding: '8px 14px',
                        background: '#10b981',
                        color: '#ffffff',
                        borderRadius: '8px',
                        textDecoration: 'none',
                        fontWeight: 'bold',
                        fontSize: '13px'
                      }}
                    >
                      📥 Download Cleaned Dataset (.csv)
                    </a>
                  </div>
                )}
              </div>
            </div>
          ))}
          {loading && <p style={{ color: '#6b7280', fontSize: '14px' }}>Agent processing...</p>}
        </div>

        {/* Input Form */}
        <form onSubmit={handleSendMessage} className="chat-input-area" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          
          <input 
            type="file" 
            ref={fileInputRef} 
            style={{ display: 'none' }} 
            accept=".csv,.json,.xlsx,.xls,.parquet"
            onChange={(e) => handleFileSelect(e.target.files[0])}
          />
          
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            title="Attach Uncleaned Database"
            style={{
              background: '#f3f4f6',
              border: '1px solid #d1d5db',
              borderRadius: '50%',
              width: '40px',
              height: '40px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            📎
          </button>

          <input
            className="chat-input"
            type="text"
            placeholder="Ask your agent a question..."
            value={inputQuery}
            onChange={(e) => setInputQuery(e.target.value)}
            disabled={loading}
          />

          <button
            type="submit"
            className="chat-send-btn"
            disabled={loading || !inputQuery.trim()}
          >
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
              <path d="M3 9H15M15 9L10 4M15 9L10 14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>
        </form>
      </div>
    </main>
  );
}