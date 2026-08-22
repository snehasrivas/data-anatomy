export default function Chat() {
  return (
    <main className="chat-page">
      <div className="chat-container">
        <div className="chat-icon" aria-hidden="true">💬</div>
        <h1>Agent Chat</h1>
        <p>Ask anything about your data. Your AI agent is ready to help.</p>

        <div className="chat-input-area">
          <input
            className="chat-input"
            type="text"
            placeholder="Ask your agent a question..."
            id="chat-input"
            aria-label="Chat message input"
          />
          <button
            className="chat-send-btn"
            aria-label="Send message"
            id="chat-send"
          >
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
              <path d="M3 9H15M15 9L10 4M15 9L10 14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>
        </div>
      </div>
    </main>
  );
}
