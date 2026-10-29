import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function Home() {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const handleGetStarted = () => {
    if (isAuthenticated) {
      navigate('/chat');
    } else {
      navigate('/login');
    }
  };

  return (
    <main className="hero">
      <div className="hero-content">
        <div className="hero-badge">
          <span className="hero-badge-dot" aria-hidden="true"></span>
          AI-Powered Analytics
        </div>

        <h1>Chat with Agent</h1>

        <p className="hero-subtitle">
          Your intelligent data companion. Ask questions, get insights, and make better decisions — powered by AI.
        </p>

        <div className="hero-cta">
          <button
            className="btn btn-primary"
            onClick={handleGetStarted}
            id="get-started-btn"
          >
            Get Started
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
              <path d="M7 4L12 9L7 14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>
        </div>
      </div>
    </main>
  );
}
