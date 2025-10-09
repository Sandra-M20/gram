import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';
import './Auth.css';

const Register = () => {
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    password: '',
    confirmPassword: '',
    role: 'citizen'
  });
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    console.log('=== REGISTRATION DEBUG START ===');
    console.log('Form Data:', formData);
    console.log('Phone:', formData.phone, 'Type:', typeof formData.phone);
    console.log('================================');

    if (formData.password !== formData.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }

    if (formData.password.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }

    setLoading(true);

    try {
      const { confirmPassword, ...registerData } = formData;
      console.log('Sending to API:', registerData);
      const user = await register(registerData);
      toast.success(`Welcome, ${user.name}!`);

      const redirectMap = {
        admin: '/admin',
        officer: '/officer',
        citizen: '/home',
        employer: '/employer'
      };
      navigate(redirectMap[user.role] || '/home');
    } catch (error) {
      console.error('Registration error caught:', error);
      console.error('Error response:', error.response?.data);
      console.error('Error message:', error.message);
      toast.error(error.response?.data?.message || 'Registration failed');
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
          <p>Create Your Account</p>
        </div>

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label className="form-label">Full Name</label>
            <input
              type="text"
              name="name"
              className="form-input"
              placeholder="Enter your full name"
              value={formData.name}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Phone Number</label>
            <input
              type="text"
              name="phone"
              className="form-input"
              placeholder="Enter your phone number"
              value={formData.phone}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Role</label>
            <select
              name="role"
              className="form-select"
              value={formData.role}
              onChange={handleChange}
            >
              <option value="citizen">Citizen</option>
              <option value="employer">Employer</option>
              <option value="officer">Officer</option>
              <option value="admin">Admin</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <input
              type="password"
              name="password"
              className="form-input"
              placeholder="Create a password"
              value={formData.password}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Confirm Password</label>
            <input
              type="password"
              name="confirmPassword"
              className="form-input"
              placeholder="Confirm your password"
              value={formData.confirmPassword}
              onChange={handleChange}
              required
            />
          </div>

          <button type="submit" className="btn primary w-full btn-lg" disabled={loading}>
            {loading ? 'Creating Account...' : 'Register'}
          </button>
        </form>

        <div className="auth-footer">
          <p>
            Already have an account? <Link to="/login">Login here</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;
