import { useState, useEffect } from 'react';
import { LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import api from '../utils/api';
import { toast } from 'react-toastify';

const AdminAnalytics = () => {
  const [loading, setLoading] = useState(false);

  // Simulated analytics data
  const userGrowthData = [
    { month: 'Jan', users: 120, jobs: 15, complaints: 8 },
    { month: 'Feb', users: 180, jobs: 22, complaints: 12 },
    { month: 'Mar', users: 250, jobs: 35, complaints: 18 },
    { month: 'Apr', users: 320, jobs: 48, complaints: 25 },
    { month: 'May', users: 410, jobs: 62, complaints: 30 },
    { month: 'Jun', users: 520, jobs: 78, complaints: 35 }
  ];

  const complaintCategoryData = [
    { category: 'Road', count: 45 },
    { category: 'Waste', count: 32 },
    { category: 'Water', count: 28 },
    { category: 'Electricity', count: 18 },
    { category: 'Other', count: 12 }
  ];

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>📊 Analytics & Reports</h1>
        <p>Detailed insights and trends</p>
      </div>

      <div className="grid grid-3 mb-4">
        <div className="card" style={{ borderLeft: '4px solid #198754' }}>
          <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
            Avg. Response Time
          </div>
          <div style={{ fontSize: '2rem', fontWeight: '700', color: '#198754' }}>
            2.4 hrs
          </div>
          <div style={{ fontSize: '0.85rem', color: '#198754', marginTop: '0.5rem' }}>
            ↓ 15% from last month
          </div>
        </div>

        <div className="card" style={{ borderLeft: '4px solid #0b5ed7' }}>
          <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
            Resolution Rate
          </div>
          <div style={{ fontSize: '2rem', fontWeight: '700', color: '#0b5ed7' }}>
            87%
          </div>
          <div style={{ fontSize: '0.85rem', color: '#198754', marginTop: '0.5rem' }}>
            ↑ 8% from last month
          </div>
        </div>

        <div className="card" style={{ borderLeft: '4px solid #fd7e14' }}>
          <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
            User Satisfaction
          </div>
          <div style={{ fontSize: '2rem', fontWeight: '700', color: '#fd7e14' }}>
            4.6/5
          </div>
          <div style={{ fontSize: '0.85rem', color: '#198754', marginTop: '0.5rem' }}>
            ↑ 0.3 from last month
          </div>
        </div>
      </div>

      <div className="card mb-4">
        <h3 className="card-header">User & Activity Growth</h3>
        <ResponsiveContainer width="100%" height={350}>
          <AreaChart data={userGrowthData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="month" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Area type="monotone" dataKey="users" stackId="1" stroke="#0b5ed7" fill="#0b5ed7" />
            <Area type="monotone" dataKey="jobs" stackId="2" stroke="#198754" fill="#198754" />
            <Area type="monotone" dataKey="complaints" stackId="3" stroke="#dc3545" fill="#dc3545" />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="grid grid-2 mb-4">
        <div className="card">
          <h3 className="card-header">Complaints by Category</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={complaintCategoryData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="category" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="count" stroke="#dc3545" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <h3 className="card-header">Top Categories</h3>
          <div style={{ padding: '1rem 0' }}>
            {complaintCategoryData.map((item, idx) => (
              <div key={idx} style={{ marginBottom: '1rem' }}>
                <div className="flex-between mb-1">
                  <strong>{item.category}</strong>
                  <span>{item.count}</span>
                </div>
                <div style={{ 
                  height: '8px', 
                  background: 'var(--bg-light)', 
                  borderRadius: '4px',
                  overflow: 'hidden'
                }}>
                  <div style={{ 
                    width: `${(item.count / 45) * 100}%`, 
                    height: '100%', 
                    background: 'var(--primary-blue)',
                    transition: 'width 0.3s ease'
                  }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="card">
        <h3 className="card-header">Performance Metrics</h3>
        <div className="grid grid-4">
          <div className="text-center p-2">
            <div style={{ fontSize: '2.5rem', color: '#0b5ed7' }}>520</div>
            <div style={{ color: 'var(--text-muted)' }}>Total Users</div>
          </div>
          <div className="text-center p-2">
            <div style={{ fontSize: '2.5rem', color: '#198754' }}>78</div>
            <div style={{ color: 'var(--text-muted)' }}>Active Jobs</div>
          </div>
          <div className="text-center p-2">
            <div style={{ fontSize: '2.5rem', color: '#dc3545' }}>35</div>
            <div style={{ color: 'var(--text-muted)' }}>Open Complaints</div>
          </div>
          <div className="text-center p-2">
            <div style={{ fontSize: '2.5rem', color: '#fd7e14' }}>92%</div>
            <div style={{ color: 'var(--text-muted)' }}>System Uptime</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminAnalytics;
