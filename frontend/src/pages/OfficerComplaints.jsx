import { useState, useEffect } from 'react';
import api from '../utils/api';
import { toast } from 'react-toastify';

const OfficerComplaints = () => {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('');

  useEffect(() => {
    fetchComplaints();
  }, []);

  const fetchComplaints = async () => {
    try {
      const { data } = await api.get('/complaints');
      setComplaints(data);
    } catch (error) {
      toast.error('Failed to load complaints');
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (id, status) => {
    try {
      await api.put(`/complaints/${id}/status`, { status });
      toast.success('Complaint status updated');
      fetchComplaints();
    } catch (error) {
      toast.error('Failed to update status');
    }
  };

  const filteredComplaints = filterStatus
    ? complaints.filter(c => c.status === filterStatus)
    : complaints;

  const statusCounts = {
    open: complaints.filter(c => c.status === 'open').length,
    in_progress: complaints.filter(c => c.status === 'in_progress').length,
    resolved: complaints.filter(c => c.status === 'resolved').length,
    rejected: complaints.filter(c => c.status === 'rejected').length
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
        <h1>📝 Complaint Management</h1>
        <p>Review and manage citizen complaints</p>
      </div>

      <div className="grid grid-4 mb-3">
        <div className="card" style={{ borderLeft: '4px solid #dc3545' }}>
          <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>Open</div>
          <div style={{ fontSize: '2rem', fontWeight: '700', color: '#dc3545' }}>
            {statusCounts.open}
          </div>
        </div>
        <div className="card" style={{ borderLeft: '4px solid #ffc107' }}>
          <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>In Progress</div>
          <div style={{ fontSize: '2rem', fontWeight: '700', color: '#ffc107' }}>
            {statusCounts.in_progress}
          </div>
        </div>
        <div className="card" style={{ borderLeft: '4px solid #198754' }}>
          <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>Resolved</div>
          <div style={{ fontSize: '2rem', fontWeight: '700', color: '#198754' }}>
            {statusCounts.resolved}
          </div>
        </div>
        <div className="card" style={{ borderLeft: '4px solid #6c757d' }}>
          <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>Rejected</div>
          <div style={{ fontSize: '2rem', fontWeight: '700', color: '#6c757d' }}>
            {statusCounts.rejected}
          </div>
        </div>
      </div>

      <div className="card mb-3">
        <div className="flex-between">
          <h3>All Complaints ({filteredComplaints.length})</h3>
          <select
            className="form-select"
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            style={{ width: 'auto' }}
          >
            <option value="">All Status</option>
            <option value="open">Open</option>
            <option value="in_progress">In Progress</option>
            <option value="resolved">Resolved</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>
      </div>

      <div className="grid">
        {filteredComplaints.map((complaint) => (
          <div key={complaint._id} className="card">
            <div className="flex-between mb-2">
              <h3 style={{ color: 'var(--primary-blue)', margin: 0 }}>{complaint.title}</h3>
              <span className={`badge ${
                complaint.status === 'open' ? 'danger' :
                complaint.status === 'in_progress' ? 'warning' :
                complaint.status === 'resolved' ? 'success' : 'secondary'
              }`}>
                {complaint.status.replace('_', ' ')}
              </span>
            </div>

            <p style={{ marginBottom: '1rem' }}>{complaint.description}</p>

            <div className="flex gap-2 mb-2">
              <span className="badge primary">{complaint.category}</span>
              {complaint.ward && <span className="badge secondary">📍 {complaint.ward}</span>}
            </div>

            <div style={{ 
              fontSize: '0.85rem', 
              color: 'var(--text-muted)', 
              marginBottom: '1rem',
              paddingTop: '0.75rem',
              borderTop: '1px solid var(--border-color)'
            }}>
              Filed by: <strong>{complaint.citizen?.name || 'Unknown'}</strong> • 
              {new Date(complaint.createdAt).toLocaleDateString()}
            </div>

            <div className="flex gap-1">
              {complaint.status !== 'in_progress' && (
                <button
                  className="btn btn-sm warning"
                  onClick={() => updateStatus(complaint._id, 'in_progress')}
                >
                  Mark In Progress
                </button>
              )}
              {complaint.status !== 'resolved' && (
                <button
                  className="btn btn-sm success"
                  onClick={() => updateStatus(complaint._id, 'resolved')}
                >
                  Mark Resolved
                </button>
              )}
              {complaint.status !== 'rejected' && (
                <button
                  className="btn btn-sm danger"
                  onClick={() => updateStatus(complaint._id, 'rejected')}
                >
                  Reject
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default OfficerComplaints;
