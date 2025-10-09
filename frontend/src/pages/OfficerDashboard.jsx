import { useState, useEffect } from 'react';
import api from '../utils/api';
import { toast } from 'react-toastify';

const OfficerDashboard = () => {
  const [stats, setStats] = useState({
    openComplaints: 0,
    pendingPermits: 0,
    scheduledPickups: 0
  });
  const [recentComplaints, setRecentComplaints] = useState([]);
  const [recentPermits, setRecentPermits] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [complaintsRes, permitsRes] = await Promise.all([
        api.get('/complaints').catch(() => ({ data: [] })),
        api.get('/building-permits').catch(() => ({ data: [] }))
      ]);

      const complaints = Array.isArray(complaintsRes.data) ? complaintsRes.data : [];
      const permits = Array.isArray(permitsRes.data) ? permitsRes.data : [];

      setStats({
        openComplaints: complaints.filter(c => c.status === 'open' || c.status === 'pending').length,
        pendingPermits: permits.filter(p => p.status === 'submitted' || p.status === 'under_review').length,
        scheduledPickups: 12 // Mock data
      });

      setRecentComplaints(complaints.slice(0, 5));
      setRecentPermits(permits.slice(0, 5));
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

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>👮 Officer Dashboard</h1>
        <p>Manage complaints, permits, and waste collection</p>
      </div>

      <div className="grid grid-3 mb-4">
        <div className="card" style={{ borderLeft: '4px solid #dc3545' }}>
          <div className="flex-between">
            <div>
              <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
                Open Complaints
              </div>
              <div style={{ fontSize: '2.5rem', fontWeight: '700', color: '#dc3545' }}>
                {stats.openComplaints}
              </div>
            </div>
            <div style={{ fontSize: '3rem', opacity: 0.3 }}>📝</div>
          </div>
        </div>

        <div className="card" style={{ borderLeft: '4px solid #fd7e14' }}>
          <div className="flex-between">
            <div>
              <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
                Pending Permits
              </div>
              <div style={{ fontSize: '2.5rem', fontWeight: '700', color: '#fd7e14' }}>
                {stats.pendingPermits}
              </div>
            </div>
            <div style={{ fontSize: '3rem', opacity: 0.3 }}>🏗️</div>
          </div>
        </div>

        <div className="card" style={{ borderLeft: '4px solid #20c997' }}>
          <div className="flex-between">
            <div>
              <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
                Scheduled Pickups
              </div>
              <div style={{ fontSize: '2.5rem', fontWeight: '700', color: '#20c997' }}>
                {stats.scheduledPickups}
              </div>
            </div>
            <div style={{ fontSize: '3rem', opacity: 0.3 }}>♻️</div>
          </div>
        </div>
      </div>

      <div className="grid grid-2 mb-4">
        <div className="card">
          <h3 className="card-header">Recent Complaints</h3>
          {recentComplaints.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '2rem' }}>
              No complaints to display
            </p>
          ) : (
            <div>
              {recentComplaints.map((complaint) => (
                <div key={complaint._id} style={{ 
                  padding: '1rem', 
                  borderBottom: '1px solid var(--border-color)',
                  transition: 'background 0.2s'
                }}
                onMouseEnter={(e) => e.currentTarget.style.background = 'var(--bg-light)'}
                onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                >
                  <div className="flex-between mb-1">
                    <strong style={{ color: 'var(--primary-blue)' }}>{complaint.title}</strong>
                    <span className={`badge ${
                      complaint.status === 'open' ? 'danger' :
                      complaint.status === 'in_progress' ? 'warning' :
                      complaint.status === 'resolved' ? 'success' : 'secondary'
                    }`}>
                      {complaint.status.replace('_', ' ')}
                    </span>
                  </div>
                  <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                    {complaint.category} • {complaint.ward || 'No ward'}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card">
          <h3 className="card-header">Recent Permit Applications</h3>
          {recentPermits.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '2rem' }}>
              No permits to display
            </p>
          ) : (
            <div>
              {recentPermits.map((permit) => (
                <div key={permit._id} style={{ 
                  padding: '1rem', 
                  borderBottom: '1px solid var(--border-color)',
                  transition: 'background 0.2s'
                }}
                onMouseEnter={(e) => e.currentTarget.style.background = 'var(--bg-light)'}
                onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                >
                  <div className="flex-between mb-1">
                    <strong style={{ color: 'var(--primary-blue)' }}>
                      {permit.address.substring(0, 40)}...
                    </strong>
                    <span className={`badge ${
                      permit.status === 'submitted' ? 'primary' :
                      permit.status === 'under_review' ? 'warning' :
                      permit.status === 'approved' ? 'success' : 'danger'
                    }`}>
                      {permit.status.replace('_', ' ')}
                    </span>
                  </div>
                  <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                    {permit.ward || 'No ward'} • {new Date(permit.createdAt).toLocaleDateString()}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="card">
        <h3 className="card-header">Quick Actions</h3>
        <div className="grid grid-3">
          <button className="btn danger">
            📝 View All Complaints
          </button>
          <button className="btn warning">
            🏗️ Review Permits
          </button>
          <button className="btn success">
            ♻️ Manage Waste Collection
          </button>
        </div>
      </div>
    </div>
  );
};

export default OfficerDashboard;
