import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const path = location.pathname;

  const links = [
    { to: '/', icon: '🏠', label: 'Home' },
    { to: '/explore', icon: '🔍', label: 'Explore' },
    { to: '/dashboard', icon: '👤', label: 'Profile' },
  ];

  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <>
      <nav className="sidebar">
        <div className="sidebar-logo">
          <div className="sidebar-logo-icon">⚡</div>
          <span className="sidebar-logo-text">Social Network</span>
        </div>
        <div className="nav-links">
          {links.map(l => (
            <Link
              key={l.to}
              to={l.to}
              className={`nav-link ${path === l.to ? 'active' : ''}`}
            >
              <span className="nav-link-icon">{l.icon}</span>
              {l.label}
            </Link>
          ))}
          <button className="nav-link nav-link-logout" onClick={handleLogout}>
            <span className="nav-link-icon">🚪</span>
            Log Out
          </button>
        </div>
      </nav>

      <nav className="mobile-nav">
        {links.map(l => (
          <Link
            key={l.to}
            to={l.to}
            className={`mobile-nav-link ${path === l.to ? 'active' : ''}`}
          >
            <span className="mobile-nav-link-icon">{l.icon}</span>
            {l.label}
          </Link>
        ))}
      </nav>
    </>
  );
}
