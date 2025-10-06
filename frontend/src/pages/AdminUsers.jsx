import { useState, useEffect } from 'react';
import api from '../utils/api';
import { toast } from 'react-toastify';

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterRole, setFilterRole] = useState('');

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const { data } = await api.get('/admin/users');
      setUsers(data);
    } catch (error) {
      toast.error('Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  const filteredUsers = filterRole
    ? users.filter(u => u.role === filterRole)
    : users;

  const roleStats = {
    admin: users.filter(u => u.role === 'admin').length,
    officer: users.filter(u => u.role === 'officer').length,
    citizen: users.filter(u => u.role === 'citizen').length,
    employer: users.filter(u => u.role === 'employer').length
  };

  if (loading) {
    return (
      <div className="page-container">
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>👥 User Management</h1>
        <p>View and manage all registered users</p>
      </div>

      <div className="grid grid-4 mb-3">
        <div className="card" style={{ borderLeft: '4px solid #0b5ed7' }}>
          <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>Admins</div>
          <div style={{ fontSize: '2rem', fontWeight: '700', color: '#0b5ed7' }}>
            {roleStats.admin}
          </div>
        </div>
        <div className="card" style={{ borderLeft: '4px solid #198754' }}>
          <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>Officers</div>
          <div style={{ fontSize: '2rem', fontWeight: '700', color: '#198754' }}>
            {roleStats.officer}
          </div>
        </div>
        <div className="card" style={{ borderLeft: '4px solid #fd7e14' }}>
          <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>Citizens</div>
          <div style={{ fontSize: '2rem', fontWeight: '700', color: '#fd7e14' }}>
            {roleStats.citizen}
          </div>
        </div>
        <div className="card" style={{ borderLeft: '4px solid #6f42c1' }}>
          <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>Employers</div>
          <div style={{ fontSize: '2rem', fontWeight: '700', color: '#6f42c1' }}>
            {roleStats.employer}
          </div>
        </div>
      </div>

      <div className="card mb-3">
        <div className="flex-between">
          <h3>All Users ({filteredUsers.length})</h3>
          <select
            className="form-select"
            value={filterRole}
            onChange={(e) => setFilterRole(e.target.value)}
            style={{ width: 'auto' }}
          >
            <option value="">All Roles</option>
            <option value="admin">Admin</option>
            <option value="officer">Officer</option>
            <option value="citizen">Citizen</option>
            <option value="employer">Employer</option>
          </select>
        </div>
      </div>

      <div className="table-container">
        <table className="table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Phone</th>
              <th>Role</th>
              <th>Registered</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredUsers.map((user) => (
              <tr key={user._id}>
                <td>
                  <strong>{user.name}</strong>
                </td>
                <td>{user.phone}</td>
                <td>
                  <span className={`badge ${
                    user.role === 'admin' ? 'primary' :
                    user.role === 'officer' ? 'success' :
                    user.role === 'employer' ? 'warning' : 'secondary'
                  }`}>
                    {user.role}
                  </span>
                </td>
                <td>{new Date(user.createdAt).toLocaleDateString()}</td>
                <td>
                  <button className="btn btn-sm outline">View Details</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminUsers;
