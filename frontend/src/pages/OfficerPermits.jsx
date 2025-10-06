import { useState, useEffect } from 'react';
import api from '../utils/api';
import { toast } from 'react-toastify';

const OfficerPermits = () => {
  const [permits, setPermits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('');
  const [selectedPermit, setSelectedPermit] = useState(null);
  const [reviewData, setReviewData] = useState({ status: '', notes: '' });

  useEffect(() => {
    fetchPermits();
  }, []);

  const fetchPermits = async () => {
    try {
      const { data } = await api.get('/building-permits');
      setPermits(data);
    } catch (error) {
      toast.error('Failed to load permits');
    } finally {
      setLoading(false);
    }
  };

  const handleReview = async (e) => {
    e.preventDefault();
    try {
      await api.put(`/building-permits/${selectedPermit._id}/status`, reviewData);
      toast.success('Permit status updated');
      setSelectedPermit(null);
      setReviewData({ status: '', notes: '' });
      fetchPermits();
    } catch (error) {
      toast.error('Failed to update permit');
    }
  };

  const filteredPermits = filterStatus
    ? permits.filter(p => p.status === filterStatus)
    : permits;

  const statusCounts = {
    submitted: permits.filter(p => p.status === 'submitted').length,
    under_review: permits.filter(p => p.status === 'under_review').length,
    approved: permits.filter(p => p.status === 'approved').length,
    rejected: permits.filter(p => p.status === 'rejected').length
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
        <h1>🏗️ Building Permit Management</h1>
        <p>Review and approve building permit applications</p>
      </div>

      <div className="grid grid-4 mb-3">
        <div className="card" style={{ borderLeft: '4px solid #0b5ed7' }}>
          <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>Submitted</div>
          <div style={{ fontSize: '2rem', fontWeight: '700', color: '#0b5ed7' }}>
            {statusCounts.submitted}
          </div>
        </div>
        <div className="card" style={{ borderLeft: '4px solid #ffc107' }}>
          <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>Under Review</div>
          <div style={{ fontSize: '2rem', fontWeight: '700', color: '#ffc107' }}>
            {statusCounts.under_review}
          </div>
        </div>
        <div className="card" style={{ borderLeft: '4px solid #198754' }}>
          <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>Approved</div>
          <div style={{ fontSize: '2rem', fontWeight: '700', color: '#198754' }}>
            {statusCounts.approved}
          </div>
        </div>
        <div className="card" style={{ borderLeft: '4px solid #dc3545' }}>
          <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>Rejected</div>
          <div style={{ fontSize: '2rem', fontWeight: '700', color: '#dc3545' }}>
            {statusCounts.rejected}
          </div>
        </div>
      </div>

      <div className="card mb-3">
        <div className="flex-between">
          <h3>All Permits ({filteredPermits.length})</h3>
          <select
            className="form-select"
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            style={{ width: 'auto' }}
          >
            <option value="">All Status</option>
            <option value="submitted">Submitted</option>
            <option value="under_review">Under Review</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>
      </div>

      <div className="grid">
        {filteredPermits.map((permit) => (
          <div key={permit._id} className="card">
            <div className="flex-between mb-2">
              <h3 style={{ color: 'var(--primary-blue)', margin: 0 }}>Building Permit</h3>
              <span className={`badge ${
                permit.status === 'submitted' ? 'primary' :
                permit.status === 'under_review' ? 'warning' :
                permit.status === 'approved' ? 'success' : 'danger'
              }`}>
                {permit.status.replace('_', ' ')}
              </span>
            </div>

            <div className="mb-2">
              <strong>Address:</strong> {permit.address}
            </div>

            {permit.ward && (
              <div className="mb-2">
                <span className="badge secondary">📍 {permit.ward}</span>
              </div>
            )}

            {permit.planUrl && (
              <div className="mb-2">
                <a href={permit.planUrl} target="_blank" rel="noopener noreferrer" className="btn btn-sm outline">
                  📄 View Building Plan
                </a>
              </div>
            )}

            {permit.notes && (
              <div className="mt-2 p-2" style={{ background: 'var(--bg-light)', borderRadius: 'var(--radius-sm)' }}>
                <strong>Notes:</strong> {permit.notes}
              </div>
            )}

            <div style={{ 
              fontSize: '0.85rem', 
              color: 'var(--text-muted)', 
              marginTop: '1rem',
              paddingTop: '0.75rem',
              borderTop: '1px solid var(--border-color)'
            }}>
              Applicant: <strong>{permit.applicant?.name || 'Unknown'}</strong> • 
              {new Date(permit.createdAt).toLocaleDateString()}
            </div>

            <div className="mt-2">
              <button
                className="btn btn-sm primary w-full"
                onClick={() => {
                  setSelectedPermit(permit);
                  setReviewData({ status: permit.status, notes: permit.notes || '' });
                }}
              >
                Review Application
              </button>
            </div>
          </div>
        ))}
      </div>

      {selectedPermit && (
        <div className="modal-overlay" onClick={() => setSelectedPermit(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Review Building Permit</h2>
              <button className="modal-close" onClick={() => setSelectedPermit(null)}>×</button>
            </div>

            <div className="modal-body">
              <div className="mb-3">
                <strong>Address:</strong> {selectedPermit.address}
              </div>
              <div className="mb-3">
                <strong>Applicant:</strong> {selectedPermit.applicant?.name}
              </div>

              <form onSubmit={handleReview}>
                <div className="form-group">
                  <label className="form-label">Status *</label>
                  <select
                    className="form-select"
                    value={reviewData.status}
                    onChange={(e) => setReviewData({ ...reviewData, status: e.target.value })}
                    required
                  >
                    <option value="">Select status</option>
                    <option value="submitted">Submitted</option>
                    <option value="under_review">Under Review</option>
                    <option value="approved">Approved</option>
                    <option value="rejected">Rejected</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Review Notes</label>
                  <textarea
                    className="form-textarea"
                    placeholder="Add notes about this review..."
                    value={reviewData.notes}
                    onChange={(e) => setReviewData({ ...reviewData, notes: e.target.value })}
                    rows="4"
                  />
                </div>

                <div className="modal-actions">
                  <button type="button" className="btn secondary" onClick={() => setSelectedPermit(null)}>
                    Cancel
                  </button>
                  <button type="submit" className="btn primary">
                    Update Status
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default OfficerPermits;
