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
    setLoading(true);

    try {
      const user = await login(phone, password);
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
      toast.error(error.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="auth-header">
          <h1>🏛️ GramConnect</h1>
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
