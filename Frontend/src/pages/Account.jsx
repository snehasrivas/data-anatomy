import { useAuth } from '../context/AuthContext.jsx';

export default function Account() {
  const { user } = useAuth();

  const getInitials = (name) => {
    if (!name) return '?';
    return name
      .split(' ')
      .map(w => w[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '—';
    try {
      return new Date(dateStr).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      });
    } catch {
      return dateStr;
    }
  };

  return (
    <main className="account-page">
      <div className="account-container">
        <h1>Account</h1>

        <div className="profile-card">
          <div className="profile-header">
            <div className="profile-avatar-lg">{getInitials(user?.name)}</div>
            <div className="profile-header-info">
              <h2>{user?.name}</h2>
              <p>{user?.email}</p>
            </div>
          </div>

          <div className="profile-field">
            <span className="profile-field-label">Full Name</span>
            <span className="profile-field-value">{user?.name}</span>
          </div>

          <div className="profile-field">
            <span className="profile-field-label">Email</span>
            <span className="profile-field-value">{user?.email}</span>
          </div>

          <div className="profile-field">
            <span className="profile-field-label">Member Since</span>
            <span className="profile-field-value">{formatDate(user?.createdAt)}</span>
          </div>
        </div>
      </div>
    </main>
  );
}
