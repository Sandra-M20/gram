import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Navbar.css';

const Navbar = () => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  if (!user) return null;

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
          <span className="brand-icon">🏛️</span>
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
          <span className="user-name">{user.name}</span>
          <span className="user-role badge primary">{user.role}</span>
          <button onClick={handleLogout} className="btn btn-sm danger">
            Logout
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
