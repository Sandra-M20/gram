import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';
import './Auth.css';

const Login = () => {
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!phone || !password) {
      toast.error('Please enter phone number and password');
      return;
    }

    setLoading(true);

    try {
      console.log('Form submitted with phone:', phone);
      const user = await login(phone, password);
      console.log('User logged in:', user);
      
      if (!user || !user.name || !user.role) {
        throw new Error('Invalid user data received from server');
      }
      
      toast.success(`Welcome back, ${user.name}!`);

      // Role-based redirect
      const redirectMap = {
        admin: '/admin',
        officer: '/officer',
        citizen: '/home',
        employer: '/employer'
      };
      navigate(redirectMap[user.role] || '/home');
    } catch (error) {
      console.error('Login failed:', error);
      const errorMessage = error.response?.data?.message || error.message || 'Login failed';
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="auth-header">
          <div className="auth-logo">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="80" height="80">
              <defs>
                <linearGradient id="grad1" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" style={{stopColor:'#667eea', stopOpacity:1}} />
                  <stop offset="100%" style={{stopColor:'#764ba2', stopOpacity:1}} />
                </linearGradient>
              </defs>
              <rect x="8" y="20" width="48" height="36" fill="url(#grad1)" rx="2"/>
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
          </div>
          <h1>GramConnect</h1>
          <p>Kerala Panchayat Citizen Portal</p>
        </div>

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label className="form-label">Phone Number</label>
            <input
              type="text"
              className="form-input"
              placeholder="Enter your phone number"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <input
              type="password"
              className="form-input"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button type="submit" className="btn primary w-full btn-lg" disabled={loading}>
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>

        <div className="auth-footer">
          <p>
            Don't have an account? <Link to="/register">Register here</Link>
          </p>
        </div>

        <div className="demo-credentials">
          <h4>Demo Credentials:</h4>
          <div className="demo-grid">
            <div>
              <strong>Admin:</strong> 9000000001 / Admin@123
            </div>
            <div>
              <strong>Officer:</strong> 9000000002 / Officer@123
            </div>
            <div>
              <strong>Citizen:</strong> 9000000003 / Citizen@123
            </div>
            <div>
              <strong>Employer:</strong> 9000000004 / Employer@123
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
