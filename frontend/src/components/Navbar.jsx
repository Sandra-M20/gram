import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Navbar.css';

const Navbar = () => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  if (!user || !user.name || !user.role) return null;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getNavLinks = () => {
    switch (user.role) {
      case 'admin':
        return [
          { path: '/admin', label: 'Dashboard' },
          { path: '/admin/users', label: 'Users' },
          { path: '/admin/analytics', label: 'Analytics' }
        ];
      case 'officer':
        return [
          { path: '/officer', label: 'Dashboard' },
          { path: '/officer/complaints', label: 'Complaints' },
          { path: '/officer/permits', label: 'Building Permits' },
          { path: '/officer/waste', label: 'Waste Management' }
        ];
      case 'citizen':
        return [
          { path: '/home', label: 'Home' },
          { path: '/jobs', label: 'Job Portal' },
          { path: '/complaints', label: 'Complaints' },
          { path: '/building-permit', label: 'Building Permit' },
          { path: '/waste', label: 'Waste Management' },
          { path: '/weather', label: 'Weather Alerts' }
        ];
      case 'employer':
        return [
          { path: '/employer', label: 'Dashboard' },
          { path: '/employer/jobs', label: 'My Jobs' },
          { path: '/employer/applications', label: 'Applications' }
        ];
      default:
        return [];
    }
  };

  const navLinks = getNavLinks();

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-brand">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="40" height="40" className="brand-logo">
            <defs>
              <linearGradient id="navGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" style={{stopColor:'#0b5ed7', stopOpacity:1}} />
                <stop offset="100%" style={{stopColor:'#084298', stopOpacity:1}} />
              </linearGradient>
            </defs>
            <rect x="8" y="20" width="48" height="36" fill="url(#navGrad)" rx="2"/>
            <rect x="12" y="24" width="8" height="8" fill="white" opacity="0.9"/>
            <rect x="12" y="34" width="8" height="8" fill="white" opacity="0.9"/>
            <rect x="12" y="44" width="8" height="8" fill="white" opacity="0.9"/>
            <rect x="28" y="24" width="8" height="8" fill="white" opacity="0.9"/>
            <rect x="28" y="34" width="8" height="8" fill="white" opacity="0.9"/>
            <rect x="28" y="44" width="8" height="8" fill="white" opacity="0.9"/>
            <rect x="44" y="24" width="8" height="8" fill="white" opacity="0.9"/>
            <rect x="44" y="34" width="8" height="8" fill="white" opacity="0.9"/>
            <rect x="44" y="44" width="8" height="8" fill="white" opacity="0.9"/>
            <polygon points="32,8 8,20 56,20" fill="#0b5ed7"/>
            <rect x="28" y="46" width="8" height="10" fill="#084298"/>
          </svg>
          <span className="brand-text">GramConnect</span>
        </Link>

        <div className="navbar-links">
          {navLinks.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              className={`nav-link ${location.pathname === link.path ? 'active' : ''}`}
            >
              {link.label}
            </Link>
          ))}
        </div>

        <div className="navbar-user">
          <span className="user-name">{user.name || 'User'}</span>
          <span className="user-role">{user.role || 'Unknown'}</span>
          <button onClick={handleLogout} className="btn btn-sm">
            <span style={{ position: 'relative', zIndex: 1 }}>
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '6px', verticalAlign: 'middle' }}>
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
                <polyline points="16 17 21 12 16 7"></polyline>
                <line x1="21" y1="12" x2="9" y2="12"></line>
              </svg>
              Logout
            </span>
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
