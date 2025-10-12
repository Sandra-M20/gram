import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../utils/api';
import { toast } from 'react-toastify';

const EmployerDashboard = () => {
  const [stats, setStats] = useState({
    totalJobs: 0,
    activeJobs: 0,
    totalApplications: 0
  });
  const [recentJobs, setRecentJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const { data } = await api.get('/jobs');
      // Support both array response and wrapped { success, data } shape
      const payload = Array.isArray(data?.data) ? data.data : data;
      const myJobs = Array.isArray(payload) ? payload : [];
      
      setStats({
        totalJobs: myJobs.length,
        // Normalize status casing (backend uses 'Active')
        activeJobs: myJobs.filter(j => String(j?.status || '').toLowerCase() === 'active').length,
        totalApplications: 0
      });

      setRecentJobs(myJobs.slice(0, 5));
    } catch (error) {
      console.error('Dashboard error:', error);
      toast.error('Failed to load dashboard data: ' + (error.response?.data?.message || error.message));
      setStats({ totalJobs: 0, activeJobs: 0, totalApplications: 0 });
      setRecentJobs([]);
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

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>💼 Employer Dashboard</h1>
        <p>Manage your job postings and applications</p>
      </div>

      <div className="grid grid-3 mb-4">
        <div className="card" style={{ borderLeft: '4px solid #0b5ed7' }}>
          <div className="flex-between">
            <div>
              <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
                Total Jobs Posted
              </div>
              <div style={{ fontSize: '2.5rem', fontWeight: '700', color: '#0b5ed7' }}>
                {stats.totalJobs}
              </div>
            </div>
            <div style={{ fontSize: '3rem', opacity: 0.3 }}>💼</div>
          </div>
        </div>

        <div className="card" style={{ borderLeft: '4px solid #198754' }}>
          <div className="flex-between">
            <div>
              <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
                Active Jobs
              </div>
              <div style={{ fontSize: '2.5rem', fontWeight: '700', color: '#198754' }}>
                {stats.activeJobs}
              </div>
            </div>
            <div style={{ fontSize: '3rem', opacity: 0.3 }}>✅</div>
          </div>
        </div>

        <div className="card" style={{ borderLeft: '4px solid #fd7e14' }}>
          <div className="flex-between">
            <div>
              <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
                Total Applications
              </div>
              <div style={{ fontSize: '2.5rem', fontWeight: '700', color: '#fd7e14' }}>
                {stats.totalApplications}
              </div>
            </div>
            <div style={{ fontSize: '3rem', opacity: 0.3 }}>📝</div>
          </div>
        </div>
      </div>

      <div className="card mb-4">
        <div className="flex-between mb-3">
          <h3 className="card-header" style={{ marginBottom: 0 }}>Recent Job Postings</h3>
          <Link to="/employer/jobs" className="btn primary">
            Manage All Jobs
          </Link>
        </div>

        {recentJobs.length === 0 ? (
          <div className="text-center" style={{ padding: '3rem', color: 'var(--text-muted)' }}>
            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>💼</div>
            <p>No jobs posted yet</p>
            <Link to="/employer/jobs" className="btn primary mt-2">
              Post Your First Job
            </Link>
          </div>
        ) : (
          <div className="grid">
            {recentJobs.map((job) => (
              <div key={job._id} className="card" style={{ background: 'var(--bg-light)' }}>
                <div className="flex-between mb-2">
                  <h3 style={{ color: 'var(--primary-blue)', margin: 0 }}>{job.title}</h3>
                  <span className="badge success">Active</span>
                </div>
                <p style={{ color: 'var(--text-muted)', marginBottom: '1rem' }}>
                  {job.description.substring(0, 100)}...
                </p>
                <div className="flex-between">
                  <div>
                    <span className="badge primary">{job.category}</span>
                    {job.ward && <span className="badge secondary ml-1">📍 {job.ward}</span>}
                  </div>
                  <div style={{ fontWeight: '600', color: 'var(--success)' }}>
                    ₹{job.pay?.toLocaleString()}/mo
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="card">
        <h3 className="card-header">Quick Actions</h3>
        <div className="grid grid-3">
          <Link to="/employer/jobs" className="btn primary">
            📋 Manage Jobs
          </Link>
          <Link to="/employer/applications" className="btn success">
            📨 View Applications
          </Link>
          <button className="btn secondary">
            📊 View Analytics
          </button>
        </div>
      </div>
    </div>
  );
};

export default EmployerDashboard;
