import { useState, useEffect } from 'react';
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import api from '../utils/api';
import { toast } from 'react-toastify';

const AdminDashboard = () => {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSummary();
  }, []);

  const fetchSummary = async () => {
    try {
      const { data } = await api.get('/admin/summary');
      setSummary(data);
    } catch (error) {
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="page-container">
        <div className="spinner"></div>
      </div>
    );
  }

  const statsCards = [
    { title: 'Total Users', value: summary?.users || 0, icon: '👥', color: '#0b5ed7' },
    { title: 'Jobs Posted', value: summary?.jobs || 0, icon: '💼', color: '#198754' },
    { title: 'Complaints', value: summary?.complaints || 0, icon: '📝', color: '#dc3545' },
    { title: 'Building Permits', value: summary?.permits || 0, icon: '🏗️', color: '#fd7e14' },
    { title: 'Waste Pickups', value: summary?.pickups || 0, icon: '♻️', color: '#20c997' },
    { title: 'Waste Bins', value: summary?.bins || 0, icon: '🗑️', color: '#6f42c1' }
  ];

  const chartData = [
    { name: 'Users', value: summary?.users || 0 },
    { name: 'Jobs', value: summary?.jobs || 0 },
    { name: 'Complaints', value: summary?.complaints || 0 },
    { name: 'Permits', value: summary?.permits || 0 }
  ];

  const COLORS = ['#0b5ed7', '#198754', '#dc3545', '#fd7e14'];

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>👨‍💼 Admin Dashboard</h1>
        <p>System overview and analytics</p>
      </div>

      <div className="grid grid-3 mb-4">
        {statsCards.map((stat, idx) => (
          <div key={idx} className="card" style={{ borderLeft: `4px solid ${stat.color}` }}>
            <div className="flex-between">
              <div>
                <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
                  {stat.title}
                </div>
                <div style={{ fontSize: '2rem', fontWeight: '700', color: stat.color }}>
                  {stat.value}
                </div>
              </div>
              <div style={{ fontSize: '3rem', opacity: 0.3 }}>
                {stat.icon}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-2 mb-4">
        <div className="card">
          <h3 className="card-header">System Statistics</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="value" fill="#0b5ed7" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <h3 className="card-header">Distribution</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={chartData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="card">
        <h3 className="card-header">Quick Actions</h3>
        <div className="grid grid-3">
          <button className="btn primary">
            📊 View Detailed Reports
          </button>
          <button className="btn success">
            ✉️ Send Notifications
          </button>
          <button className="btn secondary">
            ⚙️ System Settings
          </button>
        </div>
      </div>

      <div className="card mt-3">
        <h3 className="card-header">Recent Activity</h3>
        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th>Activity</th>
                <th>Type</th>
                <th>Status</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>New user registration</td>
                <td><span className="badge primary">User</span></td>
                <td><span className="badge success">Completed</span></td>
                <td>{new Date().toLocaleDateString()}</td>
              </tr>
              <tr>
                <td>Job posting created</td>
                <td><span className="badge success">Job</span></td>
                <td><span className="badge success">Active</span></td>
                <td>{new Date().toLocaleDateString()}</td>
              </tr>
              <tr>
                <td>Complaint filed</td>
                <td><span className="badge danger">Complaint</span></td>
                <td><span className="badge warning">Pending</span></td>
                <td>{new Date().toLocaleDateString()}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
